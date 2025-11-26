import { jwtDecode } from 'jwt-decode';
import type { LoginForm, TokenPayload, AuthData, Usuario } from '@/interfaces/auth.interface';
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
        usuario: decoded.usuario,
      };
    } catch (error) {
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: authService');
    }
  },

  guardarSesion(token: string, payload: TokenPayload): void {
    localStorage.setItem('token', token);
    localStorage.setItem('usuarioId', payload.usuario.id.toString());
    localStorage.setItem('usuarioRol', payload.usuario.rol);
    localStorage.setItem('entidadId', payload.usuario.entidad.toString());
  },

  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('usuarioRol');
    localStorage.removeItem('entidadId');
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
      console.log({ ahora: Date.now(), exp: decoded.exp });

      return expirado;
    } catch {
      return false;
    }
  },
};
