import type { Paciente, RegistrarPacienteForm } from '@/interfaces/paciente.interface';
import { pacienteService } from '@/services/pacienteService';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { calcularEdad } from '@/helpers/calcularEdad';

const pacientes = ref<Paciente[]>([]);
const todosPacientes = ref<Paciente[]>([]);
const pacientesFiltrados = ref<Paciente[]>([]);
const pacienteSeleccionado = ref<Paciente | null>(null);
const busqueda = ref('');
const cargando = ref(false);
const error = ref('');
const mensaje = ref('');
const mostrarModalCrear = ref(false);
const mostrarModalAgregar = ref(false);

const registroPacienteForm = reactive<RegistrarPacienteForm>({
  nombre: '',
  ap_paterno: '',
  ap_materno: '',
  CURP: '',
  fecha_nacimiento: '',
  email: '',
  peso: '',
  estatura: '',
  alergias: '',
});

export const usePaciente = () => {
  const router = useRouter();
  const paciente = ref<Paciente>();
  const edad = ref('');

  const obtenerPacientes = async () => {
    try {
      pacientes.value = await pacienteService.obtenerPacientes();
      return pacientes.value;
    } catch (error) {
      throw error;
    }
  };

  const obtenerPaciente = async (pacienteId: string) => {
    await obtenerPacientes();
    paciente.value = pacientes.value.find((p) => p.id_paciente?.toString() === pacienteId);
    if (paciente.value !== undefined) {
      edad.value = calcularEdad(paciente.value.fecha_nacimiento);
      // Inicializar signos_vitales si no existe
      if (!paciente.value.signos_vitales) {
        paciente.value.signos_vitales = {
          temperatura: 0,
          presion: 0,
          oxigenacion: 0,
        };
      }
    }
  };

  const crearReceta = (paciente: Paciente) => {
    router.push({
      name: 'Crear Receta',
      query: { id: paciente.id_paciente?.toString() },
    });
  };

  const validarFormularioPaciente = (): boolean => {
    // Validar campos obligatorios
    if (
      !registroPacienteForm.nombre ||
      !registroPacienteForm.ap_paterno ||
      !registroPacienteForm.ap_materno ||
      !registroPacienteForm.CURP ||
      !registroPacienteForm.fecha_nacimiento ||
      !registroPacienteForm.email ||
      !registroPacienteForm.peso ||
      !registroPacienteForm.estatura ||
      !registroPacienteForm.alergias
    ) {
      error.value = 'Todos los campos son obligatorios';
      return false;
    }

    // Validar CURP (18 caracteres)
    if (registroPacienteForm.CURP.length !== 18) {
      error.value = 'El CURP debe tener 18 caracteres';
      return false;
    }

    // Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registroPacienteForm.email)) {
      error.value = 'El formato del correo no es válido';
      return false;
    }

    // Validar peso y estatura (deben ser números positivos)
    const peso = parseFloat(registroPacienteForm.peso);
    const estatura = parseFloat(registroPacienteForm.estatura);

    if (isNaN(peso) || peso <= 0) {
      error.value = 'El peso debe ser un número positivo';
      return false;
    }

    if (isNaN(estatura) || estatura <= 0) {
      error.value = 'La estatura debe ser un número positivo';
      return false;
    }

    // Validar fecha de nacimiento (no puede ser futura)
    const fechaNacimiento = new Date(registroPacienteForm.fecha_nacimiento);
    const hoy = new Date();
    if (fechaNacimiento > hoy) {
      error.value = 'La fecha de nacimiento no puede ser futura';
      return false;
    }

    // Validar que el paciente sea mayor de edad o tenga al menos 1 año
    const edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
    if (edad > 120) {
      error.value = 'La fecha de nacimiento no es válida';
      return false;
    }

    return true;
  };

  const registrarPaciente = async () => {
    if (!validarFormularioPaciente()) {
      return;
    }

    cargando.value = true;
    error.value = '';
    mensaje.value = '';

    try {
      const response = await pacienteService.registrarPaciente(registroPacienteForm);
      mensaje.value = response.message;
      error.value = '';

      // Limpiar formulario
      limpiarFormularioPaciente();

      // Recargar lista de pacientes
      await obtenerPacientes();

      // Cerrar modal después de 1.5 segundos
      setTimeout(() => {
        mostrarModalCrear.value = false;
        mensaje.value = '';
      }, 1500);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al registrar paciente';
      mensaje.value = '';
    } finally {
      cargando.value = false;
    }
  };

  const limpiarFormularioPaciente = () => {
    registroPacienteForm.nombre = '';
    registroPacienteForm.ap_paterno = '';
    registroPacienteForm.ap_materno = '';
    registroPacienteForm.CURP = '';
    registroPacienteForm.fecha_nacimiento = '';
    registroPacienteForm.email = '';
    registroPacienteForm.peso = '';
    registroPacienteForm.estatura = '';
    registroPacienteForm.alergias = '';
    error.value = '';
    mensaje.value = '';
  };

  const abrirModalCrear = () => {
    limpiarFormularioPaciente();
    mostrarModalCrear.value = true;
  };

  const cerrarModalCrear = () => {
    limpiarFormularioPaciente();
    mostrarModalCrear.value = false;
  };

  const obtenerTodosPacientes = async () => {
    try {
      const todos = await pacienteService.obtenerTodosPacientes();
      // Filtrar los pacientes que ya están vinculados
      console.log(todos);
      const idsVinculados = pacientes.value.map((p) => p.id_paciente);
      todosPacientes.value = todos.filter((p) => !idsVinculados.includes(p.id_paciente));
      pacientesFiltrados.value = todosPacientes.value;
      return todosPacientes.value;
    } catch (error) {
      throw error;
    }
  };

  const filtrarPacientes = () => {
    if (!busqueda.value.trim()) {
      pacientesFiltrados.value = todosPacientes.value;
      return;
    }

    const busquedaLower = busqueda.value.toLowerCase().trim();
    pacientesFiltrados.value = todosPacientes.value.filter((paciente) => {
      const nombreCompleto = paciente.nombre_completo?.toLowerCase() || '';
      const curp = paciente.CURP?.toLowerCase() || '';
      return nombreCompleto.includes(busquedaLower) || curp.includes(busquedaLower);
    });
  };

  const seleccionarPaciente = (paciente: Paciente) => {
    // Solo permitir seleccionar uno
    if (pacienteSeleccionado.value?.id_paciente === paciente.id_paciente) {
      pacienteSeleccionado.value = null;
    } else {
      pacienteSeleccionado.value = paciente;
    }
  };

  const estaSeleccionado = (paciente: Paciente): boolean => {
    return pacienteSeleccionado.value?.id_paciente === paciente.id_paciente;
  };

  const vincularPaciente = async () => {
    if (!pacienteSeleccionado.value) {
      error.value = 'Debes seleccionar un paciente';
      return;
    }

    cargando.value = true;
    error.value = '';
    mensaje.value = '';

    try {
      const response = await pacienteService.vincularPaciente({
        id_paciente: pacienteSeleccionado.value.id_paciente.toString(),
      });
      mensaje.value = response.message;
      error.value = '';

      // Limpiar selección
      pacienteSeleccionado.value = null;
      busqueda.value = '';

      // Recargar lista de pacientes vinculados
      await obtenerPacientes();

      // Cerrar modal después de 1.5 segundos
      mostrarModalAgregar.value = false;
      mensaje.value = '';
      // setTimeout(() => {
      // }, 1500);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al vincular paciente';
      mensaje.value = '';
    } finally {
      cargando.value = false;
    }
  };

  const abrirModalAgregar = async () => {
    error.value = '';
    mensaje.value = '';
    busqueda.value = '';
    pacienteSeleccionado.value = null;
    mostrarModalAgregar.value = true;
    await obtenerTodosPacientes();
  };

  const cerrarModalAgregar = () => {
    busqueda.value = '';
    pacienteSeleccionado.value = null;
    error.value = '';
    mensaje.value = '';
    mostrarModalAgregar.value = false;
  };

  return {
    pacientes,
    todosPacientes,
    pacientesFiltrados,
    pacienteSeleccionado,
    busqueda,
    paciente,
    edad,
    registroPacienteForm,
    cargando,
    error,
    mensaje,
    mostrarModalCrear,
    mostrarModalAgregar,
    obtenerPacientes,
    obtenerTodosPacientes,
    obtenerPaciente,
    crearReceta,
    registrarPaciente,
    abrirModalCrear,
    cerrarModalCrear,
    limpiarFormularioPaciente,
    filtrarPacientes,
    seleccionarPaciente,
    estaSeleccionado,
    vincularPaciente,
    abrirModalAgregar,
    cerrarModalAgregar,
  };
};
