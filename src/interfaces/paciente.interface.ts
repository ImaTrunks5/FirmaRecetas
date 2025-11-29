export interface Paciente {
  id_paciente: number | null;
  id_usuario: number | null;
  nombre_completo: string | null;
  fecha_nacimiento: string | null;
  CURP: string | null;
  email: string | null;
  peso: number | null;
  estatura: number | null;
  edad: number | null;
  alergias: string | null;
}
