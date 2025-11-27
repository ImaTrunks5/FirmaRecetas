import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { medicamentoService } from '@/services/medicamentoService';
import { ref } from 'vue';
const medicamentos = ref<Medicamento[]>([]);
export const useMedicamento = () => {
  const obtenerMedicamentos = async () => {
    try {
      medicamentos.value = await medicamentoService.obtenerMedicamentos();
      console.log(medicamentos.value);
    } catch (error) {
      throw error;
    }
  };

  return {
    obtenerMedicamentos,
    medicamentos,
  };
};
