<template>
  <section class="bg-gray-1 rounded-tr-2xl rounded-br-2xl flex-col flex min-w-2/12 pt-10 pb-10">
    <div class="flex-1">
      <button
        @click="$router.push('/inicio/historialPacientes')"
        :class="getLinkClass('/inicio/historialPacientes')"
      >
        <FilePlus />
        <span>Pacientes</span>
      </button>

      <button
        @click="$router.push('/inicio/historialRecetas')"
        :class="getLinkClass('/inicio/historialRecetas')"
      >
        <FileText />
        <span>Recetas</span>
      </button>
      <!-- <button
        @click="$router.push('/inicio/crearReceta')"
        :class="getLinkClass('/inicio/crearReceta')"
      >
        <FilePlus />
        <span>Crear Receta</span>
      </button> -->

      <!-- <button
        @click="$router.push('/inicio/verificarReceta')"
        :class="getLinkClass('/inicio/verificarReceta')"
      >
        <FileCheck />
        <span>Verificar Receta</span>
      </button> -->
    </div>

    <button
      @click="cerrarSesion"
      class="flex items-center p-5 py-2 gap-2 transition-all duration-200 cursor-pointer text-left w-full text-red-400 hover:bg-red-600/10 rounded-xl"
    >
      <LogOut />
      <span>Cerrar Sesion</span>
    </button>
  </section>
</template>

<script lang="ts" setup>
import { FilePlus, FileText, LogOut } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
const route = useRoute();
const { cerrarSesion } = useAuth();
const getLinkClass = (path: string) => {
  const baseClass =
    'flex items-center p-5 py-2 gap-2 transition-all duration-200 cursor-pointer text-left w-full rounded-xl';
  const activeClass =
    'rounded-r-xl bg-gradient-to-l from-blue-400/40 to-transparent backdrop-blur-md shadow-md';
  const inactiveClass = 'hover:bg-blue-400/10';

  return route.path === path ? `${baseClass} ${activeClass}` : `${baseClass} ${inactiveClass}`;
};
</script>
