import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { medicamentoService } from '@/services/medicamentoService';
import { ref } from 'vue';
const medicamentos = ref<Medicamento[]>([]);

export const useMedicamento = () => {
  const medicamentosSeleccionados = ref<Medicamento[]>([]);
  const medicamentosFiltrados = ref<Medicamento[]>([]);
  const busqueda = ref('');

  const obtenerMedicamentos = async () => {
    try {
      medicamentos.value = await medicamentoService.obtenerMedicamentos();
      return medicamentos.value;
    } catch (error) {
      throw error;
    }
  };

  const filtrarMedicamentos = () => {
    const terminoBusqueda = busqueda.value.toLowerCase().trim();

    if (terminoBusqueda === '') {
      // Si no hay búsqueda, mostrar todos
      medicamentosFiltrados.value = medicamentos.value;
    } else {
      // Filtrar por nombre, concentración, forma farmacéutica o presentación
      medicamentosFiltrados.value = medicamentos.value.filter((medicamento) => {
        const nombre = medicamento.nombre_medicamento.toLowerCase();
        const concentracion = medicamento.concentracion.toLowerCase();
        const forma = medicamento.forma_farmaceutica.toLowerCase();
        const presentacion = medicamento.presentacion.toLowerCase();

        return (
          nombre.includes(terminoBusqueda) ||
          concentracion.includes(terminoBusqueda) ||
          forma.includes(terminoBusqueda) ||
          presentacion.includes(terminoBusqueda)
        );
      });
    }
  };

  const toggleMedicamento = (medicamento: Medicamento) => {
    const index = medicamentosSeleccionados.value.findIndex(
      (m) => m.id_producto === medicamento.id_producto,
    );

    if (index > -1) {
      medicamentosSeleccionados.value.splice(index, 1);
    } else {
      medicamentosSeleccionados.value.push({
        ...medicamento,
        especificaciones: '',
        cantidad: 0,
      });
    }
  };

  const estaSeleccionado = (medicamento: Medicamento): boolean => {
    return medicamentosSeleccionados.value.some((m) => m.id_producto === medicamento.id_producto);
  };

  // Agregar medicamentos a la lista existente
  const agregarMedicamentos = (medicamentosAgregados: Medicamento[]) => {
    medicamentosSeleccionados.value = [];
    medicamentosSeleccionados.value.push(...medicamentosAgregados);
  };

  // Eliminar un medicamento de la lista
  const eliminarMedicamento = (index: number) => {
    medicamentosSeleccionados.value.splice(index, 1);
  };

  const limpiar = () => {
    medicamentosSeleccionados.value = [];
    busqueda.value = '';
  };

  return {
    medicamentos,
    medicamentosSeleccionados,
    medicamentosFiltrados,
    busqueda,
    obtenerMedicamentos,
    filtrarMedicamentos,
    toggleMedicamento,
    estaSeleccionado,
    agregarMedicamentos,
    eliminarMedicamento,
    limpiar,
  };
};
