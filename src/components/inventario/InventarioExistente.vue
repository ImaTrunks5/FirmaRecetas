<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <!-- Header con búsqueda -->
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">Inventario de Medicamentos</h1>
      <div class="flex gap-3 items-center">
        <button
          @click="abrirModalAgregar"
          class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold px-5 py-2.5 rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:shadow-blue-1/40"
        >
          <Plus :size="20" />
          <span>Agregar Medicamento</span>
        </button>
        <div
          class="w-96 px-4 flex justify-center items-center gap-2 py-2.5 bg-blue-inputs shadow-md rounded-lg"
        >
          <Search :size="18" class="text-gray-600" />
          <input
            v-model="busqueda"
            placeholder="Buscar medicamento..."
            class="flex-1 outline-none bg-transparent placeholder:text-gray-500"
          />
          <button
            v-if="busqueda"
            @click="limpiarBusqueda"
            class="text-gray-500 hover:text-gray-700"
          >
            <X :size="18" />
          </button>
        </div>
      </div>
    </div>

    <!-- Contenedor principal -->
    <article
      class="bg-white flex-1 rounded-2xl p-10 pb-10 flex flex-col overflow-y-auto custom-scrollbar"
    >
      <!-- Loader -->
      <div v-if="cargando" class="flex-1 flex items-center justify-center">
        <div class="flex flex-col items-center gap-3">
          <Loader2 :size="48" class="animate-spin text-blue-1" />
          <p class="text-gray-600">Cargando inventario...</p>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="flex-1 flex items-center justify-center">
        <div class="flex flex-col items-center gap-3 text-red-600">
          <AlertCircle :size="48" />
          <p class="font-semibold">{{ error }}</p>
        </div>
      </div>

      <!-- Lista de inventario -->
      <div v-else class="flex flex-col gap-4 flex-1">
        <!-- Stats -->
        <div class="grid grid-cols-3 gap-4 mb-2">
          <div class="bg-blue-inputs/30 rounded-lg p-4 flex items-center gap-3">
            <Package :size="32" class="text-blue-1" />
            <div>
              <p class="text-sm text-gray-600">Total Productos</p>
              <p class="text-2xl font-bold">{{ inventario.length }}</p>
            </div>
          </div>
          <div class="bg-green-100 rounded-lg p-4 flex items-center gap-3">
            <TrendingUp :size="32" class="text-green-600" />
            <div>
              <p class="text-sm text-gray-600">Stock Disponible</p>
              <p class="text-2xl font-bold">
                {{ inventario.reduce((sum, item) => sum + item.stock, 0) }}
              </p>
            </div>
          </div>
          <div class="bg-red-100 rounded-lg p-4 flex items-center gap-3">
            <AlertTriangle :size="32" class="text-red-600" />
            <div>
              <p class="text-sm text-gray-600">Stock Bajo</p>
              <p class="text-2xl font-bold">
                {{ inventario.filter((item) => stockBajo(item.stock)).length }}
              </p>
            </div>
          </div>
        </div>

        <!-- Tabla header -->
        <div class="mb-2">
          <div
            class="grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 items-center bg-blue-inputs shadow-md shadow-blue-1/30 px-6 py-3 rounded-xl font-bold"
          >
            <p class="text-center">Medicamento</p>
            <p class="text-center">Forma Farmacéutica</p>
            <p class="text-center">Concentración</p>
            <p class="text-center">Presentación</p>
            <p class="text-center w-32">Stock</p>
          </div>
        </div>

        <!-- Lista scrolleable -->
        <div class="flex-1 overflow-y-auto custom-scrollbar space-y-3">
          <!-- Items -->
          <div
            v-for="item in inventarioFiltrado"
            :key="item.id_inventario"
            class="grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 items-center bg-white shadow-md/70 shadow-blue-1 px-6 py-4 mb-3 rounded-xl hover:shadow-lg hover:shadow-blue-1/40 transition-all duration-200"
          >
            <div class="flex items-center gap-3">
              <Pill :size="24" class="text-blue-1" />
              <p class="text-left font-medium">
                {{ item.Catalogo.nombre_medicamento }}
              </p>
            </div>
            <p class="text-center text-gray-700">{{ item.Catalogo.forma_farmaceutica }}</p>
            <p class="text-center text-gray-700">{{ item.Catalogo.concentracion }}</p>
            <p class="text-center text-sm text-gray-600">{{ item.Catalogo.presentacion }}</p>
            <div class="flex items-center justify-center w-32">
              <div
                :class="[
                  'px-4 py-2 rounded-lg font-bold text-center min-w-20',
                  stockBajo(item.stock)
                    ? 'bg-red-100 text-red-700'
                    : stockMedio(item.stock)
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700',
                ]"
              >
                {{ item.stock }}
              </div>
            </div>
          </div>

          <!-- Sin resultados -->
          <div
            v-if="inventarioFiltrado.length === 0 && !cargando"
            class="flex-1 flex items-center justify-center py-12"
          >
            <div class="flex flex-col items-center gap-3 text-gray-500">
              <SearchX :size="64" />
              <p class="text-lg font-semibold">No se encontraron medicamentos</p>
              <p class="text-sm">Intenta con otros términos de búsqueda</p>
            </div>
          </div>
        </div>
      </div>
    </article>

    <!-- Modal para agregar medicamentos -->
    <AgregarMedicamentoInventario
      v-model="mostrarModalAgregar"
      :id-farmacia="idFarmacia"
      @agregado="onMedicamentosAgregados"
    />
  </section>
</template>

<script lang="ts" setup>
import { useFarmacia } from '@/composables/useFarmacia';
import { onMounted } from 'vue';
import {
  Search,
  X,
  Loader2,
  AlertCircle,
  Package,
  TrendingUp,
  AlertTriangle,
  Pill,
  SearchX,
  Plus,
} from 'lucide-vue-next';
import BarraNavegacion from '../ui/BarraNavegacion.vue';
import AgregarMedicamentoInventario from './AgregarMedicamentoInventario.vue';
import { authService } from '@/services/authService';

const {
  inventario,
  inventarioFiltrado,
  busqueda,
  cargando,
  error,
  mostrarModalAgregar,
  obtenerInventario,
  limpiarBusqueda,
  stockBajo,
  stockMedio,
  abrirModalAgregar,
} = useFarmacia();

const usuario = authService.obtenerUsuario();
const idFarmacia = usuario?.entidad || 0;

const onMedicamentosAgregados = async () => {
  if (idFarmacia) {
    await obtenerInventario(idFarmacia);
  }
};

onMounted(async () => {
  if (idFarmacia) {
    await obtenerInventario(idFarmacia);
  }
});
</script>
