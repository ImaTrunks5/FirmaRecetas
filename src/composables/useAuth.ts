import type { LoginForm, Usuario } from '@/interfaces/auth.interface';
import { useRouter } from 'vue-router';
import { authService } from '@/services/authService';
import { ref } from 'vue';

const usuario = ref<Usuario | null>(authService.obtenerUsuario());
const token = ref<string | null>(authService.obtenerToken());

export const useAuth = () => {
  const router = useRouter();

  const iniciarSesion = async (loginForm: LoginForm) => {
    try {
      const authData = await authService.iniciarSesion(loginForm);

      usuario.value = authData.usuario;
      token.value = authData.token;

      return authData;
    } catch (error) {
      console.error('Error en iniciarSesion useAuth:', error);
      throw Error;
    }
  };

  const cerrarSesion = () => {
    authService.cerrarSesion();
    usuario.value = null;
    token.value = null;
    router.push({ name: 'iniciarSesion' });
  };

  return {
    usuario,
    token,
    iniciarSesion,
    cerrarSesion,
  };
};
