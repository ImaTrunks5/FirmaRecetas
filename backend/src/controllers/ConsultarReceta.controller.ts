import { Request, Response } from 'express';
import { Paciente, Recetas, Medico, Medicamentos, Usuario, Catalogo } from '../models';

export class ConsultarReceta {
    async consultar(req: Request, res: Response) {
        // Aqui puede recibir id_receta o folio
        const { id_receta, folio } = req.body as { id_receta?: number; folio?: string };

        if (!id_receta && !folio) {
            return res.status(400).json({ message: 'Debes proporcionar un id_receta o un folio.' });
        }

        const whereClause: any = {};
        if (folio) {
            whereClause.folio = folio;
        } else {
            whereClause.id_receta = id_receta;
        }

        try {
            const recetaDB = await Recetas.findOne({
                where: whereClause, 
                include: [
                    { 
                        model: Paciente, 
                        as: 'paciente',
                        attributes: ['nombre_completo', 'peso', 'estatura', 'alergias', 'fecha_nacimiento'] 
                    },
                    { 
                        model: Medicamentos, 
                        attributes: ['cantidad', 'especificaciones', 'estatus'],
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
                        attributes: ['nombre_completo', 'cedula_profesional', 'rfc', 'telefono'],
                        include: [{ 
                            model: Usuario, 
                            as: 'usuario', 
                            attributes: ['email'] 
                        }]
                    },
                ],
            });

            if (!recetaDB) {
                return res.status(404).json({ message: 'Receta no encontrada.' });
            }

            const recetaPlana = recetaDB.get({ plain: true });

            const respuestaReceta = {
                folio: recetaPlana.folio,
                fecha_expedicion: recetaPlana.fecha_expedicion,
                padecimiento: recetaPlana.padecimiento,
                signos_vitales: {
                    temperatura: recetaPlana.temperatura,
                    presion: recetaPlana.presion,
                    oxigenacion: recetaPlana.oxigenacion,
                },
                estado: recetaPlana.estado,

                paciente: {
                    nombre: recetaPlana.paciente.nombre_completo,
                    edad: calcularEdad(recetaPlana.paciente.fecha_nacimiento),
                    fecha_nacimiento: recetaPlana.paciente.fecha_nacimiento,
                    datos_clinicos: {
                        peso: recetaPlana.paciente.peso,
                        estatura: recetaPlana.paciente.estatura,
                        alergias: recetaPlana.paciente.alergias,
                    }
                },

                medico: {
                    nombre: recetaPlana.medico.nombre_completo,
                    cedula: recetaPlana.medico.cedula_profesional,
                    contacto: {
                        email: recetaPlana.medico.usuario.email,
                        telefono: recetaPlana.medico.telefono
                    }
                },

                medicamentos: recetaPlana.medicamentos.map((item: any) => ({
                    nombre: item.detalle_producto.nombre_medicamento,
                    forma: item.detalle_producto.forma_farmaceutica,
                    concentracion: item.detalle_producto.concentracion,
                    cantidad: item.cantidad,
                    indicaciones: item.especificaciones,
                    estatus_surtido: item.estatus
                })),
            };

            return res.status(200).json({
                message: 'Receta consultada con éxito.',
                receta: respuestaReceta,
            });

        } catch (error) {
            console.error('Error al consultar la receta:', error);
            return res.status(500).json({ message: 'Error interno al consultar la receta.' });
        }
    }
}

function calcularEdad(fechaNacimiento: string | Date): number {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    return edad;
}

export default new ConsultarReceta();