import type { RegistarUsuarioForm, RegistroResponse } from '@/interfaces/registro.interface';
import { RolUsuario } from '@/interfaces/registro.interface';

export const registroService = {
  async registrarUsuario(
    registrarUsuarioForm: RegistarUsuarioForm,
    tipoUsuario: RolUsuario,
  ): Promise<RegistroResponse> {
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
        case RolUsuario.Paciente:
          url = 'http://localhost:4000/registro/registrarPaciente';
          body = JSON.stringify({
            email: registrarUsuarioForm.correo,
            password: registrarUsuarioForm.contrasena,
            CURP: registrarUsuarioForm.curp,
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
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: registroService');
    }
  },
};
