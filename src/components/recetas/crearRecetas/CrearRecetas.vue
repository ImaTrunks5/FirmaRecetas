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
          <div class="flex gap-5 max-w-[600px] my-2">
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
          <li class="flex gap-2" v-for="(medicamento, index) in medicamentos" :key="index">
            <p>
              {{ medicamento.nombre_medicamento }} {{ medicamento.especificaciones }}
              {{ medicamento.cantidad }}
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

    <AgregarMedicamento v-model="mostrarFormulario" @agregar="agregarMedicamento" />
  </section>
</template>

<script lang="ts" setup>
import { ChevronRight, Home, Mail, MapPin, Phone, Plus } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
import { generarFecha } from '@/composables/generarFecha';
import { ref, reactive, onMounted } from 'vue';
import AgregarMedicamento from '@/components/recetas/crearRecetas/AgregarMedicamento.vue';
import { authService } from '@/model/iniciarSesion/authService';

interface Medicamentos {
  nombre_medicamento: string;
  especificaciones: string;
  cantidad: number;
}

const route = useRoute();
const fecha = ref(generarFecha());
const contenido = reactive({
  nombre: '',
  edad: '',
  peso: '',
  estatura: '',
  alergias: '',
});

const medico = reactive({
  nombre: '',
  cedula: '',
  direccion: '',
  correo: '',
  telefono: '',
});

const medicamentos = ref<Medicamentos[]>([]);

const mostrarFormulario = ref(false);

const agregarMedicamento = (nuevoMed: Medicamentos) => {
  medicamentos.value.push(nuevoMed);
};

// Función para obtener los datos del médico
const obtenerDatosMedico = async () => {
  try {
    // Obtener el id_usuario desde localStorage o el store de autenticación
    const idUsuario = authService.obtenerUsuario()?.id; // Ajusta según tu implementación

    if (!idUsuario) {
      console.error('No se encontró el id_usuario');
      return;
    }

    const response = await fetch(`http://localhost:4000/medico/usuario/${idUsuario}`);

    if (!response.ok) {
      throw new Error('Error al obtener los datos del médico');
    }

    const data = await response.json();

    if (data.success && data.data) {
      // Asignar los datos del médico
      medico.nombre = data.data.nombre_completo;
      medico.cedula = data.data.cedula_profesional;
      medico.telefono = data.data.telefono;

      // Asignar datos del usuario si existen
      if (data.data.usuario) {
        medico.correo = data.data.usuario.email;
      }

      // Nota: direccion no está en el modelo actual, lo dejamos vacío por ahora
      medico.direccion = '';
    }
  } catch (error) {
    console.error('Error al cargar datos del médico:', error);
  }
};

// Cargar los datos cuando el componente se monta
onMounted(() => {
  obtenerDatosMedico();
});
</script>
