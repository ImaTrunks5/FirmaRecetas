import type {
  Paciente,
  RegistrarPacienteRequest,
  RegistrarPacienteResponse,
  VincularPacienteRequest,
  VincularPacienteResponse,
} from '@/interfaces/paciente.interface';
import { authService } from './authService';

const urlBase = 'http://localhost:4000/paciente/consultar';

export const pacienteService = {
  async obtenerPacientes(): Promise<Paciente[]> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el id_usuario');
      }

      const response = await fetch(urlBase, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener datos del paciente');
      }

      const data = await response.json();
      return data.pacientes;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: pacienteService');
    }
  },

  async obtenerTodosPacientes(): Promise<Paciente[]> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token de autenticación');
      }

      const response = await fetch('http://localhost:4000/paciente/obtener', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener todos los pacientes');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error
        ? error
        : new Error('Error desconocido en: obtenerTodosPacientes');
    }
  },

  async registrarPaciente(
    pacienteData: RegistrarPacienteRequest,
  ): Promise<RegistrarPacienteResponse> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token de autenticación');
      }

      const response = await fetch('http://localhost:4000/medico/registrarPaciente', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pacienteData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.mensaje || errorData?.error || 'Error al registrar paciente');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: registrarPaciente');
    }
  },

  async vincularPaciente(vincularData: VincularPacienteRequest): Promise<VincularPacienteResponse> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token de autenticación');
      }

      const response = await fetch('http://localhost:4000/medico/vincular', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(vincularData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.mensaje || errorData?.error || 'Error al vincular paciente');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      throw error instanceof Error ? error : new Error('Error desconocido en: vincularPaciente');
    }
  },
};
