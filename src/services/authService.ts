import { jwtDecode } from 'jwt-decode';
import type {
  LoginForm,
  TokenPayload,
  AuthData,
  Usuario,
  RecuperarSesionResponse,
  VerificarRestablecimientoResponse,
  ActualizarContrasenaResponse,
} from '@/interfaces/auth.interface';
export const authService = {
  async iniciarSesion(loginInput: LoginForm): Promise<AuthData> {
    try {
      const init: RequestInit = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginInput.correo,
          password: loginInput.contrasena,
        }),
      };

      const url: string = 'http://localhost:4000/autenticacion/iniciarSesion';

      const response: Response = await fetch(url, init);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error en la autenticación');
      }

      const data = await response.json();
      const decoded = jwtDecode<TokenPayload>(data.token);
      this.guardarSesion(data.token, decoded);

      return {
        token: data.token,
        usuario: {
          id: decoded.id,
          rol: decoded.rol,
          entidad: decoded.entidad,
        },
      };
    } catch (error) {
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: authService');
    }
  },

  guardarSesion(token: string, payload: TokenPayload): void {
    localStorage.setItem('token', token);
    localStorage.setItem('usuarioId', payload.id.toString());
    localStorage.setItem('usuarioRol', payload.rol);
    localStorage.setItem('entidadId', payload.entidad.toString());
  },

  cerrarSesion(): void {
    localStorage.clear();
  },

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  },

  obtenerUsuario(): Usuario | null {
    const usuarioId = localStorage.getItem('usuarioId');
    const usuarioRol = localStorage.getItem('usuarioRol');
    const entidadId = localStorage.getItem('entidadId');

    if (!usuarioId || !usuarioRol || !entidadId) return null;

    return {
      id: parseInt(usuarioId),
      rol: usuarioRol,
      entidad: parseInt(entidadId),
    };
  },
  estaAutenticado(): boolean {
    const token = this.obtenerToken();
    if (!token) return false;
    try {
      const decoded = jwtDecode<TokenPayload>(token);
      const expirado = decoded.exp * 1000 > Date.now();
      if (!expirado) this.cerrarSesion();
      // console.log({ ahora: Date.now(), exp: decoded.exp });

      return expirado;
    } catch {
      return false;
    }
  },

  async recuperarSesion(email: string): Promise<RecuperarSesionResponse> {
    try {
      const init: RequestInit = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      };

      const url: string = 'http://localhost:4000/autenticacion/recuperarCuenta';
      const response: Response = await fetch(url, init);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error al procesar la solicitud');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: recuperarSesion');
    }
  },

  async verificarRestablecimiento(token: string): Promise<VerificarRestablecimientoResponse> {
    try {
      const init: RequestInit = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      };

      const url: string = 'http://localhost:4000/autenticacion/verificarRestablecimiento';
      const response: Response = await fetch(url, init);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Token inválido o expirado');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error
        ? error
        : new Error('Error desconocido en: verificarRestablecimiento');
    }
  },

  async actualizarContrasena(
    token: string,
    password: string,
  ): Promise<ActualizarContrasenaResponse> {
    try {
      const init: RequestInit = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      };

      const url: string = 'http://localhost:4000/autenticacion/actualizarPassword';
      const response: Response = await fetch(url, init);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error al actualizar la contraseña');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error
        ? error
        : new Error('Error desconocido en: actualizarContrasena');
    }
  },
};
