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

enum RolUsuario {
  Medico = 'M',
  Farmacia = 'F',
  Admin = 'A',
  Paciente = '',
}

export const registrarUsuario = async (
  registrarUsuarioForm: RegistarUsuarioForm,
  tipoUsuario: RolUsuario,
) => {
  try {
    let url = '';
    let body: string | null = null;

    switch (tipoUsuario) {
      case RolUsuario.Farmacia:
        url = 'http://localhost:4000/registro/registrarFarmacia';
        body = JSON.stringify({
          email: registrarUsuarioForm.correo,
          password: registrarUsuarioForm.contrasena,
          razon_social: registrarUsuarioForm.razonSocial,
          rfc: registrarUsuarioForm.rfc,
          num_licencia: registrarUsuarioForm.numLicenciaSanitaria,
          nom_resp_licencia: registrarUsuarioForm.responsableSanitario,
          telefono: registrarUsuarioForm.telefono,
          password_firma: registrarUsuarioForm.contrasenaFirma,
        });
        break;
      case RolUsuario.Medico:
        url = 'http://localhost:4000/registro/registrarMedico';
        body = JSON.stringify({
          email: registrarUsuarioForm.correo,
          password: registrarUsuarioForm.contrasena,
          rfc: registrarUsuarioForm.rfc,
          telefono: registrarUsuarioForm.telefono,
          password_firma: registrarUsuarioForm.contrasenaFirma,
          nombre: registrarUsuarioForm.nombre,
          a_paterno: registrarUsuarioForm.apellidoP,
          a_materno: registrarUsuarioForm.apellidoM,
          cedula: registrarUsuarioForm.cedulaProfesional,
        });
        break;

      default:
        throw new Error('Usuario invalido');
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || err?.error || 'Error desconocido del servidor');
    }

    const data = await response.json();
    return data;
  } catch (error: unknown) {
    throw error instanceof Error ? error : new Error('Error desconocido');
  }
};
