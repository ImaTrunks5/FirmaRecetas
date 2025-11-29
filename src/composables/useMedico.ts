import type { MedicoFronted } from '@/interfaces/medico.interface';
import { medicoService } from '@/services/medicoService';
import { ref } from 'vue';
const medico = ref<MedicoFronted>({
  nombre: '',
  cedula: '',
  direccion: '',
  correo: '',
  telefono: '',
});
export const useMedico = () => {
  const obtenerDatosMedico = async (): Promise<MedicoFronted> => {
    try {
      const medicoDatos = await medicoService.obtenerDatosMedico();
      medico.value = {
        telefono: medicoDatos.data.telefono,
        nombre: medicoDatos.data.nombre_completo,
        cedula: medicoDatos.data.cedula_profesional,
        correo: medicoDatos.data.usuario.email,
        direccion: '',
      };
      return medico.value;
    } catch (error) {
      throw error;
    }
  };

  return {
    medico,
    obtenerDatosMedico,
  };
};
