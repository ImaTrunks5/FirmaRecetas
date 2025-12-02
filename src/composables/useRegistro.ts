import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { registroService } from '@/services/registroService';
import type { RegistarUsuarioForm } from '@/interfaces/registro.interface';
import { RolUsuario } from '@/interfaces/registro.interface';

// Estado compartido (singleton)
const cargando = ref(false);
const error = ref('');
const mensaje = ref('');
const rolUsuario = ref<RolUsuario>(RolUsuario.Paciente);

const registroForm = reactive<RegistarUsuarioForm>({
  correo: '',
  contrasena: '',
  razonSocial: '',
  telefono: '',
  rfc: '',
  numLicenciaSanitaria: '',
  responsableSanitario: '',
  nombre: '',
  apellidoP: '',
  apellidoM: '',
  cedulaProfesional: '',
  contrasenaFirma: '',
  curp: '',
});

export const useRegistro = () => {
  const router = useRouter();

  const validarFormulario = (): boolean => {
    // Validar que se haya seleccionado un rol
    if (!rolUsuario.value) {
      error.value = 'Selecciona un tipo de perfil';
      return false;
    }

    // Validaciones comunes
    if (!registroForm.correo || !registroForm.contrasena) {
      error.value = 'El correo y la contraseña son obligatorios';
      return false;
    }

    // Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registroForm.correo)) {
      error.value = 'El formato del correo no es válido';
      return false;
    }

    // Validar longitud de contraseña
    if (registroForm.contrasena.length < 8) {
      error.value = 'La contraseña debe tener al menos 8 caracteres';
      return false;
    }

    // Validaciones específicas por rol
    switch (rolUsuario.value) {
      case RolUsuario.Medico:
        if (
          !registroForm.nombre ||
          !registroForm.apellidoP ||
          !registroForm.apellidoM ||
          !registroForm.cedulaProfesional ||
          !registroForm.rfc ||
          !registroForm.telefono ||
          !registroForm.contrasenaFirma
        ) {
          error.value = 'Todos los campos son obligatorios para registro de médico';
          return false;
        }
        if (registroForm.cedulaProfesional.length !== 10) {
          error.value = 'La cédula profesional debe tener 10 caracteres';
          return false;
        }
        if (registroForm.rfc.length !== 13) {
          error.value = 'El RFC debe tener 13 caracteres';
          return false;
        }
        if (registroForm.contrasenaFirma.length < 8) {
          error.value = 'La contraseña de firma debe tener al menos 8 caracteres';
          return false;
        }
        break;

      case RolUsuario.Farmacia:
        if (
          !registroForm.razonSocial ||
          !registroForm.rfc ||
          !registroForm.numLicenciaSanitaria ||
          !registroForm.responsableSanitario ||
          !registroForm.telefono ||
          !registroForm.contrasenaFirma
        ) {
          error.value = 'Todos los campos son obligatorios para registro de farmacia';
          return false;
        }
        if (registroForm.rfc.length !== 12) {
          error.value = 'El RFC debe tener 12 caracteres';
          return false;
        }
        if (registroForm.contrasenaFirma.length < 8) {
          error.value = 'La contraseña de firma debe tener al menos 8 caracteres';
          return false;
        }
        break;

      case RolUsuario.Paciente:
        if (!registroForm.curp) {
          error.value = 'El CURP es obligatorio para registro de paciente';
          return false;
        }
        if (registroForm.curp.length !== 18) {
          error.value = 'El CURP debe tener 18 caracteres';
          return false;
        }
        break;

      default:
        error.value = 'Selecciona un tipo de perfil válido';
        return false;
    }

    return true;
  };

  const registrarUsuario = async () => {
    if (!validarFormulario()) {
      return;
    }

    cargando.value = true;
    error.value = '';
    mensaje.value = '';

    try {
      const response = await registroService.registrarUsuario(registroForm, rolUsuario.value);
      mensaje.value = response.message;
      error.value = '';

      // Redirigir al login después de 2 segundos
      setTimeout(() => {
        router.push({ name: 'iniciarSesion' });
      }, 2000);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al registrar usuario';
      mensaje.value = '';
    } finally {
      cargando.value = false;
    }
  };

  const limpiarFormulario = () => {
    registroForm.correo = '';
    registroForm.contrasena = '';
    registroForm.razonSocial = '';
    registroForm.telefono = '';
    registroForm.rfc = '';
    registroForm.numLicenciaSanitaria = '';
    registroForm.responsableSanitario = '';
    registroForm.nombre = '';
    registroForm.apellidoP = '';
    registroForm.apellidoM = '';
    registroForm.cedulaProfesional = '';
    registroForm.contrasenaFirma = '';
    registroForm.curp = '';
    error.value = '';
    mensaje.value = '';
  };

  return {
    registroForm,
    rolUsuario,
    cargando,
    error,
    mensaje,
    registrarUsuario,
    limpiarFormulario,
  };
};
