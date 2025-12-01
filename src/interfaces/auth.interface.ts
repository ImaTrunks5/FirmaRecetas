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

export interface RecuperarSesionRequest {
  email: string;
}

export interface RecuperarSesionResponse {
  message: string;
}

export interface VerificarRestablecimientoResponse {
  valido: boolean;
  message: string;
}

export interface ActualizarContrasenaRequest {
  password: string;
}

export interface ActualizarContrasenaResponse {
  message: string;
}
