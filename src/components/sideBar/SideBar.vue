<template>
  <section class="bg-gray-1 rounded-tr-2xl rounded-br-2xl flex-col flex min-w-2/12 pt-10 gap-3">
    <div class="flex p-5 py-2 gap-2">
      <FilePlus />
      <RouterLink to="/inicio/recetas" class="">Crear Receta</RouterLink>
    </div>
    <div class="flex p-5 py-2 gap-2">
      <FilePen />
      <RouterLink to="/inicio/recetas" class="">Editar Receta</RouterLink>
    </div>
    <div
      class="flex p-5 py-2 gap-2 rounded-r-xl bg-linear-to-l from-blue-400/40 to-transparent backdrop-blur-md shadow-md"
    >
      <FileText />
      <RouterLink to="/inicio/recetas" class="">Ver Receta</RouterLink>
    </div>
    <div class="flex p-5 py-2 gap-2">
      <FileCheck />
      <RouterLink to="/inicio/recetas" class="">Verificar Receta</RouterLink>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { FileCheck, FilePen, FilePlus, FileText } from 'lucide-vue-next';
</script>
