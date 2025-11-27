import { authService } from './authService';
import type { ObtenerMedicoResponse } from '@/interfaces/medico.interface';

const urlBase = 'http://localhost:4000/medico/usuario';

export const medicoService = {
  async obtenerDatosMedico(): Promise<ObtenerMedicoResponse> {
    try {
      const idUsuario = authService.obtenerUsuario()?.id;

      if (!idUsuario) {
        throw new Error('No se encontró el id_usuario');
      }

      const response = await fetch(`${urlBase}/${idUsuario}`);

      if (!response.ok) {
        throw new Error('Error al obtener datos del medico');
      }

      const data: ObtenerMedicoResponse = await response.json();
      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: medicoService');
    }
  },
};
