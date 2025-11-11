<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Inicio de Sesión</h1>
      <LoginInput ref="loginInput" />
      <LoginButton @click="handleLogin">Iniciar Sesión</LoginButton>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LoginButton from '@/components/BotonGeneral.vue';
import LoginInput from '@/components/iniciarSesion/IniciarSesionInputs.vue';

import { iniciarSesion } from '@/model/iniciarSesion/iniciarSesion';
import type { LoginForm } from '@/model/iniciarSesion/iniciarSesion';

const loginInput = ref<LoginForm | null>(null);

const handleLogin = () => {
  if (!loginInput.value) return;
  iniciarSesion(loginInput.value);
};
</script>
