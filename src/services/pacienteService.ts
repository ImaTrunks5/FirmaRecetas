import type { Paciente } from '@/interfaces/paciente.interface';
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
      throw error instanceof Error ? error : new Error('Error desconocido en: medicoService');
    }
  },
};
