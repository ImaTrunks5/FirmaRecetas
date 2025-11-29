<template>
  <div class="bg-[#F5F5F5] min-h-screen w-full max-h-screen bg-cover bg-center flex font-mono">
    <SideBar />
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import SideBar from '@/components/sideBar/SideBar.vue';
</script>
