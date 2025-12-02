<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">Historial de Recetas</h1>
      <div class="flex gap-2">
        <button
          @click="cambiarFiltro('TODAS')"
          :class="[
            'px-4 py-2 rounded-lg font-semibold transition-all duration-200',
            filtroEstado === 'TODAS'
              ? 'bg-blue-1 text-white shadow-md shadow-blue-1/30'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          Todas
        </button>
        <button
          @click="cambiarFiltro(EstadoReceta.VI)"
          :class="[
            'px-4 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2',
            filtroEstado === EstadoReceta.VI
              ? 'bg-blue-100 text-blue-700 shadow-md'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          <CheckCircle2 :size="18" />
          <span>Vigentes</span>
        </button>
        <button
          @click="cambiarFiltro(EstadoReceta.S)"
          :class="[
            'px-4 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2',
            filtroEstado === EstadoReceta.S
              ? 'bg-green-100 text-green-700 shadow-md'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          <Package :size="18" />
          <span>Surtidas</span>
        </button>
        <button
          @click="cambiarFiltro(EstadoReceta.VE)"
          :class="[
            'px-4 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2',
            filtroEstado === EstadoReceta.VE
              ? 'bg-red-100 text-red-700 shadow-md'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          <XCircle :size="18" />
          <span>Vencidas</span>
        </button>
      </div>
    </div>

    <article
      class="bg-white flex-1 rounded-2xl p-10 flex flex-col overflow-y-auto custom-scrollbar"
    >
      <div class="mb-6">
        <p class="text-gray-600 text-sm">Consulta y gestiona todas las recetas médicas emitidas</p>
      </div>

      <!-- Loader o contenido -->
      <div v-if="recetasFiltradas.length === 0" class="flex-1 flex items-center justify-center">
        <div class="flex flex-col items-center gap-3 text-gray-500">
          <FileText :size="64" />
          <p class="text-lg font-semibold">
            {{
              recetas.length === 0 ? 'No hay recetas disponibles' : 'No hay recetas con este filtro'
            }}
          </p>
          <p class="text-sm">
            {{
              recetas.length === 0
                ? 'Las recetas emitidas aparecerán aquí'
                : 'Intenta con otro filtro'
            }}
          </p>
        </div>
      </div>

      <div v-else class="flex flex-col gap-4 flex-1 overflow-hidden">
        <!-- Stats -->
        <div class="grid grid-cols-4 gap-4 mb-2 shrink-0">
          <div class="bg-blue-inputs/30 rounded-lg p-4 flex items-center gap-3">
            <FileText :size="32" class="text-blue-1" />
            <div>
              <p class="text-sm text-gray-600">Total Recetas</p>
              <p class="text-2xl font-bold">{{ recetas.length }}</p>
            </div>
          </div>
          <div class="bg-blue-100 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle2 :size="32" class="text-blue-600" />
            <div>
              <p class="text-sm text-gray-600">Vigentes</p>
              <p class="text-2xl font-bold">
                {{ recetas.filter((r) => r.estado === EstadoReceta.VI).length }}
              </p>
            </div>
          </div>
          <div class="bg-green-100 rounded-lg p-4 flex items-center gap-3">
            <Package :size="32" class="text-green-600" />
            <div>
              <p class="text-sm text-gray-600">Surtidas</p>
              <p class="text-2xl font-bold">
                {{ recetas.filter((r) => r.estado === EstadoReceta.S).length }}
              </p>
            </div>
          </div>
          <div class="bg-red-100 rounded-lg p-4 flex items-center gap-3">
            <XCircle :size="32" class="text-red-600" />
            <div>
              <p class="text-sm text-gray-600">Vencidas</p>
              <p class="text-2xl font-bold">
                {{ recetas.filter((r) => r.estado === EstadoReceta.VE).length }}
              </p>
            </div>
          </div>
        </div>

        <!-- Grid de recetas -->
        <div class="flex-1 overflow-y-auto custom-scrollbar">
          <ul class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            <li
              v-for="(receta, index) in recetasFiltradas"
              :key="index"
              class="bg-white shadow-md/70 shadow-blue-1 rounded-xl flex flex-col gap-4 p-5 hover:shadow-lg hover:shadow-blue-1/40 transition-all duration-200"
            >
              <div class="flex items-center justify-between">
                <ClipboardPlus :size="40" class="text-blue-1" />
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-semibold',
                    receta.estado === EstadoReceta.VI
                      ? 'bg-blue-100 text-blue-700'
                      : receta.estado === EstadoReceta.S
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700',
                  ]"
                >
                  {{ obtenerLabelEstado(receta.estado) }}
                </span>
              </div>

              <div class="flex flex-col gap-2 flex-1">
                <p class="text-sm text-gray-500 text-center">
                  <strong>Folio:</strong> {{ receta.folio }}
                </p>

                <div class="bg-blue-inputs/15 shadow-sm rounded-lg p-3 space-y-1.5 flex-1">
                  <p class="text-sm"><strong>Paciente:</strong> {{ receta.nombre_paciente }}</p>

                  <p class="text-sm"><strong>Padecimiento:</strong> {{ receta.padecimiento }}</p>

                  <p class="text-sm text-gray-600">
                    <strong>Expedición:</strong>
                    {{ receta.fecha_expedicion }}
                  </p>
                </div>
              </div>

              <button
                class="flex items-center justify-center gap-2 text-white bg-blue-1 hover:bg-blue-1/90 rounded-lg px-4 py-2.5 shadow-md hover:shadow-lg transition-all duration-200 font-semibold"
                @click="verReceta(receta.folio)"
              >
                <Eye :size="18" />
                <span>Ver Receta</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </article>
  </section>
</template>

<script lang="ts" setup>
import BarraNavegacion from '@/components/ui/BarraNavegacion.vue';
import { ClipboardPlus, FileText, CheckCircle2, Package, XCircle, Eye } from 'lucide-vue-next';
import { onMounted } from 'vue';
import { useReceta } from '@/composables/useReceta';
import { EstadoReceta } from '@/interfaces/receta.interface';

const {
  recetas,
  recetasFiltradas,
  filtroEstado,
  obtenerRecetas,
  verReceta,
  obtenerLabelEstado,
  cambiarFiltro,
} = useReceta();

onMounted(() => {
  obtenerRecetas();
});
</script>
