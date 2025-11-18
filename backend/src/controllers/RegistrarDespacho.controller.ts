import { Response } from 'express';
import { sequelize } from '../config/database';
import { CustomRequest } from '../middleware/auth.middleware';
import { Medicamentos, Recetas, Despacho, Llaves } from '../models';
import { Firmar } from '../utils/firmaDigital.util';
import { descifrarLlavePrivada } from '../utils/llaves.util';
import { generarJSON } from '../utils/firmaDigital.util';
import { Op } from 'sequelize';

export class DespachoMedicamentos {
    async registrarDespacho(req: CustomRequest, res: Response) {
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
        }

        const id_farmacia = req.userData.entidad;
        const id_usuario = req.userData.id;

        const {
            id_receta,
            medicamentos,
            password_firma
        } = req.body as {
            id_receta: number;
            medicamentos: Array<{
                id_medicamento: number;
                cantidad: number;
            }>;
            password_firma: string;
        };

        if (!medicamentos || medicamentos.length === 0 || !password_firma || !id_receta) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        try {
            // Consultando receta
            const recetaDB = await Recetas.findByPk(id_receta, { attributes: ['estado'] }) as any;
            if (!recetaDB) return res.status(404).json({ message: 'Receta no encontrada.' });
            
            // Validación si esta vigente
            if (recetaDB.estado !== 'VI') { 
                return res.status(403).json({ message: `La receta no está vigente (Estado: ${recetaDB.estado}).` });
            }

            // Consultando medicamentos de recetas
            const medicamentos_receta = await Medicamentos.findAll({
                where: { id_receta },
                attributes: ['id_medicamento', 'cantidad', 'estatus']
            });
            if (medicamentos_receta.length === 0) {
                return res.status(404).json({ message: 'No se encontraron medicamentos para esta receta.' });
            }

            const idsMedicamentos = medicamentos_receta.map(m => m.get('id_medicamento') as number);
            
            // Buscando ids_medicamentos en Despacho
            const despachosPrevios = await Despacho.findAll({
                attributes: [
                    'id_medicamento',
                    [sequelize.fn('SUM', sequelize.col('cantidad')), 'cantidadDespachada']
                ],
                where: { id_medicamento: { [Op.in]: idsMedicamentos } },
                group: ['id_medicamento'],
                raw: true
            }) as unknown as { id_medicamento: number, cantidadDespachada: number }[]; 
            
            const despachosMap = new Map(despachosPrevios.map(d => [d.id_medicamento, d.cantidadDespachada]));
            
            const medicamentosRecetadosMap = medicamentos_receta.reduce((map, item) => {
                map.set(item.get('id_medicamento'), item.get({ plain: true }));
                return map;
            }, new Map<number, { id_medicamento: number, cantidad: number, estatus: string }>());

            const medicamentosAProcesar: { id_medicamento: number, cantidad: number, nuevoEstatus: string }[] = [];
            
            for (const itemDespachar of medicamentos) {
                const id = itemDespachar.id_medicamento;
                const cantidadDespachar = itemDespachar.cantidad;
                const medicamentoRecetado = medicamentosRecetadosMap.get(id);

                if (!medicamentoRecetado) return res.status(400).json({ message: `El medicamento ID ${id} no está en la receta.` });
                
                if (medicamentoRecetado.estatus === 'S') { 
                    return res.status(403).json({ message: `El medicamento ID ${id} ya fue surtido en su totalidad.` });
                }

                const totalRecetado = medicamentoRecetado.cantidad;
                const totalDespachadoPrevio = despachosMap.get(id) || 0; 
                const cantidadDisponible = totalRecetado - totalDespachadoPrevio;
                
                if (cantidadDespachar <= 0) {
                    return res.status(400).json({ message: `Cantidad positiva requerida para el ID ${id}.` });
                }
                if (cantidadDespachar > cantidadDisponible) {
                    return res.status(400).json({ message: `Cantidad solicitada (${cantidadDespachar}) excede la disponible (${cantidadDisponible}) para el ID ${id}.` });
                }
                
                const cantidadFinalDespachada = totalDespachadoPrevio + cantidadDespachar;
                let nuevoEstatus;
                
                if (cantidadFinalDespachada === totalRecetado) {
                    nuevoEstatus = 'S';
                } else {
                    nuevoEstatus = 'SP';
                }

                medicamentosAProcesar.push({
                    id_medicamento: id,
                    cantidad: cantidadDespachar,
                    nuevoEstatus: nuevoEstatus
                });
            }
            
            const tx = await sequelize.transaction();
            try {
                const llaveFarmacia = await Llaves.findOne({ where: { id_usuario: id_usuario }, transaction: tx });
                if (!llaveFarmacia) {
                    await tx.rollback();
                    return res.status(404).json({ message: 'Llaves de la farmacia no encontradas.' });
                }
                
                const llavePrivadaPEM = await descifrarLlavePrivada(password_firma, llaveFarmacia);
                const fecha_despacho = new Date().toISOString();
                
                const datosAFirmar = {
                    id_receta: id_receta,
                    id_farmacia: id_farmacia,
                    fecha_despacho: fecha_despacho,
                    medicamentos_despachados: medicamentosAProcesar.map(m => ({
                        id_medicamento: m.id_medicamento,
                        cantidad: m.cantidad
                    })).sort((a, b) => a.id_medicamento - b.id_medicamento)
                };

                const datosJSON = generarJSON(datosAFirmar);
                const firma_digital_farmacia = Firmar(llavePrivadaPEM, datosJSON);

                const despachosInsert = medicamentosAProcesar.map(m => ({
                    id_medicamento: m.id_medicamento,
                    id_farmacia: id_farmacia,
                    cantidad: m.cantidad,
                    fecha: fecha_despacho,
                    firma_digital: firma_digital_farmacia
                }));
                await Despacho.bulkCreate(despachosInsert, { transaction: tx });

                const actualizacionesMedicamentos = medicamentosAProcesar.map(m => {
                    return Medicamentos.update(
                        { estatus: m.nuevoEstatus }, 
                        { where: { id_medicamento: m.id_medicamento, id_receta: id_receta }, transaction: tx }
                    );
                });
                await Promise.all(actualizacionesMedicamentos);

                const todosLosIds = medicamentos_receta.map(m => m.get('id_medicamento') as number); 
                
                const estadosFinales = new Map<number, string>();
                
                medicamentos_receta.forEach(m => estadosFinales.set(
                    m.get('id_medicamento') as number, 
                    m.get('estatus') as string 
                ));
                
                medicamentosAProcesar.forEach(p => estadosFinales.set(p.id_medicamento, p.nuevoEstatus));

                const sigueVigente = todosLosIds.some(id => {
                    return estadosFinales.get(id) !== 'S'; 
                });
                
                let estadoRecetaFinal = sigueVigente ? 'VI' : 'S';
                
                await Recetas.update(
                    { estado: estadoRecetaFinal },
                    { where: { id_receta: id_receta }, transaction: tx }
                );

                await tx.commit();
                return res.status(200).json({ 
                    message: 'Despacho registrado y firmado con éxito.', 
                    estado_receta: estadoRecetaFinal,
                    firma_farmacia: firma_digital_farmacia 
                });

            } catch (error: any) {
                await tx.rollback();
                console.error('Error al registrar el despacho:', error);
                if (error.message.includes('Contraseña incorrecta')) {
                    return res.status(401).json({ message: 'Contraseña de firma incorrecta.' });
                }
                res.status(500).json({ message: 'Error al registrar el despacho.' });
            }
        } catch (error: any) {
             console.error('Error de consulta inicial o mapeo:', error);
             res.status(500).json({ message: 'Error al iniciar el proceso de despacho.' });
        }
    }
}

export default new DespachoMedicamentos();