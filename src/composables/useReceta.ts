import { formatearFecha } from '@/helpers/formatoFecha';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import type { Paciente } from '@/interfaces/paciente.interface';
import type { GenerarRecetaBody, Receta, RecetaPrincipales } from '@/interfaces/receta.interface';
import { recetaService } from '@/services/recetaService';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const recetas = ref<RecetaPrincipales[]>([]);

export const useReceta = () => {
  const router = useRouter();
  const receta = ref<Receta | null>(null);
  const bodyReceta = ref<GenerarRecetaBody | null>();
  const obtenerRecetas = async () => {
    try {
      recetas.value = await recetaService.obtenerRecetas();
      recetas.value.forEach((r) => {
        r.fecha_expedicion = formatearFecha(r.fecha_expedicion);
      });
      console.log({ ...recetas.value });
    } catch (error) {
      throw error;
    }
  };
  const obtenerReceta = async (folio: string) => {
    try {
      receta.value = await recetaService.obtenerReceta(folio);

      console.log(receta.value);
    } catch (error) {
      throw error;
    }
  };

  const verReceta = (folio: string) => {
    router.push({
      name: 'Crear Receta',
      query: { id: folio },
    });
  };
  const generarRecetaBody = (
    paciente: Paciente,
    medicamentos: Medicamento[],
    padecimiento: string,
    password_firma: string,
  ) => {
    bodyReceta.value = {
      id_paciente: paciente.id_paciente,
      padecimiento: padecimiento,
      medicamentos: medicamentos.map((m) => {
        return {
          id_producto: m.id_producto,
          especificaciones: m.especificaciones || '',
          cantidad: m.cantidad || 0,
        };
      }),
      temperatura: Number(paciente.signos_vitales?.temperatura),
      oxigenacion: Number(paciente.signos_vitales?.oxigenacion),
      presion: Number(paciente.signos_vitales?.presion),
      password_firma,
    };
  };

  const generarReceta = async (
    paciente: Paciente,
    medicamentos: Medicamento[],
    padecimiento: string,
    password_firma: string,
  ) => {
    try {
      generarRecetaBody(paciente, medicamentos, padecimiento, password_firma);
      if (bodyReceta.value) {
        const response = await recetaService.generarReceta(bodyReceta.value);
        console.log(response);
        return response;
      } else {
        throw new Error('Genera el body para la receta primero');
      }
    } catch (error) {
      throw error;
    }
  };

  return {
    recetas,
    receta,
    obtenerRecetas,
    verReceta,
    obtenerReceta,
    generarReceta,
    generarRecetaBody,
  };
};
