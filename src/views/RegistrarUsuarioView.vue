<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col min-w-md min-h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Crea una Cuenta</h1>
      <RegistrarUsuarioInputs ref="registrarInputs" />
      <BotonBase @click="manejarRegisro">CrearCuenta</BotonBase>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import RegistrarUsuarioInputs from '@/components/registrarUsuario/RegistrarUsuarioInputs.vue';
import { registrarUsuario } from '@/model/registrarUsuario/registarUsuario';
import { useRouter } from 'vue-router';

const registrarInputs = ref<InstanceType<typeof RegistrarUsuarioInputs> | null>(null);
const router = useRouter();

const manejarRegisro = () => {
  if (!registrarInputs.value) return;

  registrarUsuario(registrarInputs.value.registroForm, registrarInputs.value.rolUsuario)
    .then(() => {
      router.push({ name: 'iniciarSesion' });
    })
    .catch((err) => console.error('Error:', err));
};
</script>
