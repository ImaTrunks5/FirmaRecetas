<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm h-96 px-10 py-10 gap-5 justify-center"
    >
      <h1 class="text-center font-mono text-2xl">Inicio de Sesión</h1>

      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {{ error }}
      </div>

      <IniciarSesionInputs ref="loginInput" />

      <BotonBase @click="handleLogin" :disabled="cargando">
        {{ cargando ? 'Iniciando...' : 'Iniciar Sesión' }}
      </BotonBase>

      <section class="flex items-center gap-1 text-xs justify-center">
        <label for="registrar">No tienes una cuenta?</label>
        <RouterLink to="registro" class="font-extrabold hover:underline" id="registrar">
          Crear Cuenta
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
import type { LoginForm } from '@/model/iniciarSesion/authService';

const loginInput = ref<LoginForm | null>(null);
const router = useRouter();
const { login } = useAuth();

const cargando = ref(false);
const error = ref('');

const handleLogin = async () => {
  if (!loginInput.value) return;

  cargando.value = true;
  error.value = '';

  try {
    const authData = await login(loginInput.value);

    console.log('Login exitoso:', authData);
    console.log('Usuario ID:', authData.usuario.id);
    console.log('Rol:', authData.usuario.rol);
    console.log('Entidad:', authData.usuario.entidad);

    // Redirigir según el rol
    switch (authData.usuario.rol) {
      case 'A':
        router.push({ name: 'adminDashboard' });
        break;
      case 'M':
        router.push({ name: 'interfazPrincipal' });
        break;
      case 'F':
        router.push({ name: 'farmaciaDashboard' });
        break;
      default:
        router.push({ name: 'home' });
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error al iniciar sesión';
    console.error('Error:', err);
  } finally {
    cargando.value = false;
  }
};
</script>
