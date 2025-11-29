import type { RecetaPrincipales, Receta } from '@/interfaces/receta.interface';
import { authService } from './authService';

const urlBase = 'http://localhost:4000/recetas';

export const recetaService = {
  async obtenerRecetas(): Promise<RecetaPrincipales[]> {
    try {
      const token = authService.obtenerToken();
      const urlComplemento = '/consultar';
      if (!token) {
        throw new Error('No se encontró el id_usuario');
      }

      const response = await fetch(`${urlBase}${urlComplemento}`, {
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

      return data.recetas;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: medicoService');
    }
  },
  async obtenerReceta(folio: string): Promise<Receta> {
    try {
      const token = authService.obtenerToken();
      const urlComplemento = `/consultar/receta/${folio}`;

      if (!token) {
        throw new Error('No se encontró el id_usuario');
      }

      const response = await fetch(`${urlBase}${urlComplemento}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener datos del paciente');
      }

      const data = await response.json();

      return data.receta;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: medicoService');
    }
  },
};
