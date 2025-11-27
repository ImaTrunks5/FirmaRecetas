import type { RegistarUsuarioForm } from '@/interfaces/registro.interface';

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
