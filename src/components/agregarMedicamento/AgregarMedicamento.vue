<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrar"
  >
    <section
      class="bg-[#E8F2FB] rounded-2xl items-centers gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] shadow-2xl p-5 w-9/12 h-5/6 flex flex-col"
    >
      <h3 class="text-2xl font-bold text-center">Medicamentos</h3>

      <section class="overflow-y-auto flex-1">
        <button v-for="medicamento in medicamentos" :key="medicamento.id_producto">
          {{
            `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica} ${medicamento.presentacion}`
          }}
        </button>
      </section>
      <div class="flex gap-3">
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
      <!-- <div class="flex flex-col gap-4">
        <label class="block font-semibold mb-1">Nombre del Medicamento</label>
        <input
          type="text"
          v-model="medicamento.nombre_medicamento"
          placeholder="Ej: Paracetamol"
          class="w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 rounded-xl drop-shadow-lg"
          required
        />
        <ul class="overflow-y-auto">
          <button v-for="medicamento in medicamentos" :key="medicamento.id_producto">
            {{
              `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica} ${medicamento.presentacion}`
            }}
          </button>
        </ul>


      </div> -->
    </section>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive } from 'vue';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { useMedicamento } from '@/composables/useMedicamento';

const { obtenerMedicamentos, medicamentos } = useMedicamento();

onMounted(async () => await obtenerMedicamentos());
// Props
defineProps<{
  modelValue: boolean;
}>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  agregar: [medicamento: Medicamento];
}>();

const medicamento = reactive<Medicamento>({
  nombre_medicamento: '',
  especificaciones: '',
  cantidad: 0,
});

const agregar = () => {
  if (medicamento.nombre_medicamento && medicamento.especificaciones && medicamento.cantidad > 0) {
    emit('agregar', { ...medicamento });
    limpiar();
    cerrar();
  }
};

const cerrar = () => {
  emit('update:modelValue', false);
  limpiar();
};

const limpiar = () => {
  medicamento.nombre_medicamento = '';
  medicamento.especificaciones = '';
  medicamento.cantidad = 0;
};
</script>
