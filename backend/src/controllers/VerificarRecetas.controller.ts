import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { Recetas, Medicamentos, Llaves, Medico, Usuario, Paciente } from '../models';
import { generarJSON, Verificar } from '../utils/firmaDigital.util';

export class VerificarRecetas {
    async verificar(req: Request, res: Response) {
        const folio = req.query.folio as string;

        if (!folio) {
            return res.status(400).json({ valido: false, message: 'Falta el folio de la receta.' });
        }

        try{
            const recetaR = await Recetas.findOne({ 
                where: {folio},
                include: [
                    { 
                        model: Medicamentos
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

            const receta = recetaR as any;

            if (!receta || !receta.medico || !receta.medico.usuario || !receta.medico.usuario.llave) {
               return res.status(404).json({ valido: false, message: 'Receta no encontrada.' });
            }

            const medicamentos_receta = receta.Medicamentos.map((m: any) => ({
                nombre_medicamento: m.nombre_medicamento,
                especificaciones: m.especificaciones, 
                cantidad: m.cantidad,
                esatus: m.estatus
            })).sort((a: any, b: any) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

            const datosAVerificar = {
                folio: receta.folio,
                fecha_expedicion: receta.fecha_expedicion,
                id_medico: receta.id_medico,
                id_paciente: receta.id_paciente,
                padecimiento: receta.padecimiento,
                temperatura: receta.temperatura,
                presion: receta.presion,
                oxigenacion: receta.oxigenacion,
                medicamentos: medicamentos_receta
            };

            const datosJSON = generarJSON(datosAVerificar);

            const llavePublicaPEM = receta.medico.usuario.llave.llave_publica;
            const firma_digital = receta.firma_digital;

            const esValido = Verificar(llavePublicaPEM,datosJSON,firma_digital);

            if(esValido){
                return res.status(200).json({
                    valido: true,
                    mensaje: 'Firma digital válida.',
                    receta: {
                        id_receta: receta.id_receta,
                        medico: receta.medico.nombre_completo,
                        cedula_profesional: receta.medico.cedula_profesional,
                        rfc: receta.medico.rfc,
                        telefono: receta.medico.telefono,
                        fecha_expedicion: receta.fecha_expedicion,
                        nombre_completo: receta.paciente.nombre_completo,
                        peso: receta.paciente.peso,
                        estatura: receta.paciente.estatura,
                        alergias: receta.paciente.alergias,
                        padecimiento: receta.padecimiento,
                        temperatura: receta.temperatura,
                        presion: receta.presion,
                        oxigenacion: receta.oxigenacion,
                        estado: receta.estado,
                        medicamentos: medicamentos_receta,
                    }
                });
            } else {
                 return res.status(401).json({ valido: false, message: 'Firma inválida. La receta fue alterada.' });
            }

        } catch(err){1
            console.error('Error al verificar receta:', err);
            return res.status(500).json({ message: 'Error interno del servidor.', valido: false });
        }

    }
}

export default new VerificarRecetas();