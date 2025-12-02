<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">Despachar Receta</h1>
      <button
        @click="router.back()"
        class="bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold px-5 py-2.5 rounded-lg transition-colors flex items-center gap-2"
      >
        <ArrowLeft :size="20" />
        <span>Volver</span>
      </button>
    </div>

    <article
      class="flex-1 bg-white rounded-2xl p-10 gap-5 overflow-y-auto custom-scrollbar flex flex-col"
    >
      <!-- Información de la Receta -->
      <div class="border-b border-gray-200 pb-4">
        <h2 class="text-xl font-bold mb-3 flex items-center gap-2">
          <FileText :size="24" class="text-blue-1" />
          Información de la Receta
        </h2>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="font-semibold">Folio:</span>
            <span class="ml-2">{{ receta?.receta_principales.folio }}</span>
          </div>
          <div>
            <span class="font-semibold">Estado:</span>
            <span class="ml-2">{{ obtenerEstadoReceta() }}</span>
          </div>
          <div>
            <span class="font-semibold">Paciente:</span>
            <span class="ml-2">{{ receta?.paciente.nombre_completo }}</span>
          </div>
          <div>
            <span class="font-semibold">Médico:</span>
            <span class="ml-2">Dr. {{ receta?.medico.nombre }}</span>
          </div>
        </div>
      </div>

      <!-- Estado de carga inicial -->
      <div v-if="cargandoDespacho" class="flex-1 flex items-center justify-center">
        <div class="text-center">
          <div
            class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-1 mx-auto mb-4"
          ></div>
          <p class="text-gray-600 font-semibold">Verificando disponibilidad...</p>
        </div>
      </div>

      <!-- Medicamentos como Cards -->
      <div v-else-if="despachoResultados.length > 0" class="flex-1 flex flex-col">
        <h2 class="text-xl font-bold mb-6 flex items-center gap-2">
          <Package :size="24" class="text-blue-1" />
          Medicamentos a Despachar
        </h2>

        <div
          class="grid grid-cols-1 xl:grid-cols-2 gap-4 flex-1 overflow-y-auto custom-scrollbar pb-4"
        >
          <div
            v-for="med in despachoResultados"
            :key="med.id_medicamento"
            class="bg-linear-to-br from-white to-blue-50/30 rounded-xl shadow-md shadow-blue-1/20 hover:shadow-lg hover:shadow-blue-1/30 transition-all duration-200 p-5 border border-blue-100 h-fit"
          >
            <!-- Header del medicamento -->
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-3 flex-1">
                <div class="bg-blue-1 p-3 rounded-lg shadow-md">
                  <Pill :size="24" class="text-white" />
                </div>
                <div class="flex-1">
                  <h3 class="font-bold text-lg text-gray-800 leading-tight">
                    {{ obtenerNombreMedicamento(med.id_medicamento) }}
                  </h3>
                </div>
              </div>
              <span
                :class="{
                  'bg-green-100 text-green-700': med.estado === 'Disponible',
                  'bg-yellow-100 text-yellow-700': med.estado === 'Parcial',
                  'bg-red-100 text-red-700': med.estado === 'Agotado',
                  'bg-blue-100 text-blue-700': med.estado === 'Surtido',
                }"
                class="px-3 py-1.5 rounded-full text-xs font-bold shadow-sm whitespace-nowrap"
              >
                {{ med.estado }}
              </span>
            </div>

            <!-- Grid de información -->
            <div class="grid grid-cols-3 gap-3 mb-4">
              <div class="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-100">
                <p class="text-xs text-gray-500 font-semibold mb-1">Prescrita</p>
                <p class="text-2xl font-bold text-blue-1">{{ med.cantidad_prescrita }}</p>
              </div>
              <div class="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-100">
                <p class="text-xs text-gray-500 font-semibold mb-1">Despachada</p>
                <p class="text-2xl font-bold text-gray-600">{{ med.cantidad_despachada }}</p>
              </div>
              <div class="bg-white rounded-lg p-3 text-center shadow-sm border border-gray-100">
                <p class="text-xs text-gray-500 font-semibold mb-1">Pendiente</p>
                <p class="text-2xl font-bold text-orange-500">{{ med.cantidad_pendiente }}</p>
              </div>
            </div>

            <!-- Stock y cantidad a despachar -->
            <div class="flex gap-3">
              <div
                class="flex-1 bg-white rounded-lg p-3 shadow-sm border border-gray-100"
                :class="med.stock_disponible === 0 ? 'border-red-300 bg-red-50' : ''"
              >
                <p class="text-xs text-gray-500 font-semibold mb-1">Stock Disponible</p>
                <p
                  class="text-xl font-bold"
                  :class="med.stock_disponible === 0 ? 'text-red-600' : 'text-green-600'"
                >
                  {{ med.stock_disponible }}
                </p>
              </div>
              <div class="flex-1 bg-blue-1/5 rounded-lg p-3 shadow-sm">
                <label class="text-xs text-blue-900 font-bold mb-2 block"
                  >Cantidad a Despachar</label
                >
                <input
                  v-model.number="med.cantidad_editable"
                  type="number"
                  min="0"
                  :max="med.cantidad_a_despachar"
                  :disabled="!med.puede_despachar"
                  class="w-full text-center text-2xl font-bold bg-white border-2 border-blue-300 focus:outline-none focus:ring-0 focus:ring-blue-1 focus:border-blue-1 rounded-lg px-3 py-2 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Footer con contraseña y botones -->
        <div class="border-t border-gray-200 pt-6 flex gap-3 shrink-0">
          <input
            v-model="passwordFirmaDespacho"
            type="password"
            placeholder="Contraseña de firma digital"
            class="flex-1 border-2 border-gray-300 focus:outline-none focus:ring-0 focus:ring-blue-1 focus:border-blue-1 bg-white shadow-md rounded-lg px-4 py-2.5"
          />
          <button
            @click="router.back()"
            class="px-6 py-2.5 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            @click="confirmarDespacho"
            :disabled="
              registrandoDespacho || !passwordFirmaDespacho || !hayMedicamentosParaDespachar
            "
            class="px-6 py-2.5 bg-blue-1 hover:bg-blue-1/90 text-white font-semibold rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 hover:shadow-lg hover:shadow-blue-1/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <FileSignature :size="20" />
            <span>{{ registrandoDespacho ? 'Procesando...' : 'Confirmar Despacho' }}</span>
          </button>
        </div>
      </div>

      <!-- Estado sin medicamentos -->
      <div v-else class="flex-1 flex items-center justify-center">
        <div class="text-center text-gray-500">
          <Package :size="64" class="mx-auto mb-4 opacity-50" />
          <p class="text-lg font-semibold">No hay medicamentos para despachar</p>
        </div>
      </div>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, FileText, Package, Pill, FileSignature } from 'lucide-vue-next';
import BarraNavegacion from '../ui/BarraNavegacion.vue';
import { useReceta } from '@/composables/useReceta';

const route = useRoute();
const router = useRouter();

const {
  receta,
  obtenerReceta,
  consultarDespacho,
  despachoResultados,
  cargandoDespacho,
  errorDespacho,
  registrarDespacho,
  registrandoDespacho,
  errorRegistro,
  obtenerLabelEstado,
} = useReceta();

const passwordFirmaDespacho = ref('');

const obtenerNombreMedicamento = (idMedicamento: number): string => {
  const medicamento = receta.value?.medicamentos.find((m) => m.id_medicamento === idMedicamento);
  return medicamento?.nombre_medicamento || 'Medicamento desconocido';
};

const obtenerEstadoReceta = (): string => {
  if (!receta.value?.receta_principales.estado) return '';
  return obtenerLabelEstado(receta.value.receta_principales.estado);
};

const hayMedicamentosParaDespachar = computed(() => {
  return despachoResultados.value.some((m) => m.puede_despachar && (m.cantidad_editable || 0) > 0);
});

const cargarDisponibilidad = async () => {
  if (!receta.value || !receta.value.medicamentos) {
    alert('No hay medicamentos en la receta');
    router.back();
    return;
  }

  if (!receta.value.receta_principales.id_receta) {
    alert('No se encontró el ID de la receta');
    router.back();
    return;
  }

  try {
    const idReceta = receta.value.receta_principales.id_receta;

    await consultarDespacho(idReceta, receta.value.medicamentos);

    // Inicializar cantidad_editable con cantidad_a_despachar
    if (despachoResultados.value && despachoResultados.value.length > 0) {
      despachoResultados.value.forEach((med) => {
        med.cantidad_editable = med.cantidad_a_despachar;
      });
    }
  } catch (error) {
    console.error('Error al consultar disponibilidad:', error);
    alert(errorDespacho.value || 'Error al verificar disponibilidad');
    router.back();
  }
};

const confirmarDespacho = async () => {
  if (!receta.value?.receta_principales.id_receta) {
    alert('No se encontró el ID de la receta');
    return;
  }

  if (!passwordFirmaDespacho.value) {
    alert('Ingresa tu contraseña de firma digital');
    return;
  }

  // Filtrar solo los medicamentos que se van a despachar
  const medicamentosADespachar = despachoResultados.value
    .filter((m) => m.puede_despachar && (m.cantidad_editable || 0) > 0)
    .map((m) => ({
      id_medicamento: m.id_medicamento,
      cantidad: m.cantidad_editable || 0,
    }));

  if (medicamentosADespachar.length === 0) {
    alert('No hay medicamentos para despachar');
    return;
  }

  try {
    const response = await registrarDespacho(
      receta.value.receta_principales.id_receta,
      medicamentosADespachar,
      passwordFirmaDespacho.value,
    );

    alert(
      `Despacho registrado exitosamente.\nEstado de la receta: ${response.estado_receta === 'S' ? 'Surtida' : 'Vigente'}`,
    );

    // Volver a la vista anterior
    router.back();
  } catch (error) {
    console.error('Error al registrar despacho:', error);
    alert(errorRegistro.value || 'Error al registrar el despacho. Verifica tu contraseña.');
  }
};

onMounted(async () => {
  const folio = route.query.folio as string;

  if (!folio) {
    alert('No se proporcionó un folio de receta');
    router.back();
    return;
  }

  // Cargar la receta si no está cargada
  if (!receta.value || receta.value.receta_principales.folio !== folio) {
    try {
      await obtenerReceta(folio);
    } catch (error) {
      alert('Error al cargar la receta');
      router.back();
      return;
    }
  }

  // Cargar disponibilidad de medicamentos
  await cargarDisponibilidad();
});
</script>
