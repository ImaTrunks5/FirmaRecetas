import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

interface TokenPayload {
    id: number;
    rol: string;
    entidad: number;
}

export interface CustomRequest extends Request {
    userData?: TokenPayload; 
}

export const verificarToken = (req: CustomRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Acceso denegado. Token no proporcionado o formato incorrecto.' });
    }

    const token = authHeader.split(' ')[1]; 
    const JWT_SECRET = process.env.JWT_SECRET;

    if (!token) {
         return res.status(401).json({ message: 'Acceso denegado. Token vacío.' });
    }

    if (!JWT_SECRET) {
        console.error("Error de configuración: JWT_SECRET no está definido.");
        return res.status(500).json({ message: 'Error interno de configuración.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as unknown as TokenPayload; 

        const esAdmin = decoded.rol === 'A';
        const faltanDatosEsenciales = !decoded.id || !decoded.rol || (!esAdmin && !decoded.entidad);

        if (faltanDatosEsenciales) {
            return res.status(401).json({ message: 'Token inválido: Faltan datos esenciales (id, rol, entidad).' });
        }
        
        req.userData = decoded;

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado. Vuelva a iniciar sesión. ' + error });
    }
}

export const verificarTokenRecuperacion = (req: CustomRequest, res: Response, next: NextFunction) => {
    const token = req.body?.token || req.headers.authorization?.split(' ')[1]; 
    
    if (!token) {
        return res.status(401).json({ message: 'Token de recuperación no proporcionado.' });
    }

    const JWT_SECRET_REC = process.env.JWT_ACTIVATION_SECRET;

    if (!JWT_SECRET_REC) {
        console.error("Error: JWT_ACTIVATION_SECRET no está definido.");
        return res.status(500).json({ message: 'Error interno de configuración.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET_REC) as unknown as JwtPayload;

        if (!decoded.id) {
             return res.status(401).json({ message: 'Token de recuperación inválido: ID de usuario faltante.' });
        }
        
        req.userData = { id: decoded.id } as any; 

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token de recuperación inválido o expirado.' });
    }
};