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
}

export interface Receta {
  receta_principales: RecetaPrincipales;
  paciente: Paciente;
  medico: MedicoFronted;
  medicamentos: Medicamento[];
}
