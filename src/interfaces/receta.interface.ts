import type { Paciente } from './paciente.interface';
import type { MedicoFronted } from './medico.interface';
import type { Medicamento } from './medicamentos.interface';
export enum EstadoReceta {
  VI = 'VI',
  S = 'S',
  VE = 'VE',
}

export interface RecetaPrincipales {
  folio: string;
  fecha_expedicion: string;
  padecimiento: string;
  nombre_paciente: string;
  temperatura: string;
  presion: string;
  oxigenacion: string;
  estado: EstadoReceta;
  qr: string;
}

export interface Receta {
  receta_principales: RecetaPrincipales;
  paciente: Paciente;
  medico: MedicoFronted;
  medicamentos: Medicamento[];
}

export interface GenerarRecetaBody {
  id_paciente: number | null;
  padecimiento: string;
  medicamentos: GenerarRecetaMedicamento[];
  temperatura: number;
  presion: number;
  oxigenacion: number;
  password_firma: string;
}

export interface GenerarRecetaMedicamento {
  id_producto: number | null;
  especificaciones: string;
  cantidad: number;
}

export interface GenerarRecetaResponse {
  message: string;
  folio: string;
  qr: string;
}

export interface ConsultarDespachoBody {
  id_receta: number;
  medicamentos: Array<{ id_medicamento: number }>;
}

export interface DespachoMedicamento {
  id_medicamento: number;
  id_producto: number;
  cantidad_despachada: number;
  stock_disponible: number;
}

export interface ConsultarDespachoResponse {
  message: string;
  resultados: DespachoMedicamento[];
}
