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

      <section class="overflow-y-auto flex flex-col gap-3.5 items-center">
        <button
          v-for="medicamento in medicamentos"
          :key="medicamento.id_producto"
          class="bg-white/70 rounded-xl drop-shadow-lg w-3/5 px-3 py-2 hover:bg-blue-inputs/80"
          @click="agregarMedicamento(medicamento)"
        >
          {{
            `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica} ${medicamento.presentacion}`
          }}
        </button>
      </section>
      <div class="flex gap-3 w-1/2">
        <button
          @click="agregar"
          class="flex-1 bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white font-bold p-1.5 rounded-lg transition-colors"
        >
          Agregar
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
import { onMounted, ref } from 'vue';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { useMedicamento } from '@/composables/useMedicamento';

const { obtenerMedicamentos, medicamentos } = useMedicamento();

const medicamentosSeleccionados = ref<Medicamento[]>([]);

// Props
defineProps<{
  modelValue: boolean;
}>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  agregar: [medicamento: Medicamento[]];
}>();

const agregarMedicamento = (medicamento: Medicamento) => {
  medicamentosSeleccionados.value.push(medicamento);
};

const agregar = () => {
  if (medicamentosSeleccionados.value.length > 0) {
    // Emitir el array completo
    emit('agregar', [...medicamentosSeleccionados.value]);
    cerrar();
  }
};

const limpiar = () => {
  medicamentosSeleccionados.value = [];
};

const cerrar = () => {
  emit('update:modelValue', false);
  limpiar();
};

onMounted(async () => await obtenerMedicamentos());
</script>
