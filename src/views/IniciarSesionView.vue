<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm h-96 gap-5 justify-center items-center"
    >
      <h1 class="text-center font-mono text-2xl">Inicio de Sesión</h1>

      <IniciarSesionInputs ref="loginInput" />

      <BotonBase @click="handleLogin" :disabled="cargando">
        {{ cargando ? 'Iniciando...' : 'Iniciar Sesión' }}
      </BotonBase>

      <section class="flex items-center gap-1 text-xs justify-center">
        <label for="registrar">¿No tienes una cuenta?</label>
        <RouterLink to="registro" class="font-extrabold hover:underline" id="registrar">
          Crear Cuenta
        </RouterLink>
      </section>

      <section class="flex items-center gap-1 text-xs justify-center">
        <label for="recuperar flex-1">¿Olvidaste tu contraseña?</label>
        <RouterLink
          to="recuperar-contrasena"
          class="font-extrabold hover:underline flex-1"
          id="recuperar"
        >
          Recuperar Contraseña
        </RouterLink>
      </section>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import IniciarSesionInputs from '@/components/iniciarSesion/IniciarSesionInputs.vue';
import { useAuth } from '@/composables/useAuth';
import type { LoginForm } from '@/interfaces/auth.interface';

const loginInput = ref<LoginForm | null>(null);
const router = useRouter();
const cargando = ref(false);
const error = ref('');
const { iniciarSesion } = useAuth();

const handleLogin = async () => {
  if (!loginInput.value) return;
  cargando.value = true;
  error.value = '';

  try {
    await iniciarSesion(loginInput.value);
    router.push({ name: 'interfazPrincipal' });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error al iniciar sesión';
    console.error('Error:', err);
  } finally {
    cargando.value = false;
  }
};
</script>
