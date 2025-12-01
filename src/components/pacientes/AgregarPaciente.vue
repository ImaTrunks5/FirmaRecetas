<template>
  <div
    v-if="mostrarModalAgregar"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrarModalAgregar"
  >
    <section
      class="bg-[#E8F2FB] rounded-2xl items-center gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] shadow-2xl p-5 w-9/12 h-5/6 flex flex-col"
    >
      <h3 class="text-2xl font-bold">Vincular Paciente Existente</h3>
      <div
        class="w-3/5 px-3 flex justify-center items-center gap-2 py-1.5 bg-blue-inputs/50 rounded-md"
      >
        <Search :size="14" />
        <input
          v-model="busqueda"
          @input="filtrarPacientes"
          placeholder="Buscar por nombre o CURP"
          class="flex-1 outline-none bg-transparent"
        />
      </div>

      <section
        class="overflow-y-auto flex flex-col gap-3.5 items-center w-full custom-scrollbar flex-1"
      >
        <button
          v-for="paciente in pacientesFiltrados"
          :key="paciente.id_paciente"
          :class="[
            'rounded-xl drop-shadow-lg w-3/5 px-3 py-2 transition-colors',
            estaSeleccionado(paciente) ? 'bg-blue-inputs ' : 'bg-white/70 hover:bg-blue-inputs/80',
          ]"
          @click="seleccionarPaciente(paciente)"
        >
          <div class="flex flex-col text-left">
            <span class="font-semibold">{{ paciente.nombre_completo }}</span>
            <span class="text-sm text-gray-600">CURP: {{ paciente.CURP }}</span>
            <span class="text-xs text-gray-500">{{ paciente.email }}</span>
          </div>
        </button>

        <!-- Mensaje cuando no hay resultados -->
        <p v-if="pacientesFiltrados.length === 0" class="text-gray-500 mt-4">
          No se encontraron pacientes disponibles
        </p>
      </section>

      <!-- Mensajes -->
      <div v-if="mensaje" class="text-green-600 font-semibold text-sm">{{ mensaje }}</div>
      <div v-if="error" class="text-red-600 font-semibold text-sm">{{ error }}</div>

      <div class="flex gap-3 w-1/2">
        <button
          @click="vincularPaciente"
          :disabled="!pacienteSeleccionado || cargando"
          class="flex-1 bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white font-bold p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ cargando ? 'Vinculando...' : `Vincular${pacienteSeleccionado ? ' (1)' : ''}` }}
        </button>
        <button
          @click="cerrarModalAgregar"
          :disabled="cargando"
          class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancelar
        </button>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { usePaciente } from '@/composables/usePaciente';
import { Search } from 'lucide-vue-next';

const {
  pacientesFiltrados,
  pacienteSeleccionado,
  busqueda,
  cargando,
  error,
  mensaje,
  mostrarModalAgregar,
  filtrarPacientes,
  seleccionarPaciente,
  estaSeleccionado,
  vincularPaciente,
  cerrarModalAgregar,
} = usePaciente();
</script>
