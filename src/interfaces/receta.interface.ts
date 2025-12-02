import type { Paciente } from './paciente.interface';
import type { MedicoFronted } from './medico.interface';
import type { Medicamento } from './medicamentos.interface';
export enum EstadoReceta {
  VI = 'VI',
  S = 'S',
  VE = 'VE',
}

export interface RecetaPrincipales {
  id_receta?: number;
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
  cantidad_prescrita: number;
  cantidad_despachada: number;
  cantidad_pendiente: number;
  stock_disponible: number;
  cantidad_a_despachar: number;
  puede_despachar: boolean;
  estado: 'Surtido' | 'Disponible' | 'Parcial' | 'Agotado';
  cantidad_editable?: number; // Para que el usuario pueda ajustar la cantidad a despachar
}

export interface ConsultarDespachoResponse {
  message: string;
  resultados: DespachoMedicamento[];
}

export interface RegistrarDespachoBody {
  id_receta: number;
  medicamentos: Array<{
    id_medicamento: number;
    cantidad: number;
  }>;
  password_firma: string;
}

export interface RegistrarDespachoResponse {
  message: string;
  estado_receta: 'VI' | 'S';
  firma_farmacia: string;
  qr: string;
}
