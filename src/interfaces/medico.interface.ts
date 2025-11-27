import type { Usuario } from './usuario.interface';
export interface Medico {
  id_medico: number;
  id_usuario: number;
  nombre_completo: string;
  cedula_profesional: string;
  rfc: string;
  telefono: string;
  usuario: Usuario;
}
export interface ObtenerMedicoResponse {
  success: boolean;
  data: Medico;
}

export interface MedicoFronted {
  nombre: string;
  cedula: string;
  direccion: string;
  correo: string;
  telefono: string;
}
