import { Response } from 'express';
import { sequelize } from '../config/database';
import { Firmar, generarJSON, generarQR } from '../utils/firmaDigital.util';
import { Llaves, Recetas, Medicamentos } from '../models';
import { descifrarLlavePrivada } from '../utils/llaves.util';
import { CustomRequest } from '../middleware/auth.middleware';

const ESTADO_POR_DEFECTO = "VI";

export class GenerarReceta{
    async registrarReceta(req: CustomRequest, res: Response) {
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
        }

        const id_medico = req.userData.entidad;
        const id_usuario = req.userData.id;

        const {
            id_paciente,
            padecimiento,
            medicamentos,
            temperatura,
            presion,
            oxigenacion,
            password_firma,
        } = req.body as {
            id_paciente: number;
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

        if (!id_paciente || !padecimiento || !password_firma || !medicamentos || medicamentos.length===0) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        const tx = await sequelize.transaction();
        try {
            const fecha = new Date();
            fecha.setMilliseconds(0);
            const fecha_expedicion = fecha.toISOString();
            const folio = crypto.randomUUID();

            // Estandarizando medicamentos
            const medicamentos_a_firmar = medicamentos.map((m: any) => ({
                nombre_medicamento: m.nombre_medicamento,
                especificaciones: m.especificaciones,
                cantidad: m.cantidad
            })).sort((a: any, b: any) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

            // Datos a firmar
            const datosAFirmar = {
                folio: folio,
                fecha_expedicion: fecha_expedicion,
                id_medico: id_medico,
                id_paciente: id_paciente,
                padecimiento: padecimiento,
                temperatura: temperatura || null,
                presion: presion || null,
                oxigenacion: oxigenacion || null,
                medicamentos: medicamentos_a_firmar,
            };

            // Generando JSON para firmar
            const datosJSON = generarJSON(datosAFirmar);

            // Buscando llave del medico
            const llaveMedico = await Llaves.findOne({ 
                where: { 
                    id_usuario: id_usuario
                }, 
                transaction: tx 
            });
            if (!llaveMedico) {
                await tx.rollback();
                return res.status(404).json({ message: 'Llaves no encontrada.' });
            }

            const llavePrivadaPEM = await descifrarLlavePrivada(password_firma,llaveMedico);

            const firma_digital = Firmar(llavePrivadaPEM,datosJSON);

            const receta = await Recetas.create({
                folio,
                fecha_expedicion,
                id_medico,
                id_paciente,
                padecimiento,
                temperatura,
                presion,
                oxigenacion,
                firma_digital,
                estado: ESTADO_POR_DEFECTO
            },{ transaction: tx });

            const medicamentosInsert = medicamentos_a_firmar.map((m: any) => ({
                id_receta: receta.id_receta,
                nombre_medicamento: m.nombre_medicamento,
                especificaciones: m.especificaciones,
                cantidad: m.cantidad,
            }));
            await Medicamentos.bulkCreate(medicamentosInsert, { transaction: tx });

            const codigoQR = await generarQR(folio);
    
            await tx.commit();
            return res.status(201).json({ message: 'Registro de receta exitoso.' });
        } catch (error: unknown) {
            await tx.rollback();
            console.error('Error al registrar la receta:', error);
    
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new GenerarReceta();