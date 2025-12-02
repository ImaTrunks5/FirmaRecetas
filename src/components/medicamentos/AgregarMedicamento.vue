<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrar"
  >
    <section
      class="bg-[#E8F2FB] rounded-2xl items-center gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] shadow-2xl p-5 w-9/12 h-5/6 flex flex-col"
    >
      <h3 class="text-2xl font-bold">Medicamentos</h3>
      <div
        class="w-3/5 px-3 flex justify-center items-center gap-2 py-1.5 bg-blue-inputs/50 rounded-md"
      >
        <Search :size="14" />
        <input
          v-model="busqueda"
          @input="filtrarMedicamentos"
          placeholder="Buscar"
          class="flex-1 outline-none bg-transparent"
        />
      </div>
      <section class="overflow-y-auto flex flex-col gap-3.5 items-center w-full custom-scrollbar">
        <button
          v-for="medicamento in medicamentosFiltrados"
          :key="medicamento.id_producto"
          :class="[
            'rounded-xl drop-shadow-lg w-3/5 px-3 py-2 transition-colors text-left',
            estaSeleccionado(medicamento)
              ? 'bg-blue-inputs'
              : 'bg-white/70 hover:bg-blue-inputs/80',
          ]"
          @click="toggleMedicamento(medicamento)"
        >
          <p class="font-medium">
            {{ medicamento.nombre_medicamento }}
          </p>
          <p class="text-sm text-gray-600">
            {{ medicamento.concentracion }} - {{ medicamento.forma_farmaceutica }} -
            {{ medicamento.presentacion }}
          </p>
        </button>

        <!-- Mensaje cuando no hay resultados -->
        <p v-if="medicamentosFiltrados.length === 0" class="text-gray-500 mt-4">
          No se encontraron medicamentos
        </p>
      </section>
      <div class="flex gap-3 w-1/2">
        <button
          @click="agregar"
          :disabled="medicamentosSeleccionados.length === 0"
          class="flex-1 bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white font-bold p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Agregar ({{ medicamentosSeleccionados.length }})
        </button>
        <button
          @click="cerrar"
          class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 rounded-lg transition-colors"
        >
          Cancelar
        </button>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, watch } from 'vue';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { useMedicamento } from '@/composables/useMedicamento';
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

// Props
const props = defineProps<{
  modelValue: boolean;
  medSeleccionados: Medicamento[];
}>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  agregar: [medicamento: Medicamento[]];
}>();

const agregar = () => {
  if (medicamentosSeleccionados.value.length > 0) {
    emit('agregar', [...medicamentosSeleccionados.value]);
    cerrar();
  }
};

const cerrar = () => {
  emit('update:modelValue', false);
  limpiar();
};

// Watch para reinicializar la lista cuando se abre el modal
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      // Restaurar la lista completa cuando se abre el modal
      medicamentosSeleccionados.value.push(...props.medSeleccionados);
      medicamentosFiltrados.value = medicamentos.value;
    }
  },
);

onMounted(async () => {
  await obtenerMedicamentos();
  // Inicializar con todos los medicamentos
  medicamentosFiltrados.value = medicamentos.value;
});
</script>
