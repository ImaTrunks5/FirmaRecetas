import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '@/model/iniciarSesion/authService';
import type { LoginForm } from '@/model/iniciarSesion/authService';
const usuario = ref(authService.obtenerUsuario());
const token = ref(authService.obtenerToken());

export function useAuth() {
  const router = useRouter();

  const estaAutenticado = computed(() => authService.estaAutenticado());

  const esAdmin = computed(() => usuario.value?.rol === 'A');
  const esMedico = computed(() => usuario.value?.rol === 'M');
  const esFarmacia = computed(() => usuario.value?.rol === 'F');

  const login = async (loginForm: LoginForm) => {
    try {
      const authData = await authService.iniciarSesion(loginForm);

      // Actualizar el estado reactivo
      usuario.value = authData.usuario;
      token.value = authData.token;

      return authData;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  const logout = () => {
    authService.cerrarSesion();
    usuario.value = null;
    token.value = null;
    router.push({ name: 'login' });
  };

  return {
    usuario,
    token,
    estaAutenticado,
    esAdmin,
    esMedico,
    esFarmacia,
    login,
    logout,
  };
}
