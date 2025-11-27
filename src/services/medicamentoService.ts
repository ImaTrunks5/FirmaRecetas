import type { Medicamento } from '@/interfaces/medicamentos.interface';
import { authService } from './authService';

const urlBase = 'http://localhost:4000/catalogo/consultar';

export const medicamentoService = {
  async obtenerMedicamentos(): Promise<Array<Medicamento>> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(urlBase, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener datos de medicamentos');
      }

      const data = await response.json();
      return data.catalogo;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: medicamentoService');
    }
  },
};
