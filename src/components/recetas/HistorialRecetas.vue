<template>
  <!-- <section class="flex-1 m-10 flex flex-col gap-3 bg-amber-300"> -->
  <section class="flex flex-col flex-1 m-10 gap-3">
    <BarraNavegacion />

    <h1 class="text-3xl">Recetas</h1>

    <article class="bg-white rounded-2xl flex-1 p-10 overflow-y-auto custom-scrollbar">
      <ul class="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
        <li
          v-for="(receta, index) in recetas"
          :key="index"
          class="bg-white shadow-md/70 shadow-blue-1 rounded-xl flex flex-col gap-5 px-3 py-2"
        >
          <ClipboardPlus :size="45" class="self-center text-blue-1" />

          <p class="text-black/50 self-center text-center text-xs">
            <strong>No. Folio:</strong> {{ receta.folio }}
          </p>

          <div class="bg-blue-inputs/15 shadow-md/80 shadow-blue-1 rounded-xl p-3 flex-1">
            <p class=""><strong>Nombre:</strong> {{ receta.nombre_paciente }}</p>

            <p class=""><strong>Padecimiento:</strong> {{ receta.padecimiento }}</p>

            <p class="">
              <strong>Fecha de expedición:</strong>
              {{ receta.fecha_expedicion }}
            </p>

            <p class=""><strong>Estado:</strong> {{ receta.estado }}</p>
          </div>

          <button
            class="text-white bg-blue-1 hover:bg-blue-1/30 rounded-xl self-center p-2"
            @click="verReceta(receta.folio)"
          >
            <label class="">Ver Receta</label>
          </button>
        </li>
      </ul>
    </article>
  </section>
</template>

<script lang="ts" setup>
import BarraNavegacion from '@/components/ui/BarraNavegacion.vue';
import { ClipboardPlus } from 'lucide-vue-next';
import { onMounted } from 'vue';
import { useReceta } from '@/composables/useReceta';

const { recetas, obtenerRecetas, verReceta } = useReceta();

onMounted(() => {
  obtenerRecetas();
});
</script>
