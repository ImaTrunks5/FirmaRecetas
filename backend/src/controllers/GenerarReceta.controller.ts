import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { DATE } from 'sequelize';

const ESTADO_POR_DEFECTO = "VI";

export class GenerarReceta{
    async registrarReceta(req: Request, res: Response) {
        const {
        padecimiento,
        medicamentos,
        temperatura,
        presion,
        oxigenacion,
        password_firma,
        } = req.body as {
        padecimiento: string;
        medicamentos: Array<{
            nombre_medicamento: string;
            especificaciones: string;
            cantidad: number;
        }>;
        temperatura: number;
        presion: number;
        oxigenacion: number;
        password_firma: string;
        };

        if (!padecimiento || !password_firma || !medicamentos || medicamentos.length===0) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        const tx = await sequelize.transaction();
        try {
            const fecha_expedicion = new Date().toISOString();
            const folio = crypto.randomUUID();

            // Estandarizando medicamentos
            const medicamentos_a_firmar = medicamentos.map((m: any) => ({
                nombre_medicamento: m.nombre_medicamento,
                especificaciones: m.especificaciones,
                cantidad: m.cantidad
            })).sort((a: any, b: any) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

    
            
    
            await tx.commit();
            return res.status(201).json({ message: 'Registro de farmacia exitoso.' });
        } catch (error: unknown) {
            await tx.rollback();
            console.error('Error al registrar a la farmacia:', error);
    
            // Narrow the unknown error to an object that may contain DB-specific info
            const dbErr = error as { original?: { code?: string } };
            if (dbErr.original?.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Dato ya existente.' });
            }
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new GenerarReceta();