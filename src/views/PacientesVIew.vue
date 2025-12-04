<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">Pacientes</h1>
      <div class="flex gap-3">
        <button
          @click="abrirModalAgregar"
          class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold px-5 py-2.5 rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:shadow-blue-1/40"
        >
          <UserPlus :size="20" />
          <span>Elegir Paciente</span>
        </button>

        <button
          @click="abrirModalCrear"
          class="bg-blue-inputs hover:bg-blue-inputs/80 font-semibold px-5 py-2.5 rounded-lg shadow-md transition-all duration-200 flex items-center gap-2 hover:shadow-lg"
        >
          <Plus :size="20" />
          <span>Agregar Paciente</span>
        </button>
      </div>
    </div>

    <article class="bg-white flex-1 rounded-2xl p-10 flex flex-col">
      <div class="mb-6">
        <p class="text-gray-600 text-sm">Gestiona tus pacientes y crea recetas médicas.</p>
      </div>

      <div class="flex flex-col gap-4 flex-1">
        <!-- Stats -->
        <div class="grid grid-cols-3 gap-4 mb-2">
          <div class="bg-blue-inputs/30 rounded-lg p-4 flex items-center gap-3">
            <Users :size="32" class="text-blue-1" />
            <div>
              <p class="text-sm text-gray-600">Total Pacientes</p>
              <p class="text-2xl font-bold">{{ pacientes.length }}</p>
            </div>
          </div>
          <div class="bg-green-100 rounded-lg p-4 flex items-center gap-3">
            <ClipboardCheck :size="32" class="text-green-600" />
            <div>
              <p class="text-sm text-gray-600">Vinculados</p>
              <p class="text-2xl font-bold">{{ pacientes.length }}</p>
            </div>
          </div>
          <div class="bg-blue-100 rounded-lg p-4 flex items-center gap-3">
            <Activity :size="32" class="text-blue-600" />
            <div>
              <p class="text-sm text-gray-600">Activos</p>
              <p class="text-2xl font-bold">{{ pacientes.length }}</p>
            </div>
          </div>
        </div>

        <!-- Tabla header -->
        <div class="mb-2">
          <div class="grid grid-cols-[2fr_1fr_1.5fr_1.5fr_1fr_2fr] gap-4 items-center">
            <div
              class="col-span-6 grid grid-cols-subgrid bg-blue-inputs shadow-md shadow-blue-1/30 px-6 py-3 rounded-xl font-bold"
            >
              <p class="text-center">Nombre</p>
              <p class="text-center">Peso</p>
              <p class="text-center">Estatura</p>
              <p class="text-center">Fecha de Nacimiento</p>
              <p class="text-center">CURP</p>
              <p class="text-center">Receta</p>
            </div>
            <div class="w-full"></div>
          </div>
        </div>

        <!-- Lista scrolleable -->
        <div class="flex-1 overflow-y-auto custom-scrollbar space-y-3">
          <div
            v-for="(paciente, index) in pacientes"
            :key="index"
            class="grid grid-cols-[2fr_1fr_1fr_1.5fr_2fr_auto] gap-4 items-center"
          >
            <div
              class="col-span-5 grid grid-cols-subgrid bg-white shadow-md/70 shadow-blue-1 px-6 py-4 rounded-xl hover:shadow-lg hover:shadow-blue-1/40 transition-all duration-200"
            >
              <p class="text-center font-medium">
                {{ paciente.nombre_completo }}
              </p>
              <p class="text-center">{{ paciente.peso }} kg</p>
              <p class="text-center">{{ paciente.estatura }} cm</p>
              <p class="text-center text-gray-600">
                {{ paciente.fecha_nacimiento }}
              </p>
              <p class="text-center text-sm text-gray-500">{{ paciente.CURP }}</p>
            </div>
            <button
              class="flex items-center justify-center gap-2 px-5 py-2.5 text-white bg-blue-1 hover:bg-blue-1/90 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 whitespace-nowrap"
              @click="crearReceta(paciente)"
            >
              <FileText :size="18" />
              <span class="font-semibold">Crear Receta</span>
            </button>
          </div>

          <!-- Sin resultados -->
          <div v-if="pacientes.length === 0" class="flex-1 flex items-center justify-center py-12">
            <div class="flex flex-col items-center gap-3 text-gray-500">
              <UserX :size="64" />
              <p class="text-lg font-semibold">No hay pacientes vinculados</p>
              <p class="text-sm">Agrega un paciente para comenzar</p>
            </div>
          </div>
        </div>
      </div>
    </article>

    <!-- Modal para crear paciente -->
    <CrearPaciente />

    <!-- Modal para agregar paciente existente -->
    <AgregarPaciente />
  </section>
</template>

<script lang="ts" setup>
import BarraNavegacion from '@/components/ui/BarraNavegacion.vue';
import CrearPaciente from '@/components/pacientes/CrearPaciente.vue';
import AgregarPaciente from '@/components/pacientes/AgregarPaciente.vue';
import { usePaciente } from '@/composables/usePaciente';
import { onMounted } from 'vue';
import { Plus, FileText, UserPlus, Users, ClipboardCheck, Activity, UserX } from 'lucide-vue-next';

const { obtenerPacientes, crearReceta, pacientes, abrirModalCrear, abrirModalAgregar } =
  usePaciente();

onMounted(async () => await obtenerPacientes());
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
