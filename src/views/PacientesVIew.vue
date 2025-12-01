<template>
  <!-- <section class="flex-1 m-10 flex flex-col gap-3 bg-amber-300"> -->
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

    <article class="bg-white flex-1 rounded-2xl p-10">
      <div class="mb-6">
        <!-- <p class="text-gray-600 text-sm">
          Gestiona tus pacientes y crea recetas médicas de forma rápida y segura
        </p> -->
      </div>
      <ul class="space-y-2 flex-1 flex flex-col gap-2">
        <li class="w-full">
          <div
            class="flex items-center transition-colors bg-blue-inputs shadow-md/70 shadow-blue-1 px-3 py-2 rounded-xl font-bold w-11/12"
          >
            <p class="flex-1 flex items-center justify-center text-center">Nombre</p>
            <p class="flex-1 flex items-center justify-center text-center">Peso</p>
            <p class="flex-1 flex items-center justify-center text-center">Estatura</p>
            <p class="flex-1 flex items-center justify-center text-center">Fecha de Nacimiento</p>
            <p class="flex-1 flex items-center justify-center text-center">CURP</p>
          </div>
        </li>
        <li v-for="(paciente, index) in pacientes" :key="index" class="flex w-full gap-1.5">
          <div
            class="flex items-center transition-colors w-11/12 bg-white shadow-md/70 shadow-blue-1 px-3 py-2 rounded-xl"
          >
            <p class="flex-1 flex items-center justify-center text-center">
              {{ paciente.nombre_completo }}
            </p>
            <p class="flex-1 flex items-center justify-center text-center">{{ paciente.peso }}</p>
            <p class="flex-1 flex items-center justify-center text-center">
              {{ paciente.estatura }}
            </p>
            <p class="flex-1 flex items-center justify-center text-center">
              {{ paciente.fecha_nacimiento }}
            </p>
            <p class="flex-1 flex items-center justify-center text-center">{{ paciente.CURP }}</p>
          </div>
          <button
            class="flex items-center flex-1 p-2 duration-200 cursor-pointer text-left gap-0.5 text-white bg-blue-1 hover:bg-blue-1/30 rounded-xl"
            @click="crearReceta(paciente)"
          >
            <FileText :size="18" />
            <label for="" class="flex-1 text-center text-sm cursor-pointer">Crear Receta</label>
          </button>
        </li>
      </ul>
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
import { Plus, FileText, UserPlus } from 'lucide-vue-next';

const { obtenerPacientes, crearReceta, pacientes, abrirModalCrear, abrirModalAgregar } =
  usePaciente();

onMounted(async () => await obtenerPacientes());
</script>
