import { jwtDecode } from 'jwt-decode';
import type { LoginForm, TokenPayload, AuthData } from '@/interfaces/auth.interface';

export const authService = {
  async iniciarSesion(loginInput: LoginForm) {
    const response = await fetch('http://localhost:4000/autenticacion/iniciarSesion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
  },
};

// // Servicio de autenticación
// export const authService = {
//   // Iniciar sesión
//   async iniciarSesion(loginInput: LoginForm): Promise<AuthData> {
//     try {
//       const response = await fetch('http://localhost:4000/autenticacion/iniciarSesion', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           email: loginInput.correo,
//           password: loginInput.contrasena,
//         }),
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.mensaje || 'Error en la autenticación');
//       }

//       const data = await response.json();

//       // Decodificar el token para obtener la información del usuario
//       const decoded = jwtDecode<TokenPayload>(data.token);

//       // Guardar todo en localStorage
//       this.guardarSesion(data.token, decoded);

//       // Retornar los datos estructurados
//       return {
//         token: data.token,
//         usuario: {
//           id: decoded.id,
//           rol: decoded.rol,
//           entidad: decoded.entidad,
//         },
//       };
//     } catch (error) {
//       throw error instanceof Error ? error : new Error('Error desconocido');
//     }
//   },

//   // Guardar sesión en localStorage
//   guardarSesion(token: string, payload: TokenPayload): void {
//     localStorage.setItem('token', token);
//     localStorage.setItem('userId', payload.id.toString());
//     localStorage.setItem('userRole', payload.rol);
//     if (payload.entidad) {
//       localStorage.setItem('entityId', payload.entidad.toString());
//     }
//   },

//   // Obtener token
//   obtenerToken(): string | null {
//     return localStorage.getItem('token');
//   },

//   // Obtener información del usuario
//   obtenerUsuario(): { id: number; rol: string; entidad?: number } | null {
//     const userId = localStorage.getItem('userId');
//     const userRole = localStorage.getItem('userRole');
//     const entityId = localStorage.getItem('entityId');

//     if (!userId || !userRole) return null;

//     return {
//       id: parseInt(userId),
//       rol: userRole,
//       entidad: entityId ? parseInt(entityId) : undefined,
//     };
//   },

//   // Verificar si está autenticado
//   estaAutenticado(): boolean {
//     const token = this.obtenerToken();
//     if (!token) return false;

//     try {
//       const decoded = jwtDecode<TokenPayload>(token);
//       // Verificar si el token no ha expirado
//       return decoded.exp * 1000 > Date.now();
//     } catch {
//       return false;
//     }
//   },

//   // Cerrar sesión
//   cerrarSesion(): void {
//     localStorage.removeItem('token');
//     localStorage.removeItem('userId');
//     localStorage.removeItem('userRole');
//     localStorage.removeItem('entityId');
//   },
// };
