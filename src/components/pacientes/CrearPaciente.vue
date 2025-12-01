<template>
  <div
    v-if="mostrarModalCrear"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="cerrarModalCrear"
  >
    <section
      class="bg-[#E8F2FB] rounded-2xl items-center gap-5 drop-shadow-xl/60 drop-shadow-[#BCDAEE] shadow-2xl p-5 w-9/12 max-h-5/6 flex flex-col overflow-hidden"
    >
      <h3 class="text-2xl font-bold">Registrar Nuevo Paciente</h3>

      <section class="overflow-y-auto flex flex-col gap-3.5 items-center w-full custom-scrollbar">
        <div class="w-3/5 flex flex-col gap-4">
          <!-- Nombre -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Nombre(s) *</label>
            <input
              v-model="registroPacienteForm.nombre"
              type="text"
              placeholder="Nombre completo"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Apellido Paterno -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Apellido Paterno *</label>
            <input
              v-model="registroPacienteForm.ap_paterno"
              type="text"
              placeholder="Apellido paterno"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Apellido Materno -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Apellido Materno *</label>
            <input
              v-model="registroPacienteForm.ap_materno"
              type="text"
              placeholder="Apellido materno"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- CURP -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">CURP * (18 caracteres)</label>
            <input
              v-model="registroPacienteForm.CURP"
              type="text"
              maxlength="18"
              placeholder="CURP del paciente"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 uppercase"
              :disabled="cargando"
            />
          </div>

          <!-- Fecha de Nacimiento -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Fecha de Nacimiento *</label>
            <input
              v-model="registroPacienteForm.fecha_nacimiento"
              type="date"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Email -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Correo Electrónico *</label>
            <input
              v-model="registroPacienteForm.email"
              type="email"
              placeholder="correo@ejemplo.com"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Peso -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Peso (kg) *</label>
            <input
              v-model="registroPacienteForm.peso"
              type="number"
              step="0.1"
              min="0"
              placeholder="Peso en kilogramos"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Estatura -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Estatura (cm) *</label>
            <input
              v-model="registroPacienteForm.estatura"
              type="number"
              step="0.1"
              min="0"
              placeholder="Estatura en centímetros"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70"
              :disabled="cargando"
            />
          </div>

          <!-- Alergias -->
          <div class="flex flex-col gap-1">
            <label class="font-semibold text-sm">Alergias *</label>
            <textarea
              v-model="registroPacienteForm.alergias"
              placeholder="Ej: Negadas, Penicilina, Polen, etc."
              rows="3"
              class="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white/70 resize-none"
              :disabled="cargando"
            />
          </div>
        </div>
      </section>

      <!-- Mensajes -->
      <div v-if="mensaje" class="text-green-600 font-semibold text-sm">{{ mensaje }}</div>
      <div v-if="error" class="text-red-600 font-semibold text-sm">{{ error }}</div>

      <!-- Botones -->
      <div class="flex gap-3 w-3/5">
        <button
          @click="registrarPaciente"
          :disabled="cargando"
          class="flex-1 bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white font-bold p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ cargando ? 'Registrando...' : 'Registrar Paciente' }}
        </button>
        <button
          @click="cerrarModalCrear"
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

const {
  registroPacienteForm,
  cargando,
  error,
  mensaje,
  mostrarModalCrear,
  registrarPaciente,
  cerrarModalCrear,
} = usePaciente();
</script>
