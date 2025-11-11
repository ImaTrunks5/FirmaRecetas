<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Inicio de Sesión</h1>
      <LoginInput />
      <LoginButton />
    </section>
  </div>
</template>

<script setup lang="ts">
import LoginButton from '@/components/login/LoginButton.vue';
import LoginInput from '@/components/login/LoginInput.vue';
</script>
