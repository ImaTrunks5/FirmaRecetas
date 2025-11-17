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
      <option :value="RolUsuario.Medico">Medico</option>
      <option :value="RolUsuario.Farmacia">Farmacia</option>
      <!-- <option :value="RolUsuario.Admin">Admin</option> -->
    </select>
  </div>

  <div class="flex flex-col gap-5">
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
        placeholder="cedula profesional"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia)"
    >
      <BookUser :size="18" />
      <input
        v-model="registroForm.razonSocial"
        type="text"
        placeholder="razon social"
        class="grow py-1 focus:outline-0"
      />
    </div>

    <div
      class="bg-white/70 flex items-center gap-2 px-4 rounded-xl"
      v-if="alternarMyF(RolUsuario.Farmacia) || alternarMyF(RolUsuario.Medico)"
    >
      <TextInitial :size="18" />
      <input
        v-model="registroForm.rfc"
        type="text"
        placeholder="rfc"
        maxlength="13"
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
        placeholder="numero de licencia sanitaria"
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
        placeholder="telefono"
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
        :type="mostrarContrasena ? 'text' : 'password'"
        placeholder="contraseña para firma digital"
        class="grow py-1 focus:outline-0"
      />
      <button @click="alternarContrasena">
        <Eye v-if="mostrarContrasena" :size="18" />
        <EyeOff v-else :size="18" />
      </button>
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

import { reactive, ref } from 'vue';

enum RolUsuario {
  Medico = 'M',
  Farmacia = 'F',
  Admin = 'A',
  Paciente = '',
}

const mostrarContrasena = ref(false);
const rolUsuario = ref<RolUsuario>(RolUsuario.Paciente);

const registroForm = reactive({
  correo: '',
  contrasena: '',
  razonSocial: '',
  telefono: '',
  rfc: '',
  numLicenciaSanitaria: '',
  responsableSanitario: '',
  nombre: '',
  apellidoP: '',
  apellidoM: '',
  cedulaProfesional: '',
  contrasenaFirma: '',
});

const alternarMyF = (rol: RolUsuario) => rolUsuario.value === rol;
const alternarContrasena = () => (mostrarContrasena.value = !mostrarContrasena.value);

defineExpose({
  registroForm,
  rolUsuario,
});
</script>
