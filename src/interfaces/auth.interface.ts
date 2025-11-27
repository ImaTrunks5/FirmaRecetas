export interface LoginForm {
  correo: string;
  contrasena: string;
}

export interface TokenPayload {
  id: number;
  rol: string;
  entidad: number;
  exp: number;
  iat: number;
}

export interface AuthData {
  token: string;
  usuario: Usuario;
}

export interface Usuario {
  id: number;
  rol: string;
  entidad: number;
}
