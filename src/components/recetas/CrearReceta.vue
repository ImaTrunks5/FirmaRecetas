<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">
        {{ tituloVista }}
      </h1>
      <div v-if="esCrearReceta()" class="flex gap-3">
        <button
          @click="mostrarFormulario = true"
          class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold px-5 py-2.5 rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:shadow-blue-1/40"
        >
          <Plus :size="20" />
          <span>Agregar Medicamento</span>
        </button>
      </div>
      <div v-else-if="esModoVerificar()" class="flex gap-3">
        <button
          @click="consultarDisponibilidad"
          :disabled="cargandoDespacho"
          class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold px-5 py-2.5 rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:shadow-blue-1/40 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Package :size="20" />
          <span>{{ cargandoDespacho ? 'Verificando...' : 'Surtir Receta' }}</span>
        </button>
      </div>
    </div>

    <article
      class="flex-1 flex flex-col bg-white rounded-2xl p-10 gap-5 overflow-y-auto custom-scrollbar relative"
    >
      <header class="text-center flex">
        <img src="@/assets/images/logoMedicina.png" alt="" class="w-24 mb-2" />
        <div class="flex-1">
          <h2 class="text-2xl">Receta Médica</h2>
          <p>Dr. {{ esCrearReceta() ? medico.nombre : receta?.medico.nombre }}</p>
          <p>Cédula Profesional: {{ esCrearReceta() ? medico.cedula : receta?.medico.cedula }}</p>
        </div>
      </header>

      <section class="flex gap-3" v-if="paciente || receta">
        <div class="flex-1 flex flex-col gap-.5">
          <h2 class="text-xl font-bold pb-1.5">Paciente</h2>
          <div class="flex flex-row gap-1 flex-1 max-w-[650px]">
            <p>
              <strong>Nombre:</strong>
            </p>
            <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{ nombrePaciente }}</label>
          </div>
          <div class="flex gap-2 max-w-[650px] my-2">
            <div class="flex flex-row gap-1 flex-1 max-w-[650px]">
              <p>
                <strong>Edad:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{ edadPaciente }}</label>
            </div>

            <div class="flex flex-row gap-1 flex-1 max-w-[650px]">
              <p>
                <strong>Peso:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{
                `${pesoPaciente} kg`
              }}</label>
            </div>

            <div class="flex flex-row gap-1 flex-1 max-w-[650px]">
              <p>
                <strong>Estatura:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{
                `${estaturaPaciente} cm`
              }}</label>
            </div>
          </div>

          <div class="flex items-center max-w-[650px]">
            <strong class="whitespace-nowrap">Alergias:</strong>
            <p v-if="!esCrearReceta()" class="w-full bg-blue-inputs rounded-lg p-2">
              {{ alergiasPaciente }}
            </p>
            <textarea
              v-else
              placeholder="alergias"
              v-model="alergiasPaciente"
              class="w-full bg-blue-inputs rounded-lg p-2 resize-none [field-sizing-content] min-h-10 outline-blue-1"
              rows="1"
            ></textarea>
          </div>

          <h1 class="text-xl font-bold max-w-[600px] my-2">Signos Vitales</h1>
          <section class="flex gap-2 max-w-[650px]">
            <div class="flex flex-row gap-1 flex-1">
              <p>
                <strong>Temperatura:</strong>
              </p>
              <div class="relative flex-1">
                <input
                  :readonly="!esCrearReceta()"
                  :class="[
                    'bg-blue-inputs rounded-lg px-2 pr-8  w-full',
                    esCrearReceta() ? 'outline-blue-1' : 'outline-none',
                  ]"
                  v-model="temperaturaPaciente"
                />
                <span class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                  >°C</span
                >
              </div>
            </div>
            <div class="flex flex-row gap-1 flex-1">
              <p>
                <strong>Presión:</strong>
              </p>
              <div class="relative flex-1">
                <input
                  :readonly="!esCrearReceta()"
                  :class="[
                    'bg-blue-inputs rounded-lg px-2 pr-16  w-full',
                    esCrearReceta() ? 'outline-blue-1' : 'outline-none',
                  ]"
                  v-model="presionPaciente"
                />
                <span class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-sm"
                  >mmHg</span
                >
              </div>
            </div>
            <div class="flex flex-row gap-1 flex-1">
              <p>
                <strong>Oxigenación:</strong>
              </p>
              <div class="relative flex-1">
                <input
                  :readonly="!esCrearReceta()"
                  :class="[
                    'bg-blue-inputs rounded-lg px-2 pr-8 w-full',
                    esCrearReceta() ? 'outline-blue-1' : 'outline-none',
                  ]"
                  v-model="oxigenacionPaciente"
                />
                <span class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">%</span>
              </div>
            </div>
          </section>
          <h2 class="text-xl font-bold pb-1.5 mt-2">Padecimiento</h2>

          <div class="flex items-center max-w-[650px]">
            <p v-if="!esCrearReceta()" class="w-full bg-blue-inputs rounded-lg p-2">
              {{ padecimientoPaciente }}
            </p>
            <textarea
              v-else
              placeholder="Padecimientos"
              v-model="padecimientoPaciente"
              class="w-full bg-blue-inputs rounded-lg p-2 resize-none [field-sizing-content] min-h-10 outline-blue-1"
              rows="4"
            ></textarea>
          </div>
        </div>
        <time :datetime="fecha"><strong>Fecha:</strong> {{ fecha }}</time>
      </section>

      <section class="flex-1">
        <h2 class="text-xl font-bold mb-4">Medicamentos Prescritos</h2>

        <div
          v-if="medicamentosSeleccionados.length === 0"
          class="flex items-center justify-center py-12"
        >
          <div class="flex flex-col items-center gap-3 text-gray-500">
            <Pill :size="64" />
            <p class="text-lg font-semibold">No hay medicamentos agregados</p>
            <p class="text-sm">Agrega medicamentos para completar la receta</p>
          </div>
        </div>

        <ul v-else class="space-y-3 flex-1">
          <li
            class="flex gap-3 transition-colors"
            v-for="(medicamento, index) in medicamentosSeleccionados"
            :key="medicamento.id_producto"
          >
            <div
              class="bg-blue-inputs/30 px-4 py-3 rounded-xl shadow-md flex-1 flex items-center gap-2"
            >
              <Pill :size="20" class="text-blue-1" />
              <p class="font-medium">
                {{
                  `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica}`
                }}
              </p>
            </div>
            <input
              v-if="esCrearReceta()"
              v-model="medicamento.especificaciones"
              type="text"
              class="shadow-md rounded-xl px-4 py-3 flex-1 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white"
              placeholder="Especificaciones (ej: cada 8 horas)"
            />
            <p v-else class="bg-blue-inputs/30 px-4 py-3 rounded-xl shadow-md flex-1">
              {{ medicamento.indicaciones || 'Sin especificaciones' }}
            </p>
            <input
              v-if="esCrearReceta()"
              v-model.number="medicamento.cantidad"
              type="number"
              min="1"
              class="border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white shadow-md rounded-xl px-4 py-3 w-28 text-center"
              placeholder="Cant."
            />
            <p
              v-else
              class="bg-blue-inputs/30 px-4 py-3 rounded-xl shadow-md w-28 text-center font-semibold"
            >
              {{ medicamento.cantidad }}
            </p>
            <button
              v-if="esCrearReceta()"
              class="p-3 transition-all duration-200 cursor-pointer text-red-500 bg-red-100 hover:bg-red-200 rounded-xl"
              @click="eliminarMedicamento(index)"
            >
              <Trash2 :size="20" />
            </button>
          </li>
        </ul>
      </section>

      <footer class="flex items-center text-sm pt-3 border-t border-gray-200">
        <div class="flex-1 space-y-1">
          <div class="flex gap-2 items-center text-gray-600">
            <Mail :size="16" />
            <p>{{ esCrearReceta() ? medico.correo : receta?.medico.nombre }}</p>
          </div>
          <div class="flex gap-2 items-center text-gray-600">
            <Phone :size="16" />
            <p>{{ esCrearReceta() ? medico.telefono : receta?.medico.telefono }}</p>
          </div>
        </div>

        <div class="flex justify-items-end gap-3" v-if="esCrearReceta()">
          <input
            type="password"
            placeholder="Contraseña de firma digital"
            class="border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-1 bg-white shadow-md rounded-lg px-4 py-2.5 flex-1"
            v-model="password_firma"
          />
          <button
            @click="
              paciente &&
              generarReceta(paciente, medicamentosSeleccionados, padecimiento, password_firma)
            "
            :disabled="
              !paciente ||
              medicamentosSeleccionados.length === 0 ||
              !medicamentosCompletos ||
              password_firma === '' ||
              padecimiento === ''
            "
            class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md shadow-blue-1/30 transition-all duration-200 hover:shadow-lg hover:shadow-blue-1/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md flex items-center gap-2"
          >
            <FileSignature :size="20" />
            <span>Firmar Receta</span>
          </button>
        </div>
        <img v-else class="w-48" :src="receta?.receta_principales.qr" />
      </footer>
    </article>

    <AgregarMedicamento
      v-if="esCrearReceta()"
      v-model="mostrarFormulario"
      @agregar="agregarMedicamentos"
      :med-seleccionados="medicamentosSeleccionados"
    />
  </section>
</template>

<script lang="ts" setup>
import { Mail, Phone, Plus, Trash2, Pill, FileSignature, Package } from 'lucide-vue-next';
import { formatearFecha, generarFecha } from '@/helpers/formatoFecha';
import { ref, computed, onMounted, onBeforeMount } from 'vue';
import { useMedico } from '@/composables/useMedico';
import { useRoute, useRouter } from 'vue-router';
import { usePaciente } from '@/composables/usePaciente';
import BarraNavegacion from '../ui/BarraNavegacion.vue';
import AgregarMedicamento from '../medicamentos/AgregarMedicamento.vue';
import { useMedicamento } from '@/composables/useMedicamento';
import { useReceta } from '@/composables/useReceta';

const route = useRoute();
const router = useRouter();

const mostrarFormulario = ref(false);
const rutaAnterior = ref<string>('');
const password_firma = ref<string>('');
const { medico, obtenerDatosMedico } = useMedico();
const { paciente, edad, obtenerPaciente } = usePaciente();
const { medicamentosSeleccionados, agregarMedicamentos, eliminarMedicamento } = useMedicamento();
const {
  receta,
  obtenerReceta,
  generarReceta,
  consultarDespacho,
  despachoResultados,
  cargandoDespacho,
  errorDespacho,
} = useReceta();

const esCrearReceta = (): boolean => {
  return router.options.history.state.back === '/inicio/historialPacientes';
};

const esModoVerificar = (): boolean => {
  return route.query.modo === 'verificar';
};

const tituloVista = computed(() => {
  if (esCrearReceta()) return 'Crear Receta Médica';
  if (esModoVerificar()) return 'Verificar y Surtir Receta';
  return 'Ver Receta';
});

const consultarDisponibilidad = async () => {
  if (!receta.value || !receta.value.medicamentos) {
    alert('No hay medicamentos en la receta');
    return;
  }

  try {
    // Extraer el id_receta del folio (necesitarás adaptar esto según tu backend)
    const idReceta = parseInt(route.query.id as string) || 0;

    await consultarDespacho(idReceta, receta.value.medicamentos);

    // Mostrar resultados
    if (despachoResultados.value && despachoResultados.value.length > 0) {
      console.log('Resultados del despacho:', despachoResultados.value);
      // Aquí podrías mostrar un modal o actualizar la UI con los resultados
      alert(
        'Disponibilidad verificada. Revisa la consola para ver los detalles de stock disponible.',
      );
    }
  } catch (error) {
    console.error('Error al consultar disponibilidad:', error);
    alert(errorDespacho.value || 'Error al verificar disponibilidad');
  }
};

// Validar que todos los medicamentos tengan especificaciones y cantidad
const medicamentosCompletos = computed(() => {
  return medicamentosSeleccionados.value.every(
    (med) =>
      med.especificaciones &&
      med.especificaciones.trim() !== '' &&
      med.cantidad &&
      med.cantidad > 0,
  );
});

// Capturar la ruta anterior antes de montar el componente
onBeforeMount(() => {
  const from = router.options.history.state.back;
  if (from) {
    rutaAnterior.value = String(from);
    console.log('Ruta anterior:', rutaAnterior.value);
  }
});

// Computed properties para acceso seguro a propiedades de paciente
const nombrePaciente = computed(() =>
  esCrearReceta()
    ? (paciente.value?.nombre_completo ?? '')
    : (receta.value?.paciente?.nombre_completo ?? ''),
);

const edadPaciente = computed(() =>
  esCrearReceta() ? edad.value : (receta.value?.paciente?.edad ?? ''),
);

const pesoPaciente = computed(() =>
  esCrearReceta() ? (paciente.value?.peso ?? 0) : (receta.value?.paciente?.peso ?? 0),
);

const estaturaPaciente = computed(() =>
  esCrearReceta() ? (paciente.value?.estatura ?? 0) : (receta.value?.paciente?.estatura ?? 0),
);

const alergiasPaciente = computed({
  get: () =>
    esCrearReceta() ? (paciente.value?.alergias ?? '') : (receta.value?.paciente?.alergias ?? ''),
  set: (value: string) => {
    if (paciente.value) {
      paciente.value.alergias = value;
    }
  },
});

const padecimiento = ref('');

const temperaturaPaciente = computed({
  get: () =>
    esCrearReceta()
      ? (paciente.value?.signos_vitales?.temperatura?.toString() ?? '')
      : (receta.value?.receta_principales.temperatura?.toString() ?? ''),
  set: (value: string) => {
    if (esCrearReceta() && paciente.value?.signos_vitales) {
      paciente.value.signos_vitales.temperatura = Number(value) || 0;
    }
  },
});

const presionPaciente = computed({
  get: () =>
    esCrearReceta()
      ? (paciente.value?.signos_vitales?.presion?.toString() ?? '')
      : (receta.value?.receta_principales.presion?.toString() ?? ''),
  set: (value: string) => {
    if (esCrearReceta() && paciente.value?.signos_vitales) {
      paciente.value.signos_vitales.presion = Number(value) || 0;
    }
  },
});

const oxigenacionPaciente = computed({
  get: () =>
    esCrearReceta()
      ? (paciente.value?.signos_vitales?.oxigenacion?.toString() ?? '')
      : (receta.value?.receta_principales.oxigenacion?.toString() ?? ''),
  set: (value: string) => {
    if (esCrearReceta() && paciente.value?.signos_vitales) {
      paciente.value.signos_vitales.oxigenacion = Number(value) || 0;
    }
  },
});

const padecimientoPaciente = computed({
  get: () =>
    esCrearReceta() ? padecimiento.value : (receta.value?.receta_principales.padecimiento ?? ''),
  set: (value: string) => {
    if (esCrearReceta()) {
      padecimiento.value = value;
    }
  },
});

const fecha = computed(() =>
  esCrearReceta()
    ? generarFecha()
    : (formatearFecha(String(receta.value?.receta_principales.fecha_expedicion)) ?? ''),
);

onMounted(async () => {
  if (esCrearReceta()) {
    await obtenerDatosMedico();
    if (route.query.id) {
      await obtenerPaciente(String(route.query.id));
    }
  } else {
    if (route.query.id) await obtenerReceta(String(route.query.id));
    if (receta.value?.medicamentos) {
      medicamentosSeleccionados.value.push(...receta.value.medicamentos);
    }
  }
});
</script>
