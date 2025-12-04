import type {
  RecetaPrincipales,
  Receta,
  GenerarRecetaResponse,
  GenerarRecetaBody,
  ConsultarDespachoBody,
  ConsultarDespachoResponse,
  RegistrarDespachoBody,
  RegistrarDespachoResponse,
} from '@/interfaces/receta.interface';
import { authService } from './authService';

const urlBase = 'http://localhost:4000/recetas';
const urlDespacho = 'http://localhost:4000/despacho';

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

  async generarReceta(body: GenerarRecetaBody): Promise<GenerarRecetaResponse> {
    try {
      const token = authService.obtenerToken();
      const urlComplemento = `/generar`;

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(`${urlBase}${urlComplemento}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error('Error al generar receta');
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: recetaService');
    }
  },

  async consultarDespacho(body: ConsultarDespachoBody): Promise<ConsultarDespachoResponse> {
    try {
      const token = authService.obtenerToken();
      const urlComplemento = '/consultar';

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(`${urlDespacho}${urlComplemento}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        let errorData: any = null;

        try {
          // Intentamos leer el JSON que manda el backend: { message: '...', ... }
          errorData = await response.json();
        } catch {
          // Si no es JSON, lo dejamos como null
        }

        const err: any = new Error(errorData?.message || 'Error al consultar despacho');

        // Opcional: guardamos más info útil en el error
        err.status = response.status;
        err.data = errorData;

        throw err;
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: recetaService');
    }
  },

  async registrarDespacho(body: RegistrarDespachoBody): Promise<RegistrarDespachoResponse> {
    try {
      const token = authService.obtenerToken();
      const urlComplemento = '/registrar';

      if (!token) {
        throw new Error('No se encontró el token');
      }

      const response = await fetch(`${urlDespacho}${urlComplemento}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrar despacho');
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Error desconocido en: recetaService');
    }
  },
};
