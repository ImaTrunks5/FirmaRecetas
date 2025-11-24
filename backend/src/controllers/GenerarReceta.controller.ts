import { Response } from 'express';
import { sequelize } from '../config/database';
import { Firmar, generarJSON, generarQR } from '../utils/firmaDigital.util';
import { Llaves, Recetas, Medicamentos, Catalogo } from '../models'; // <--- Agregamos Catalogo
import { descifrarLlavePrivada } from '../utils/llaves.util';
import { CustomRequest } from '../middleware/auth.middleware';
import crypto from 'crypto';

const ESTADO_POR_DEFECTO = "VI";
const ESTATUS_POR_DEFECTO = "NS";

export class GenerarReceta {
    async registrarReceta(req: CustomRequest, res: Response) {
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación.' });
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
                id_producto: number;
                especificaciones: string;
                cantidad: number;
            }>;
            temperatura: number;
            presion: number;
            oxigenacion: number;
            password_firma: string;
        };

        if (!id_paciente || !padecimiento || !password_firma || !medicamentos || medicamentos.length === 0) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        const tx = await sequelize.transaction();
        
        try {
            const idsProductos = medicamentos.map(m => m.id_producto);
            
            const productosCatalogo = await Catalogo.findAll({
                where: { id_producto: idsProductos },
                transaction: tx
            });

            if (productosCatalogo.length !== idsProductos.length) {
                await tx.rollback();
                return res.status(400).json({ message: 'Uno o más medicamentos no existen en el catálogo.' });
            }

            const medicamentos_a_firmar = medicamentos.map(itemInput => {
                const productoDB = productosCatalogo.find(p => p.id_producto === itemInput.id_producto);
                return {
                    nombre_medicamento: productoDB?.nombre_medicamento || 'Desconocido',
                    especificaciones: itemInput.especificaciones,
                    cantidad: itemInput.cantidad,
                    id_producto: itemInput.id_producto 
                };
            }).sort((a, b) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

            const fecha = new Date();
            fecha.setMilliseconds(0);
            const fecha_expedicion = fecha.toISOString();
            const folio = crypto.randomUUID();

            const datosAFirmar = {
                folio: folio,
                fecha_expedicion: fecha_expedicion,
                id_medico: id_medico,
                id_paciente: id_paciente,
                padecimiento: padecimiento,
                temperatura: temperatura || null,
                presion: presion || null,
                oxigenacion: oxigenacion || null,
                medicamentos: medicamentos_a_firmar.map(m => ({
                    nombre_medicamento: m.nombre_medicamento,
                    especificaciones: m.especificaciones,
                    cantidad: m.cantidad
                })),
            };

            const datosJSON = generarJSON(datosAFirmar);

            const llaveMedico = await Llaves.findOne({ 
                where: { id_usuario: id_usuario }, 
                transaction: tx 
            });

            if (!llaveMedico) {
                await tx.rollback();
                return res.status(404).json({ message: 'No tienes una llave digital configurada.' });
            }

            let llavePrivadaPEM = '';
            try {
                llavePrivadaPEM = await descifrarLlavePrivada(password_firma, llaveMedico);
            } catch (error) {
                await tx.rollback();
                return res.status(401).json({ message: 'Contraseña de firma incorrecta.' });
            }

            const firma_digital = Firmar(llavePrivadaPEM, datosJSON);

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
            }, { transaction: tx });

            const medicamentosInsert = medicamentos_a_firmar.map(m => ({
                id_receta: receta.id_receta,
                id_producto: m.id_producto,
                especificaciones: m.especificaciones,
                cantidad: m.cantidad,
                estatus: ESTATUS_POR_DEFECTO
            }));

            await Medicamentos.bulkCreate(medicamentosInsert, { transaction: tx });

            const codigoQR = await generarQR(folio); // Asumo que esto devuelve un base64 o buffer
    
            await tx.commit();
            
            return res.status(201).json({ 
                message: 'Receta firmada y registrada exitosamente.',
                folio: folio,
                qr: codigoQR 
            });

        } catch (error: unknown) {
            await tx.rollback();
            console.error('Error al registrar la receta:', error);
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new GenerarReceta();