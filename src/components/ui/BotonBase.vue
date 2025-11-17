<template>
  <button
    @click="emitClick"
    class="bg-blue-1 rounded-2xl px-3 py-1 text-white shadow-md shadow-blue-1 hover:bg-blue-1/60 hover:shadow-blue-1/60 w-2/3 self-center"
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
