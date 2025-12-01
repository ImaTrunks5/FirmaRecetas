<template>
  <div
    class="bg-[url('/src/assets/images/LoginFondo.jpg')] min-h-screen bg-cover bg-center flex items-center justify-center font-mono"
  >
    <section
      class="bg-[#D4D4D4]/50 backdrop-blur-md rounded-4xl flex flex-col w-sm px-10 py-10 gap-5 justify-center"
    >
      <!-- Paso 1: Solicitar correo -->
      <div v-if="paso === 1">
        <h1 class="text-center font-mono text-2xl mb-5">Recuperar Contraseña</h1>
        <p class="text-sm text-center mb-4">Ingresa tu correo electrónico.</p>

        <div class="flex flex-col gap-4">
          <input
            v-model="email"
            type="email"
            placeholder="Correo electrónico"
            class="bg-white/70 px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-inputs"
            :disabled="cargando"
          />

          <BotonBase @click="solicitarRestablecimiento" :disabled="cargando || !email">
            {{ cargando ? 'Enviando...' : 'Recuperar' }}
          </BotonBase>

          <p v-if="mensaje" class="text-sm text-center text-green-600">{{ mensaje }}</p>
          <p v-if="error" class="text-sm text-center text-red-600">{{ error }}</p>
        </div>
      </div>

      <!-- Paso 2: Nueva contraseña -->
      <div v-if="paso === 2">
        <h1 class="text-center font-mono text-2xl mb-5">Nueva Contraseña</h1>
        <p class="text-sm text-center mb-4">Ingresa tu nueva contraseña</p>

        <div class="flex flex-col gap-4">
          <input
            v-model="nuevaPassword"
            type="password"
            placeholder="Nueva contraseña"
            class="px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-inputs bg-white/70"
            :disabled="cargando"
          />

          <input
            v-model="confirmarPassword"
            type="password"
            placeholder="Confirmar contraseña"
            class="px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-inputs bg-white/70"
            :disabled="cargando"
          />

          <BotonBase
            @click="actualizarPassword"
            :disabled="cargando || !nuevaPassword || !confirmarPassword"
          >
            {{ cargando ? 'Actualizando...' : 'Actualizar ' }}
          </BotonBase>

          <p v-if="mensaje" class="text-sm text-center text-green-600">{{ mensaje }}</p>
          <p v-if="error" class="text-sm text-center text-red-600">{{ error }}</p>
        </div>
      </div>

      <section class="flex items-center gap-1 text-xs justify-center" v-if="!route.params.token">
        <label>¿Ya tienes cuenta?</label>
        <RouterLink to="/" class="font-extrabold hover:underline"> Iniciar Sesión </RouterLink>
      </section>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import BotonBase from '@/components/ui/BotonBase.vue';

const route = useRoute();
const router = useRouter();
const { recuperarSesion, verificarRestablecimiento, actualizarContrasena } = useAuth();

const paso = ref(1);
const email = ref('');
const nuevaPassword = ref('');
const confirmarPassword = ref('');
const cargando = ref(false);
const mensaje = ref('');
const error = ref('');
const token = ref('');

onMounted(async () => {
  // Verificar si hay un token en los parámetros de la ruta
  const tokenParam = route.params.token as string;

  if (tokenParam) {
    token.value = tokenParam;
    cargando.value = true;
    error.value = '';
    mensaje.value = '';

    try {
      const response = await verificarRestablecimiento(tokenParam);
      if (response.valido) {
        paso.value = 2;
        mensaje.value = '';
      } else {
        error.value = response.message || 'Token inválido o expirado';
        paso.value = 1;
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Token inválido o expirado';
      paso.value = 1;
    } finally {
      cargando.value = false;
    }
  }
});

const solicitarRestablecimiento = async () => {
  if (!email.value) {
    error.value = 'Por favor ingresa tu correo electrónico';
    return;
  }

  cargando.value = true;
  error.value = '';
  mensaje.value = '';

  try {
    const response = await recuperarSesion(email.value);
    mensaje.value = response.message;
    error.value = '';
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error al procesar la solicitud';
    mensaje.value = '';
  } finally {
    cargando.value = false;
  }
};

const actualizarPassword = async () => {
  if (!nuevaPassword.value || !confirmarPassword.value) {
    error.value = 'Por favor completa todos los campos';
    return;
  }

  if (nuevaPassword.value !== confirmarPassword.value) {
    error.value = 'Las contraseñas no coinciden';
    return;
  }

  if (nuevaPassword.value.length < 8) {
    error.value = 'La contraseña debe tener al menos 8 caracteres';
    return;
  }

  cargando.value = true;
  error.value = '';
  mensaje.value = '';

  try {
    const response = await actualizarContrasena(token.value, nuevaPassword.value);
    mensaje.value = response.message;
    error.value = '';

    // Redirigir al login después de 2 segundos
    setTimeout(() => {
      router.push({ name: 'iniciarSesion' });
    }, 2000);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error al actualizar la contraseña';
    mensaje.value = '';
  } finally {
    cargando.value = false;
  }
};
</script>
