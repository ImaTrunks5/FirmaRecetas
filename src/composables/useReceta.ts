import { formatearFecha } from '@/helpers/formatoFecha';
import type { Medicamento } from '@/interfaces/medicamentos.interface';
import type { Paciente } from '@/interfaces/paciente.interface';
import type {
  GenerarRecetaBody,
  Receta,
  RecetaPrincipales,
  EstadoReceta,
  ConsultarDespachoBody,
  DespachoMedicamento,
} from '@/interfaces/receta.interface';
import { recetaService } from '@/services/recetaService';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
const recetas = ref<RecetaPrincipales[]>([]);
const filtroEstado = ref<EstadoReceta | 'TODAS'>('TODAS');
const despachoResultados = ref<DespachoMedicamento[]>([]);
const cargandoDespacho = ref(false);
const errorDespacho = ref('');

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

  const recetasFiltradas = computed(() => {
    if (filtroEstado.value === 'TODAS') {
      return recetas.value;
    }
    return recetas.value.filter((r) => r.estado === filtroEstado.value);
  });

  const obtenerLabelEstado = (estado: EstadoReceta): string => {
    const labels = {
      VI: 'Vigente',
      S: 'Surtida',
      VE: 'Vencida',
    };
    return labels[estado];
  };

  const cambiarFiltro = (nuevoFiltro: EstadoReceta | 'TODAS') => {
    filtroEstado.value = nuevoFiltro;
  };

  const consultarDespacho = async (idReceta: number, medicamentos: Medicamento[]) => {
    try {
      cargandoDespacho.value = true;
      errorDespacho.value = '';

      const body: ConsultarDespachoBody = {
        id_receta: idReceta,
        medicamentos: medicamentos.map((m) => ({
          id_medicamento: m.id_medicamento || 0,
        })),
      };

      const response = await recetaService.consultarDespacho(body);
      despachoResultados.value = response.resultados;

      return response;
    } catch (error) {
      errorDespacho.value = error instanceof Error ? error.message : 'Error al consultar despacho';
      throw error;
    } finally {
      cargandoDespacho.value = false;
    }
  };

  const limpiarDespacho = () => {
    despachoResultados.value = [];
    errorDespacho.value = '';
  };

  return {
    recetas,
    recetasFiltradas,
    filtroEstado,
    receta,
    despachoResultados,
    cargandoDespacho,
    errorDespacho,
    obtenerRecetas,
    verReceta,
    obtenerReceta,
    generarReceta,
    generarRecetaBody,
    obtenerLabelEstado,
    cambiarFiltro,
    consultarDespacho,
    limpiarDespacho,
  };
};
