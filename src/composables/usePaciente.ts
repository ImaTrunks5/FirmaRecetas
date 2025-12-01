import type { Paciente } from '@/interfaces/paciente.interface';
import { pacienteService } from '@/services/pacienteService';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { calcularEdad } from '@/helpers/calcularEdad';

const pacientes = ref<Paciente[]>([]);

export const usePaciente = () => {
  const router = useRouter();
  const paciente = ref<Paciente>();
  const edad = ref('');
  const obtenerPacientes = async () => {
    try {
      pacientes.value = await pacienteService.obtenerPacientes();
      return pacientes.value;
    } catch (error) {
      throw error;
    }
  };

  const obtenerPaciente = async (pacienteId: string) => {
    await obtenerPacientes();
    paciente.value = pacientes.value.find((p) => p.id_paciente?.toString() === pacienteId);
    if (paciente.value !== undefined) {
      edad.value = calcularEdad(paciente.value.fecha_nacimiento);
      // Inicializar signos_vitales si no existe
      if (!paciente.value.signos_vitales) {
        paciente.value.signos_vitales = {
          temperatura: 0,
          presion: 0,
          oxigenacion: 0,
        };
      }
    }
  };

  const crearReceta = (paciente: Paciente) => {
    router.push({
      name: 'Crear Receta',
      query: { id: paciente.id_paciente?.toString() },
    });
  };

  return {
    pacientes,
    paciente,
    edad,
    obtenerPacientes,
    obtenerPaciente,
    crearReceta,
  };
};
