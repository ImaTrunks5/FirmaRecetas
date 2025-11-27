import type { MedicoFronted } from '@/interfaces/medico.interface';
import { medicoService } from '@/services/medicoService';

export const useMedico = () => {
  const obtenerDatosMedico = async (): Promise<MedicoFronted> => {
    try {
      const medicoDatos = await medicoService.obtenerDatosMedico();
      const datos: MedicoFronted = {
        telefono: medicoDatos.data.telefono,
        nombre: medicoDatos.data.nombre_completo,
        cedula: medicoDatos.data.cedula_profesional,
        correo: medicoDatos.data.usuario.email,
        direccion: '',
      };
      return datos;
    } catch (error) {
      throw error;
    }
  };

  return {
    obtenerDatosMedico,
  };
};
