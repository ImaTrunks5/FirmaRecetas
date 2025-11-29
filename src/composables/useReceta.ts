import { formatearFecha } from '@/helpers/formatoFecha';
import type { Receta, RecetaPrincipales } from '@/interfaces/receta.interface';
import { recetaService } from '@/services/recetaService';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const recetas = ref<RecetaPrincipales[]>([]);

export const useReceta = () => {
  const router = useRouter();
  const receta = ref<Receta | null>(null);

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

  return {
    recetas,
    receta,
    obtenerRecetas,
    verReceta,
    obtenerReceta,
  };
};
