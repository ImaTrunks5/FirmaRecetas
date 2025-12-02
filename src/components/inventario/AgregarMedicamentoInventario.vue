<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrar"
  >
    <section
      class="bg-[#E8F2FB] rounded-2xl items-center gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] shadow-2xl p-5 w-9/12 h-5/6 flex flex-col"
    >
      <h3 class="text-2xl font-bold">Agregar Medicamentos al Inventario</h3>
      <div
        class="w-3/5 px-3 flex justify-center items-center gap-2 py-1.5 bg-blue-inputs/50 rounded-md"
      >
        <Search :size="14" />
        <input
          v-model="busqueda"
          @input="filtrarMedicamentos"
          placeholder="Buscar medicamento..."
          class="flex-1 outline-none bg-transparent"
        />
      </div>

      <section
        class="overflow-y-auto flex flex-col gap-3.5 items-center w-full custom-scrollbar flex-1"
      >
        <div
          v-for="medicamento in medicamentosFiltrados"
          :key="medicamento.id_producto"
          class="w-3/5 flex flex-col gap-2"
        >
          <button
            :disabled="yaExisteEnInventario(medicamento.id_producto)"
            @click="
              !yaExisteEnInventario(medicamento.id_producto) && toggleMedicamento(medicamento)
            "
            :class="[
              'rounded-xl drop-shadow-lg px-3 py-2 transition-colors text-left',
              estaSeleccionado(medicamento)
                ? 'bg-blue-inputs'
                : yaExisteEnInventario(medicamento.id_producto)
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-white/70 hover:bg-blue-inputs/80',
            ]"
          >
            <p class="font-medium">
              {{ medicamento.nombre_medicamento }}
            </p>
            <p class="text-sm text-gray-600">
              {{ medicamento.concentracion }} - {{ medicamento.forma_farmaceutica }} -
              {{ medicamento.presentacion }}
            </p>
            <p
              v-if="yaExisteEnInventario(medicamento.id_producto)"
              class="text-xs text-red-600 mt-1"
            >
              Ya está en el inventario
            </p>
          </button>

          <!-- Input de stock cuando está seleccionado -->
          <div v-if="estaSeleccionado(medicamento)" class="flex items-center gap-2 px-3">
            <label class="text-sm font-semibold">Stock inicial:</label>
            <input
              v-model.number="medicamentosConStock[medicamento.id_producto]"
              type="number"
              min="1"
              placeholder="Cantidad"
              class="flex-1 px-3 py-2 rounded-lg bg-white border-2 border-blue-1 focus:outline-none focus:ring-2 focus:ring-blue-1"
              @input="validarStock(medicamento.id_producto)"
              @click.stop
            />
          </div>
        </div>

        <!-- Mensaje cuando no hay resultados -->
        <p v-if="medicamentosFiltrados.length === 0" class="text-gray-500 mt-4">
          No se encontraron medicamentos disponibles
        </p>
      </section>

      <!-- Mensajes -->
      <div v-if="mensajeLocal" class="text-green-600 font-semibold text-sm">{{ mensajeLocal }}</div>
      <div v-if="errorLocal" class="text-red-600 font-semibold text-sm">{{ errorLocal }}</div>

      <div class="flex gap-3 w-1/2">
        <button
          @click="agregar"
          :disabled="!puedeAgregar || cargandoLocal"
          class="flex-1 bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white font-bold p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ cargandoLocal ? 'Agregando...' : `Agregar (${medicamentosSeleccionados.length})` }}
        </button>
        <button
          @click="cerrar"
          :disabled="cargandoLocal"
          class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancelar
        </button>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, watch, ref, computed } from 'vue';
import { useMedicamento } from '@/composables/useMedicamento';
import { useFarmacia } from '@/composables/useFarmacia';
import { Search } from 'lucide-vue-next';

const {
  medicamentos,
  medicamentosSeleccionados,
  medicamentosFiltrados,
  busqueda,
  obtenerMedicamentos,
  toggleMedicamento,
  estaSeleccionado,
  filtrarMedicamentos,
  limpiar,
} = useMedicamento();

const { medicamentosEnInventario, registrarInventario, obtenerInventario } = useFarmacia();

// Props
const props = defineProps<{
  modelValue: boolean;
  idFarmacia: number;
}>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  agregado: [];
}>();

// Estado local
const medicamentosConStock = ref<Record<number, number>>({});
const cargandoLocal = ref(false);
const errorLocal = ref('');
const mensajeLocal = ref('');

const yaExisteEnInventario = (idProducto: number): boolean => {
  return medicamentosEnInventario.value.includes(idProducto);
};

const validarStock = (idProducto: number) => {
  const stock = medicamentosConStock.value[idProducto];
  if (!stock || stock < 1) {
    medicamentosConStock.value[idProducto] = 1;
  }
};

const puedeAgregar = computed(() => {
  if (medicamentosSeleccionados.value.length === 0) return false;

  // Verificar que todos los medicamentos seleccionados tengan stock válido
  return medicamentosSeleccionados.value.every((med) => {
    const stock = medicamentosConStock.value[med.id_producto];
    return stock && stock >= 1;
  });
});

const agregar = async () => {
  if (!puedeAgregar.value) return;

  try {
    cargandoLocal.value = true;
    errorLocal.value = '';
    mensajeLocal.value = '';

    const medicamentosParaAgregar = medicamentosSeleccionados.value.map((med) => ({
      medicamento: med,
      stock: medicamentosConStock.value[med.id_producto] || 1,
    }));

    await registrarInventario(medicamentosParaAgregar);
    await obtenerInventario(props.idFarmacia);

    mensajeLocal.value = 'Medicamentos agregados correctamente';
    emit('agregado');

    cerrar();
    // setTimeout(() => {
    // }, 1500);
  } catch (err) {
    errorLocal.value = err instanceof Error ? err.message : 'Error al agregar medicamentos';
  } finally {
    cargandoLocal.value = false;
  }
};

const cerrar = () => {
  emit('update:modelValue', false);
  limpiar();
  medicamentosConStock.value = {};
  errorLocal.value = '';
  mensajeLocal.value = '';
};

// Watch para reinicializar la lista cuando se abre el modal
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      medicamentosFiltrados.value = medicamentos.value.filter(
        (med) => !yaExisteEnInventario(med.id_producto),
      );
    }
  },
);

onMounted(async () => {
  await obtenerMedicamentos();
  medicamentosFiltrados.value = medicamentos.value;
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #bcdaee;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #a0c4d9;
}
</style>
