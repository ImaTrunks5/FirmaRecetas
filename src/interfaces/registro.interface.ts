export enum RolUsuario {
  Medico = 'M',
  Farmacia = 'F',
  Admin = 'A',
  Paciente = 'P',
}

export interface RegistarUsuarioForm {
  correo: string;
  contrasena: string;
  razonSocial: string;
  rfc: string;
  numLicenciaSanitaria: string;
  responsableSanitario: string;
  telefono: string;
  contrasenaFirma: string;

  nombre: string;
  apellidoP: string;
  apellidoM: string;
  cedulaProfesional: string;
  curp: string;
}

export interface farmaciaForm {
  email: string;
  password: string;
  razon_social: string;
  rfc: string;
  num_licencia: string;
  nom_resp_licencia: string;
  telefono: string;
  password_firma: string;
}

export interface medicoForm {
  email: string;
  password: string;
  nombre: string;
  a_paterno: string;
  a_materno: string;
  cedula: string;
  rfc: string;
  telefono: string;
  password_firma: string;
}

export interface pacienteForm {
  email: string;
  password: string;
  CURP: string;
}

export interface RegistroResponse {
  message: string;
}
