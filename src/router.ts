import { createRouter, createWebHistory } from 'vue-router';
import { authService } from './services/authService';

import IniciarSesionView from './views/IniciarSesionView.vue';
import RegistrarUsuarioView from './views/RegistrarUsuarioView.vue';
import RecuperarContrasenaView from './views/RecuperarContrasenaView.vue';
import InterfazDeUsuarioView from './views/InterfazDeUsuarioView.vue';
import PacientesVIew from './views/PacientesVIew.vue';
import HistorialRecetas from './components/recetas/HistorialRecetas.vue';
import CrearReceta from './components/recetas/CrearReceta.vue';

const routes = [
  { path: '/', name: 'iniciarSesion', component: IniciarSesionView },
  { path: '/registro', name: 'registro', component: RegistrarUsuarioView },
  {
    path: '/recuperar-contrasena',
    name: 'recuperarContrasena',
    component: RecuperarContrasenaView,
  },
  {
    path: '/recuperar-contrasena/:token',
    name: 'recuperarContrasenaToken',
    component: RecuperarContrasenaView,
  },
  {
    path: '/inicio',
    name: 'interfazPrincipal',
    component: InterfazDeUsuarioView,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'historialPacientes',
        name: 'Pacientes',
        component: PacientesVIew,
        meta: { requiresAuth: true },
      },
      {
        path: 'historialRecetas',
        name: 'Recetas',
        component: HistorialRecetas,
        meta: { requiresAuth: true },
      },
      {
        path: 'crearReceta',
        name: 'Crear Receta',
        component: CrearReceta,
        meta: { requiresAuth: true },
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const autenticado = authService.estaAutenticado();

  if (
    (to.name === 'iniciarSesion' ||
      to.name === 'registro' ||
      to.name === 'recuperarContrasena' ||
      to.name === 'recuperarContrasenaToken') &&
    autenticado
  ) {
    return next({ name: 'interfazPrincipal' });
  }

  if (to.meta.requiresAuth && !autenticado) {
    return next({ name: 'iniciarSesion' });
  }
  return next();
});
