import { Request, Response } from 'express';
import { Recetas, Medicamentos, Llaves, Medico, Usuario, Paciente, Catalogo } from '../models';
import { generarJSON, Verificar } from '../utils/firmaDigital.util';

export class VerificarRecetas {
    async verificar(req: Request, res: Response) {
        const folio = (req.query.folio || req.params.folio) as string;

        if (!folio) {
            return res.status(400).json({ valido: false, message: 'Falta el folio de la receta.' });
        }

        try {
            const recetaR = await Recetas.findOne({ 
                where: { folio },
                include: [
                    { 
                        model: Medicamentos,
                        include: [
                            {
                                model: Catalogo,
                                as: 'detalle_producto',
                                attributes: ['nombre_medicamento', 'forma_farmaceutica', 'concentracion']
                            }
                        ]
                    },
                    {
                        model: Medico,
                        as: 'medico',
                        attributes: ['id_medico','nombre_completo','cedula_profesional','rfc','telefono'],
                        include: [
                            {
                                model: Usuario,
                                as: 'usuario',
                                attributes: ['id_usuario'],
                                include: [
                                    {
                                        model: Llaves,
                                        as: 'llave',
                                        attributes: ['llave_publica']
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: Paciente,
                        as: 'paciente', 
                        attributes: ['nombre_completo','peso','estatura','alergias'],
                    }
                ]
            });

            if (!recetaR) {
               return res.status(404).json({ valido: false, message: 'Receta no encontrada.' });
            }

            const receta = recetaR.get({ plain: true }) as any;
            const datosMedico = receta.medico;
            const datosUsuario = datosMedico?.usuario;
            const datosLlave = datosUsuario?.llave;
            const listaMedicamentosBD = receta.Medicamentos;
            const datosPaciente = receta.paciente;

            if (!datosLlave || !datosLlave.llave_publica) {
               return res.status(404).json({ valido: false, message: 'El médico no tiene llave pública activa.' });
            }

            const medicamentos_para_firma = listaMedicamentosBD.map((m: any) => ({
                nombre_medicamento: m.detalle_producto.nombre_medicamento,
                especificaciones: m.especificaciones,
                cantidad: m.cantidad
            })).sort((a: any, b: any) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

            const datosAVerificar = {
                folio: receta.folio,
                fecha_expedicion: new Date(receta.fecha_expedicion).toISOString(), 
                id_medico: receta.id_medico,
                id_paciente: receta.id_paciente,
                padecimiento: receta.padecimiento,
                temperatura: receta.temperatura ? Number(receta.temperatura) : null,
                presion: receta.presion ? Number(receta.presion) : null,
                oxigenacion: receta.oxigenacion ? Number(receta.oxigenacion) : null,
                medicamentos: medicamentos_para_firma
            };

            const datosJSON = generarJSON(datosAVerificar);
            const llavePublicaPEM = datosLlave.llave_publica;
            const firma_digital = receta.firma_digital;
            const esValido = Verificar(llavePublicaPEM, datosJSON, firma_digital);

            if(esValido){
                const medicamentos_visuales = listaMedicamentosBD.map((m: any) => ({
                    id_medicamento: m.id_medicamento,
                    nombre: m.detalle_producto.nombre_medicamento,
                    forma: m.detalle_producto.forma_farmaceutica,
                    concentracion: m.detalle_producto.concentracion,
                    cantidad: m.cantidad,
                    indicaciones: m.especificaciones,
                    estatus_surtido: m.estatus
                }));

                return res.status(200).json({
                    valido: true,
                    mensaje: 'Firma digital válida.',
                    receta: {
                        folio: receta.folio,
                        fecha_expedicion: receta.fecha_expedicion,
                        medico: {
                            nombre: datosMedico.nombre_completo,
                            cedula: datosMedico.cedula_profesional
                        },
                        paciente: {
                            nombre: datosPaciente.nombre_completo
                        },
                        medicamentos: medicamentos_visuales
                    }
                });
            } else {
                 return res.status(401).json({ 
                     valido: false, 
                     message: 'ALERTA: La firma no coincide. Los datos pueden haber sido alterados o hay un error de formato.' 
                 });
            }

        } catch(err) {
            console.error('Error al verificar receta:', err);
            return res.status(500).json({ message: 'Error interno del servidor.', valido: false });
        }
    }
}

export default new VerificarRecetas();