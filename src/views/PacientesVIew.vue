<template>
  <!-- <section class="flex-1 m-10 flex flex-col gap-3 bg-amber-300"> -->
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <h1 class="text-3xl">Pacientes</h1>
    <article class="bg-white flex-1 rounded-2xl p-10">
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
            class="flex items-center flex-1 p-2 duration-200 cursor-pointer text-left text-white bg-blue-1 hover:bg-blue-1/30 rounded-xl"
            @click="crearReceta(paciente)"
          >
            <label for="" class="flex-1 text-center">Crear Receta</label>
          </button>
        </li>
      </ul>
    </article>
  </section>
</template>

<script lang="ts" setup>
import BarraNavegacion from '@/components/ui/BarraNavegacion.vue';
import { usePaciente } from '@/composables/usePaciente';
import { onMounted } from 'vue';

const { obtenerPacientes, crearReceta, pacientes } = usePaciente();

onMounted(async () => await obtenerPacientes());
</script>
