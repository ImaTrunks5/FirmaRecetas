export interface LoginForm {
  correo: string;
  contrasena: string;
}

export interface TokenPayload {
  usuario: Usuario;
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
