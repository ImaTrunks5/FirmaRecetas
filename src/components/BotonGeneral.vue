<template>
  <button
    @click="emitClick"
    class="bg-blue-1 rounded-2xl px-3 py-1 font-mono text-white shadow-md shadow-blue-1 hover:bg-blue-1/60 hover:shadow-blue-1/60"
  >
    <slot />
  </button>
</template>

<script lang="ts" setup>
import { defineEmits } from 'vue';
const emit = defineEmits<{ (e: 'click'): void }>();

const emitClick = () => {
  emit('click');
};
</script>
