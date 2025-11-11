<template>
  <div class="flex flex-col gap-5">
    <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
      <AtSign :size="18" />
      <input
        v-model="correo"
        type="email"
        placeholder="correo electrónico"
        class="grow py-1 focus:outline-0 font-mono"
      />
    </div>

    <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
      <KeyRound :size="18" />
      <input
        v-model="contrasena"
        :type="mostrarContrasena ? 'text' : 'password'"
        placeholder="contraseña"
        class="grow py-1 focus:outline-0 font-mono"
      />
      <button @click="alternarContrasena">
        <Eye v-if="mostrarContrasena" :size="18" />
        <EyeOff v-else :size="18" />
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { AtSign } from 'lucide-vue-next';
import { KeyRound } from 'lucide-vue-next';
import { Eye } from 'lucide-vue-next';
import { EyeOff } from 'lucide-vue-next';
import { ref } from 'vue';

const correo = ref('');
const contrasena = ref('');
const mostrarContrasena = ref(false);

const alternarContrasena = () => {
  mostrarContrasena.value = !mostrarContrasena.value;
};

defineExpose({ correo, contrasena });
</script>
