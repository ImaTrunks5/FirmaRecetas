import type { InventarioItem } from '@/interfaces/farmacia.interface';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { farmaciaService, type RegistrarInventarioBody } from '@/services/farmaciaService';
import { ref, computed } from 'vue';

const inventario = ref<InventarioItem[]>([]);
const busqueda = ref('');
const cargando = ref(false);
const error = ref('');
const mensaje = ref('');
const mostrarModalAgregar = ref(false);

export const useFarmacia = () => {
  const obtenerInventario = async (idFarmacia: number | undefined) => {
    try {
      if (!idFarmacia) {
        error.value = 'ID de farmacia no disponible';
        return;
      }
      cargando.value = true;
      error.value = '';
      inventario.value = await farmaciaService.obtenerInventario(idFarmacia);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al obtener el inventario';
      console.error('Error al obtener inventario:', err);
    } finally {
      cargando.value = false;
    }
  };

  const registrarInventario = async (
    medicamentos: Array<{ medicamento: Medicamento; stock: number }>,
  ) => {
    try {
      cargando.value = true;
      error.value = '';
      mensaje.value = '';

      const body: RegistrarInventarioBody = {
        productos: medicamentos.map((item) => ({
          id_producto: item.medicamento.id_producto,
          stock: item.stock,
        })),
      };

      const response = await farmaciaService.registrarInventario(body);
      mensaje.value = response.message;
      return response;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al registrar inventario';
      console.error('Error al registrar inventario:', err);
      throw err;
    } finally {
      cargando.value = false;
    }
  };

  const inventarioFiltrado = computed(() => {
    if (!busqueda.value.trim()) {
      return inventario.value;
    }

    const busquedaLower = busqueda.value.toLowerCase();
    return inventario.value.filter((item) => {
      const medicamento = item.Catalogo;
      return (
        medicamento.nombre_medicamento.toLowerCase().includes(busquedaLower) ||
        medicamento.forma_farmaceutica.toLowerCase().includes(busquedaLower) ||
        medicamento.concentracion.toLowerCase().includes(busquedaLower) ||
        medicamento.presentacion.toLowerCase().includes(busquedaLower)
      );
    });
  });

  const limpiarBusqueda = () => {
    busqueda.value = '';
  };

  const stockBajo = (stock: number): boolean => {
    return stock < 10;
  };

  const stockMedio = (stock: number): boolean => {
    return stock >= 10 && stock < 50;
  };

  const stockAlto = (stock: number): boolean => {
    return stock >= 50;
  };

  const abrirModalAgregar = () => {
    mostrarModalAgregar.value = true;
  };

  const cerrarModalAgregar = () => {
    mostrarModalAgregar.value = false;
    error.value = '';
    mensaje.value = '';
  };

  const medicamentosEnInventario = computed(() => {
    return inventario.value.map((item) => item.id_producto);
  });

  return {
    inventario,
    inventarioFiltrado,
    busqueda,
    cargando,
    error,
    mensaje,
    mostrarModalAgregar,
    medicamentosEnInventario,
    obtenerInventario,
    registrarInventario,
    limpiarBusqueda,
    stockBajo,
    stockMedio,
    stockAlto,
    abrirModalAgregar,
    cerrarModalAgregar,
  };
};
