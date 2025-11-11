<template>
  <div class="flex flex-col gap-5">
    <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
      <AtSign :size="18" />
      <input type="text" placeholder="correo electrónico" class="grow py-1 focus:outline-0" />
    </div>

    <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
      <KeyRound :size="18" />
      <input type="text" placeholder="contraseña" class="grow py-1 focus:outline-0" />
      <Eye :size="18" v-if="" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { AtSign } from 'lucide-vue-next';
import { KeyRound } from 'lucide-vue-next';
import { Eye } from 'lucide-vue-next';
import { EyeOff } from 'lucide-vue-next';
</script>
