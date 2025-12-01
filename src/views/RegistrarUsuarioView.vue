<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col min-w-md min-h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Crea una Cuenta</h1>

      <RegistrarUsuarioInputs />

      <button
        @click="manejarRegistro"
        :disabled="cargando"
        class="bg-blue-1 rounded-2xl px-3 py-1 text-white shadow-md shadow-blue-1 hover:bg-blue-1/60 hover:shadow-blue-1/60 w-2/3 self-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ cargando ? 'Registrando...' : 'Crear Cuenta' }}
      </button>

      <p v-if="mensaje" class="text-sm text-center text-green-600">{{ mensaje }}</p>
      <p v-if="error" class="text-sm text-center text-red-600">{{ error }}</p>

      <section class="flex items-center gap-1 text-xs justify-center">
        <label>¿Ya tienes cuenta?</label>
        <RouterLink to="/" class="font-extrabold hover:underline"> Iniciar Sesión </RouterLink>
      </section>
    </section>
  </div>
</template>

<script setup lang="ts">
import RegistrarUsuarioInputs from '@/components/registrarUsuario/RegistrarUsuarioInputs.vue';
import { useRegistro } from '@/composables/useRegistro';

const { registrarUsuario, cargando, error, mensaje } = useRegistro();

const manejarRegistro = () => {
  registrarUsuario();
};
</script>
