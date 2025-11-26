<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrar"
  >
    <form
      class="bg-[#E8F2FB] rounded-2xl p-10 items-centers gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] max-w-md w-full mx-4 shadow-2xl"
    >
      <h3 class="text-2xl font-bold mb-5">Agregar Medicamento</h3>

      <div class="flex flex-col gap-4">
        <div>
          <label class="block font-semibold mb-1">Nombre del Medicamento</label>
          <input
            type="text"
            v-model="medicamento.nombre_medicamento"
            placeholder="Ej: Paracetamol"
            class="w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 rounded-xl drop-shadow-lg"
            required
          />
        </div>

        <div>
          <label class="block font-semibold mb-1">Especificaciones</label>
          <input
            type="text"
            v-model="medicamento.especificaciones"
            placeholder="Ej: 500mg cada 8 horas"
            class="w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 rounded-xl drop-shadow-lg"
            required
          />
        </div>

        <div>
          <label class="block font-semibold mb-1">Cantidad</label>
          <input
            type="number"
            v-model.number="medicamento.cantidad"
            placeholder="Ej: 24"
            min="1"
            class="w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 rounded-xl drop-shadow-lg"
            required
          />
        </div>

        <div class="flex gap-3 mt-4">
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
      </div>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { reactive } from 'vue';

import { useAuth } from '@/composables/useAuth';

const { usuario, esAdmin, esMedico } = useAuth();

// Acceder a los datos del usuario
console.log('ID del usuario:', usuario.value?.id);
console.log('Rol:', usuario.value?.rol);
console.log('ID de entidad:', usuario.value?.entidad);

interface Medicamento {
  nombre_medicamento: string;
  especificaciones: string;
  cantidad: number;
}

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
