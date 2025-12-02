<template>
  <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
    <AtSign :size="18" />
    <input
      v-model="registroForm.correo"
      type="email"
      placeholder="correo electrónico"
      class="grow py-1 focus:outline-0"
    />
  </div>

  <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
    <KeyRound :size="18" />
    <input
      v-model="registroForm.contrasena"
      :type="mostrarContrasena ? 'text' : 'password'"
      placeholder="contraseña"
      class="grow py-1 focus:outline-0"
    />
    <button @click="alternarContrasena">
      <Eye v-if="mostrarContrasena" :size="18" />
      <EyeOff v-else :size="18" />
    </button>
  </div>

  <div class="bg-white/70 flex items-center gap-2 px-4 rounded-xl">
    <label for="tipoUsuario" class="py-1">Crear perfil como:</label>
    <select
      name="tipoUsuario"
      id="tipoUsuario"
      class="border rounded-xl px-4 text-xs py-1 bg-[#D4D4D4]/50 border-[#D4D4D4]/50"
      v-model="rolUsuario"
    >
      <option value="">Tipo de Perfil</option>
      <option :value="RolUsuario.Medico">Médico</option>
      <option :value="RolUsuario.Farmacia">Farmacia</option>
      <option :value="RolUsuario.Paciente">Paciente</option>
    </select>
  </div>

  <div class="flex flex-col gap-5">
    <!-- Campos para Médico -->
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Medico)"
    >
      <User :size="18" />
      <input
        v-model="registroForm.nombre"
        type="text"
        placeholder="nombre"
        class="grow py-1 focus:outline-0"
      />
    </div>
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Medico)"
    >
      <User :size="18" />
      <input
        v-model="registroForm.apellidoP"
        type="text"
        placeholder="apellido paterno"
        class="grow py-1 focus:outline-0"
      />
    </div>
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Medico)"
    >
      <User :size="18" />
      <input
        v-model="registroForm.apellidoM"
        type="text"
        placeholder="apellido materno"
        class="grow py-1 focus:outline-0"
      />
    </div>
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Medico)"
    >
      <IdCard :size="18" />
      <input
        v-model="registroForm.cedulaProfesional"
        type="text"
        maxlength="10"
        placeholder="cédula profesional (10 dígitos)"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <!-- Campos para Farmacia -->
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia)"
    >
      <BookUser :size="18" />
      <input
        v-model="registroForm.razonSocial"
        type="text"
        placeholder="razón social"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <!-- Campos compartidos Médico y Farmacia -->
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia) || alternarMyF(RolUsuario.Medico)"
    >
      <TextInitial :size="18" />
      <input
        v-model="registroForm.rfc"
        type="text"
        placeholder="RFC (12 caracteres)"
        maxlength="12"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia)"
    >
      <IdCard :size="18" />
      <input
        v-model="registroForm.numLicenciaSanitaria"
        type="text"
        placeholder="número de licencia sanitaria"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia)"
    >
      <UserStar :size="18" />
      <input
        v-model="registroForm.responsableSanitario"
        type="text"
        placeholder="nombre del responsable sanitario"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia) || alternarMyF(RolUsuario.Medico)"
    >
      <Phone :size="18" />
      <input
        v-model="registroForm.telefono"
        type="tel"
        placeholder="teléfono"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia) || alternarMyF(RolUsuario.Medico)"
    >
      <KeyRound :size="18" />
      <input
        v-model="registroForm.contrasenaFirma"
        :type="mostrarContrasenaFirma ? 'text' : 'password'"
        placeholder="contraseña para firma digital"
        class="grow py-1 focus:outline-0"
      />
      <button @click="alternarContrasenaFirma">
        <Eye v-if="mostrarContrasenaFirma" :size="18" />
        <EyeOff v-else :size="18" />
      </button>
    </div>

    <!-- Campo para Paciente -->
    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Paciente)"
    >
      <IdCard :size="18" />
      <input
        v-model="registroForm.curp"
        type="text"
        maxlength="18"
        placeholder="CURP (18 caracteres)"
        class="grow py-1 focus:outline-0"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AtSign,
  KeyRound,
  Eye,
  EyeOff,
  Phone,
  User,
  IdCard,
  TextInitial,
  BookUser,
  UserStar,
} from 'lucide-vue-next';

import { ref } from 'vue';
import { useRegistro } from '@/composables/useRegistro';
import { RolUsuario } from '@/interfaces/registro.interface';

const { registroForm, rolUsuario } = useRegistro();

const mostrarContrasena = ref(false);
const mostrarContrasenaFirma = ref(false);

const alternarMyF = (rol: RolUsuario) => rolUsuario.value === rol;
const alternarContrasena = () => (mostrarContrasena.value = !mostrarContrasena.value);
const alternarContrasenaFirma = () =>
  (mostrarContrasenaFirma.value = !mostrarContrasenaFirma.value);
</script>
