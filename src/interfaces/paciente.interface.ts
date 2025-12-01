export interface Paciente {
  id_paciente: number;
  id_usuario: number | null;
  nombre_completo: string | null;
  fecha_nacimiento: string | null;
  CURP: string | null;
  email: string | null;
  peso: number | null;
  estatura: number | null;
  edad: number | null;
  alergias: string | null;
  signos_vitales: SignosVitales | null;
}

export interface SignosVitales {
  temperatura: number;
  presion: number;
  oxigenacion: number;
}

export interface RegistrarPacienteForm {
  nombre: string;
  ap_paterno: string;
  ap_materno: string;
  CURP: string;
  fecha_nacimiento: string;
  email: string;
  peso: string;
  estatura: string;
  alergias: string;
}

export interface RegistrarPacienteRequest {
  nombre: string;
  ap_paterno: string;
  ap_materno: string;
  CURP: string;
  fecha_nacimiento: string;
  email: string;
  peso: string;
  estatura: string;
  alergias: string;
}

export interface RegistrarPacienteResponse {
  message: string;
}

export interface VincularPacienteRequest {
  id_paciente: string;
}

export interface VincularPacienteResponse {
  message: string;
}

export interface TodosPacientesResponse {
  ok: boolean;
  message: string;
  data: Paciente[];
}
