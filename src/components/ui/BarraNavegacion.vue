<template>
  <nav class="flex items-center text-[12px] text-black/50">
    <Home :size="20" />
    <ChevronRight :size="20" />
    <p class="bg-black/5 h-5 py-0.5 px-1.5 rounded-md">{{ $route.name }}</p>
  </nav>
</template>

<script lang="ts" setup>
import { ChevronRight, Home } from 'lucide-vue-next';
</script>
