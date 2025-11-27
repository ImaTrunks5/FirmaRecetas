<template>
  <section class="grow m-10 flex flex-col gap-3">
    <nav class="flex items-center text-[12px] text-black/50">
      <Home :size="20" />
      <ChevronRight :size="20" />
      <p class="bg-black/5 h-5 py-0.5 px-1.5 rounded-md">{{ $route.name }}</p>
    </nav>
    <h1 class="text-3xl">Receta Medica</h1>
    <article
      class="grow flex flex-col bg-[#E8F2FB] rounded-2xl p-10 items-centers gap-5 drop-shadow-xl drop-shadow-[#BCDAEE]"
    >
      <img src="@/assets/images/logoMedicina.png" alt="" class="absolute w-24" />

      <header class="text-center">
        <h2 class="text-2xl">Receta Médica</h2>
        <p>Dr. {{ medico.nombre }}</p>
        <p>Cédula Profesional: {{ medico.cedula }}</p>
      </header>

      <section class="flex gap-3">
        <div class="flex-1">
          <h2 class="text-xl font-bold">Paciente</h2>
          <p class="flex flex-row gap-1 flex-1 max-w-[600px]">
            <strong>Nombre:</strong>
            <input
              type="text"
              placeholder="nombre"
              v-model="contenido.nombre"
              class="w-full bg-blue-inputs rounded-lg pl-2"
            />
          </p>
          <div class="flex gap-2 max-w-[600px] my-2">
            <p class="flex flex-row gap-1 flex-1">
              <strong>Edad:</strong>
              <input
                type="text"
                placeholder="53 años"
                v-model="contenido.edad"
                class="w-full bg-blue-inputs rounded-lg pl-2"
              />
            </p>

            <p class="flex flex-row gap-1 flex-1 rounded-lg pl-2">
              <strong>Peso:</strong>
              <input
                type="text"
                placeholder="70 kg"
                v-model="contenido.peso"
                class="w-full bg-blue-inputs rounded-lg pl-2"
              />
            </p>

            <p class="flex flex-row gap-1 flex-1">
              <strong>Estatura:</strong>
              <input
                type="number"
                placeholder="170 cm"
                v-model="contenido.estatura"
                class="w-full bg-blue-inputs rounded-lg pl-2"
              />
            </p>
          </div>
          <div class="flex gap-1 mt-2 items-center max-w-[600px]">
            <strong class="whitespace-nowrap">Alergias:</strong>
            <textarea
              placeholder="alergias"
              v-model="contenido.alergias"
              class="w-full bg-blue-inputs rounded-lg p-2 resize-none [field-sizing-content] min-h-10"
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
            @click="mostrarFormulario = true"
            class="bg-blue-1 shadow-blue-1 hover:bg-blue-1/50 text-white rounded-full p-1.5 flex items-center justify-center transition-colors"
          >
            <Plus :size="20" />
          </button>
        </div>

        <ul class="space-y-2">
          <li class="flex gap-2" v-for="medicamento in medicamentos" :key="medicamento.id_producto">
            <p>
              {{
                `${medicamento.nombre_medicamento} ${medicamento.concentracion} ${medicamento.forma_farmaceutica} ${medicamento.presentacion}`
              }}
            </p>
          </li>
        </ul>
      </section>

      <footer class="flex items-end text-sm">
        <div class="flex-1">
          <div class="flex gap-1 items-center">
            <MapPin :size="14" />
            <p>{{ medico.direccion }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Mail :size="14" />
            <p>{{ medico.correo }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Phone :size="14" />
            <p>{{ medico.telefono }}</p>
          </div>
        </div>

        <p><strong>Firma del Médico</strong></p>
      </footer>
    </article>

    <AgregarMedicamento v-model="mostrarFormulario" @agregar="agregarMedicamentos" />
  </section>
</template>

<script lang="ts" setup>
import { ChevronRight, Home, Mail, MapPin, Phone, Plus } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
import { generarFecha } from '@/helpers/generarFecha';
import { ref, reactive, onMounted } from 'vue';
import AgregarMedicamento from '@/components/agregarMedicamento/AgregarMedicamento.vue';
import { useMedico } from '@/composables/useMedico';
import type { MedicoFronted } from '@/interfaces/medico.interface';
import type { Medicamento } from '@/interfaces/medicamentos.interface';

// const route = useRoute();
const fecha = ref(generarFecha());
const contenido = reactive({
  nombre: '',
  edad: '',
  peso: '',
  estatura: '',
  alergias: '',
});

const medico = reactive<MedicoFronted>({
  nombre: '',
  cedula: '',
  direccion: '',
  correo: '',
  telefono: '',
});

const medicamentos = ref<Medicamento[]>([]);

const mostrarFormulario = ref(false);

const agregarMedicamentos = (medicamentosAgregados: Medicamento[]) => {
  medicamentos.value = medicamentosAgregados;
};

const { obtenerDatosMedico } = useMedico();

// Cargar los datos cuando el componente se monta
onMounted(async () => {
  const datos = await obtenerDatosMedico();
  Object.assign(medico, datos);
});
</script>
