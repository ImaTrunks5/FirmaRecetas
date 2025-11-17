<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Inicio de Sesión</h1>
      <IniciarSesionInputs ref="loginInput" />
      <BotonBase @click="handleLogin">Iniciar Sesion</BotonBase>
      <!-- <BotonBase @click="irVistaRegistro">Registrarse</BotonBase> -->
      <section class="flex items-center gap-1 text-xs justify-center">
        <label for="registrar">No tienes una cuenta?</label>
        <RouterLink to="registro" class="font-extrabold hover:underline" id="registrar"
          >Crear Cuenta</RouterLink
        >
      </section>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import IniciarSesionInputs from '@/components/iniciarSesion/IniciarSesionInputs.vue';

import { iniciarSesion } from '@/model/iniciarSesion/iniciarSesion';
import type { LoginForm } from '@/model/iniciarSesion/iniciarSesion';

const loginInput = ref<LoginForm | null>(null);
const router = useRouter();

const handleLogin = () => {
  if (!loginInput.value) return;

  iniciarSesion(loginInput.value)
    .then((res) => {
      router.push({ name: 'interfazPrincipal' });

      console.log('Respuesta de la promesa:', res);
    })
    .catch((error) => {
      console.error('Error:', error);
    });
};

// const irVistaRegistro = () => {
//   router.push({ name: 'registro' });
// };
</script>
