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
        <p>Dr. {{ 'nombre del doctor' }}</p>
        <p>Cédula Profesional:{{ '1234567' }}</p>
      </header>
      <section class="flex">
        <div class="grow">
          <h2 class="text-xl font-bold">Paciente</h2>
          <p><strong>Nombre: </strong> {{ 'nombre' }}</p>
          <div class="flex gap-5">
            <p><strong>Edad:</strong> {{ 'edad' }}</p>
            <p><strong>Peso:</strong> {{ 'peso' }}</p>
            <p><strong>Estatura:</strong> {{ 'estatura' }}</p>
          </div>
          <p><strong>Alergias:</strong> {{ 'alergias' }}</p>
        </div>
        <time datetime="2025-11-16"><strong>Fecha:</strong> {{ '16/11/2025' }}</time>
      </section>
      <section class="grow">
        <h2 class="text-xl font-bold">Medicamentos</h2>
        <ul>
          <li class="flex gap-2">
            <strong>
              {{ 'Medicamento' }}
            </strong>
            <p>{{ 'Dosis' }}</p>
          </li>
        </ul>
      </section>
      <footer class="flex items-end text-sm">
        <div class="grow">
          <div class="flex gap-1 items-center">
            <MapPin :size="14" />
            <p>{{ 'direccion' }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Mail :size="14" />
            <p>{{ 'correo' }}</p>
          </div>
          <div class="flex gap-1 items-center">
            <Phone :size="14" />
            <p>{{ 'telefono' }}</p>
          </div>
        </div>

        <p><strong>Firma del Médico</strong></p>
      </footer>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { ChevronRight, Home, Mail, MapPin, Phone } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
const route = useRoute();
</script>
