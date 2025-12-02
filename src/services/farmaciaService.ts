import type { InventarioItem } from '@/interfaces/farmacia.interface';
import { authService } from './authService';

const urlBase = 'http://localhost:4000/inventario';

export interface RegistrarInventarioBody {
  productos: Array<{
    id_producto: number;
    stock: number;
  }>;
}

export const farmaciaService = {
  async obtenerInventario(idFarmacia: number): Promise<Array<InventarioItem>> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(`${urlBase}/consultar/${idFarmacia}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener inventario de la farmacia');
      }

      const data = await response.json();
      return data.inventario;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: farmaciaService');
    }
  },

  async registrarInventario(body: RegistrarInventarioBody): Promise<{ message: string }> {
    try {
      const token = authService.obtenerToken();

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(`${urlBase}/registrar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error('Error al registrar inventario');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: farmaciaService');
    }
  },
};
