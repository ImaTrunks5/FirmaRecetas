// src/middleware/auth.middleware.ts

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// 🚨 1. Interfaz para definir la forma exacta del payload esperado
interface TokenPayload {
    id: number;
    rol: string;
    entidad: number;
    iat: number; // Issued at (opcional, pero útil)
    exp: number; // Expiration (opcional, pero útil)
}

// Interfaz para extender el objeto Request de Express
export interface CustomRequest extends Request { // <-- ¡Asegúrate de que 'export' esté aquí!
    userData?: TokenPayload; 
}

export const verificarToken = (req: CustomRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Acceso denegado. Token no proporcionado o formato incorrecto.' });
    }

    const token = authHeader.split(' ')[1]; 
    const JWT_SECRET = process.env.JWT_SECRET;
    
    console.log('Verificación con Secret:', JWT_SECRET);

    // 🚨 1. Doble verificación del Token
    // Si authHeader es "Bearer " (con un espacio extra), el token resultante sería vacío o undefined.
    if (!token) {
         return res.status(401).json({ message: 'Acceso denegado. Token vacío.' });
    }

    // 🚨 2. Verificar la clave secreta y forzar el error si no existe
    if (!JWT_SECRET) {
        console.error("Error de configuración: JWT_SECRET no está definido.");
        return res.status(500).json({ message: 'Error interno de configuración.' });
    }

    try {
        // 3. Ya que token es definitivamente un string y JWT_SECRET también, TypeScript lo acepta.
        const decoded = jwt.verify(token, JWT_SECRET) as unknown as TokenPayload; 

        // 4. Verificación de integridad del payload
        const esAdmin = decoded.rol === 'A';
        const faltanDatosEsenciales = !decoded.id || !decoded.rol || (!esAdmin && !decoded.entidad);

        if (faltanDatosEsenciales) {
            return res.status(401).json({ message: 'Token inválido: Faltan datos esenciales (id, rol, entidad).' });
        }
        
        req.userData = decoded;

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado. Vuelva a iniciar sesión.' + error });
    }
};