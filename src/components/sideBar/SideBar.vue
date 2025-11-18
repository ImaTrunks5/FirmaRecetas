<template>
  <section class="bg-gray-1 rounded-tr-2xl rounded-br-2xl flex-col flex min-w-2/12 pt-10 gap-3">
    <button
      @click="$router.push('/inicio/crearReceta')"
      :class="getLinkClass('/inicio/crearReceta')"
    >
      <FilePlus />
      <span>Crear Receta</span>
    </button>

    <button
      @click="$router.push('/inicio/editarReceta')"
      :class="getLinkClass('/inicio/editarReceta')"
    >
      <FilePen />
      <span>Editar Receta</span>
    </button>

    <button @click="$router.push('/inicio/verRecetas')" :class="getLinkClass('/inicio/verRecetas')">
      <FileText />
      <span>Ver Receta</span>
    </button>

    <button
      @click="$router.push('/inicio/verificarReceta')"
      :class="getLinkClass('/inicio/verificarReceta')"
    >
      <FileCheck />
      <span>Verificar Receta</span>
    </button>
  </section>
</template>

<script lang="ts" setup>
import { FileCheck, FilePen, FilePlus, FileText } from 'lucide-vue-next';
import { useRoute } from 'vue-router';

const route = useRoute();

const getLinkClass = (path: string) => {
  const baseClass =
    'flex items-center p-5 py-2 gap-2 transition-all duration-200 cursor-pointer text-left w-full';
  const activeClass =
    'rounded-r-xl bg-gradient-to-l from-blue-400/40 to-transparent backdrop-blur-md shadow-md';
  const inactiveClass = 'hover:bg-blue-400/10';

  return route.path === path ? `${baseClass} ${activeClass}` : `${baseClass} ${inactiveClass}`;
};
</script>
