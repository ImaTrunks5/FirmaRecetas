import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Paciente, Recetas, Medico, Medicamentos, Usuario, Catalogo } from '../models';
import { generarQRrecetas } from '../utils/firmaDigital.util';

// Tipos planos mínimos que usamos después de .get({ plain: true })
interface PacientePlano {
  nombre_completo: string;
  peso: number | null;
  estatura: number | null;
  alergias: string | null;
  fecha_nacimiento: string | Date;
}

interface UsuarioPlano {
  email: string;
}

interface MedicoPlano {
  nombre_completo: string;
  cedula_profesional: string;
  rfc?: string;
  telefono: string;
  usuario: UsuarioPlano;
}

interface MedicamentoConDetalle {
  id_medicamento: number;
  id_producto: number;
  cantidad: number;
  especificaciones: string;
  estatus: string;
  detalle_producto: {
    id_producto: string;
    nombre_medicamento: string;
    forma_farmaceutica: string;
    concentracion: string;
  };
}

interface RecetaPlana {
  id_receta: number;
  folio: string;
  fecha_expedicion: string | Date;
  padecimiento: string;
  temperatura: number | null;
  presion: string | null;
  oxigenacion: number | null;
  estado: string;
  paciente: PacientePlano;
  medico: MedicoPlano;
  medicamentos: MedicamentoConDetalle[];
}

export class ConsultarReceta {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const { rol, entidad } = req.userData;
    const { folio } = req.params as { folio?: string };

    if (!folio) {
      return res.status(400).json({ message: 'Debes proporcionar un folio.' });
    }

    // Solo médico o paciente pueden consultar
    // if (rol !== 'M' && rol !== 'P') {
    //   return res.status(403).json({
    //     message: 'Solo médicos o pacientes pueden consultar recetas por folio.',
    //   });
    // }

    // where dinámico: siempre folio, + id_medico o id_paciente según rol
    const whereClause: { folio: string; id_medico?: number; id_paciente?: number } = { folio };

    if (rol === 'M') {
      whereClause.id_medico = entidad;
    }

    if (rol === 'P') {
      whereClause.id_paciente = entidad;
    }

    try {
      const recetaDB = await Recetas.findOne({
        where: whereClause,
        include: [
          {
            model: Paciente,
            as: 'paciente',
            attributes: ['nombre_completo', 'peso', 'estatura', 'alergias', 'fecha_nacimiento'],
          },
          {
            model: Medicamentos,
            as: 'medicamentos',
            attributes: [
              'id_medicamento',
              'id_producto',
              'cantidad',
              'especificaciones',
              'estatus',
            ],
            include: [
              {
                model: Catalogo,
                as: 'detalle_producto',
                attributes: [
                  'nombre_medicamento',
                  'forma_farmaceutica',
                  'concentracion',
                  'id_producto',
                ],
              },
            ],
          },
          {
            model: Medico,
            as: 'medico',
            attributes: ['nombre_completo', 'cedula_profesional', 'rfc', 'telefono'],
            include: [
              {
                model: Usuario,
                as: 'usuario',
                attributes: ['email'],
              },
            ],
          },
        ],
      });

      if (!recetaDB) {
        return res
          .status(404)
          .json({ message: 'Receta no encontrada o no pertenece al usuario autenticado.' });
      }

      const recetaPlana = recetaDB.get({ plain: true }) as RecetaPlana;

      const codigoQR = await generarQRrecetas(folio);

      const respuestaReceta = {
        receta_principales: {
          id_receta: recetaPlana.id_receta,
          folio: recetaPlana.folio,
          fecha_expedicion: recetaPlana.fecha_expedicion,
          padecimiento: recetaPlana.padecimiento,
          temperatura: recetaPlana.temperatura,
          presion: recetaPlana.presion,
          oxigenacion: recetaPlana.oxigenacion,
          estado: recetaPlana.estado,
          qr: codigoQR,
        },

        paciente: {
          nombre_completo: recetaPlana.paciente.nombre_completo,
          edad: calcularEdad(recetaPlana.paciente.fecha_nacimiento),
          fecha_nacimiento: recetaPlana.paciente.fecha_nacimiento,
          peso: recetaPlana.paciente.peso,
          estatura: recetaPlana.paciente.estatura,
          alergias: recetaPlana.paciente.alergias,
        },

        medico: {
          nombre: recetaPlana.medico.nombre_completo,
          cedula: recetaPlana.medico.cedula_profesional,
          correo: recetaPlana.medico.usuario.email,
          telefono: recetaPlana.medico.telefono,
        },

        medicamentos: recetaPlana.medicamentos.map((item) => ({
          id_medicamento: item.id_medicamento,
          id_producto: item.id_producto,
          nombre_medicamento: item.detalle_producto.nombre_medicamento,
          forma_farmaceutica: item.detalle_producto.forma_farmaceutica,
          concentracion: item.detalle_producto.concentracion,
          cantidad: item.cantidad,
          indicaciones: item.especificaciones,
          estatus_surtido: item.estatus,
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
