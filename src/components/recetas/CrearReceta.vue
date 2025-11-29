<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />
    <h1 class="text-3xl">Receta Medica</h1>
    <article
      class="flex-1 flex flex-col bg-[#E8F2FB] rounded-2xl p-10 items-centers gap-5 drop-shadow-xl drop-shadow-[#BCDAEE] overflow-y-auto custom-scrollbar"
    >
      <img src="@/assets/images/logoMedicina.png" alt="" class="absolute w-24" />

      <header class="text-center">
        <h2 class="text-2xl">Receta Médica</h2>
        <p>Dr. {{ esCrearReceta() ? medico.nombre : receta?.medico.nombre }}</p>
        <p>Cédula Profesional: {{ esCrearReceta() ? medico.cedula : receta?.medico.cedula }}</p>
      </header>

      <section class="flex gap-3" v-if="paciente || receta">
        <div class="flex-1">
          <h2 class="text-xl font-bold">Paciente</h2>
          <div class="flex flex-row gap-1 flex-1 max-w-[600px]">
            <p>
              <strong>Nombre:</strong>
            </p>
            <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{ nombrePaciente }}</label>
          </div>
          <div class="flex gap-2 max-w-[600px] my-2">
            <div class="flex flex-row gap-1 flex-1 max-w-[600px]">
              <p>
                <strong>Edad:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{ edadPaciente }}</label>
            </div>

            <div class="flex flex-row gap-1 flex-1 max-w-[600px]">
              <p>
                <strong>Peso:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{
                `${pesoPaciente} kg`
              }}</label>
            </div>

            <div class="flex flex-row gap-1 flex-1 max-w-[600px]">
              <p>
                <strong>Estatura:</strong>
              </p>
              <label class="bg-blue-inputs rounded-lg px-2 flex-1">{{
                `${estaturaPaciente} cm`
              }}</label>
            </div>
          </div>
          <div class="flex gap-1 mt-2 items-center max-w-[600px]">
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
        </div>
        <time :datetime="fecha"><strong>Fecha:</strong> {{ fecha }}</time>
      </section>

      <section class="flex-1">
        <div class="flex items-center gap-3 mb-3">
          <h2 class="text-xl font-bold">Medicamentos</h2>
          <button
            v-if="esCrearReceta()"
            @click="mostrarFormulario = true"
            class="bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white rounded-full p-1.5 flex items-center justify-center transition-colors"
          >
            <Plus :size="20" />
          </button>
        </div>

        <ul class="space-y-2 flex-1">
          <li
            class="flex gap-2 transition-colors w-4/5"
            v-for="(medicamento, index) in medicamentosSeleccionados"
            :key="medicamento.id_producto"
          >
            <p class="bg-blue-inputs px-3 py-2 rounded-xl drop-shadow-md flex-1">
              {{
                `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica}`
              }}
            </p>
            <button
              v-if="esCrearReceta()"
              class="p-2 gap-2 transition-all duration-200 cursor-pointer text-left text-red-400 bg-red-600/10 hover:bg-red-600/30 rounded-xl"
              @click="eliminarMedicamento(index)"
            >
              <Trash2 />
            </button>
          </li>
        </ul>
      </section>

      <footer class="flex items-end text-sm">
        <div class="flex-1">
          <div class="flex gap-1 items-center">
            <MapPin :size="14" />
            <p>{{ esCrearReceta() ? medico.direccion : receta?.medico.direccion }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Mail :size="14" />
            <p>{{ esCrearReceta() ? medico.correo : receta?.medico.nombre }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Phone :size="14" />
            <p>{{ esCrearReceta() ? medico.telefono : receta?.medico.telefono }}</p>
          </div>
        </div>

        <p><strong>Firma del Médico</strong></p>
      </footer>
    </article>

    <AgregarMedicamento
      v-model="mostrarFormulario"
      @agregar="agregarMedicamentos"
      :med-seleccionados="medicamentosSeleccionados"
    />
  </section>
</template>

<script lang="ts" setup>
import { Mail, MapPin, Phone, Plus, Trash2 } from 'lucide-vue-next';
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

const { medico, obtenerDatosMedico } = useMedico();
const { paciente, edad, obtenerPaciente } = usePaciente();
const { medicamentosSeleccionados, agregarMedicamentos, eliminarMedicamento } = useMedicamento();
const { receta, obtenerReceta } = useReceta();

// Capturar la ruta anterior antes de montar el componente
onBeforeMount(() => {
  const from = router.options.history.state.back;
  if (from) {
    rutaAnterior.value = String(from);
    console.log('Ruta anterior:', rutaAnterior.value);
  }
});

const esCrearReceta = (): boolean => {
  return router.options.history.state.back === '/inicio/historialPacientes';
};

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
