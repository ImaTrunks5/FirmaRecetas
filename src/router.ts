import { createRouter, createWebHistory } from 'vue-router';
import { authService } from './services/authService';

import IniciarSesionView from './views/IniciarSesionView.vue';
import RegistrarUsuarioView from './views/RegistrarUsuarioView.vue';
import InterfazDeUsuarioView from './views/InterfazDeUsuarioView.vue';
import VerRecetas from './components/recetas/VerRecetas.vue';
import CrearRecetas from './components/crearRecetas/CrearRecetas.vue';

const routes = [
  { path: '/', name: 'iniciarSesion', component: IniciarSesionView },
  { path: '/registro', name: 'registro', component: RegistrarUsuarioView },
  {
    path: '/inicio',
    name: 'interfazPrincipal',
    component: InterfazDeUsuarioView,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'verRecetas',
        name: 'Ver Recetas',
        component: VerRecetas,
        meta: { requiresAuth: true },
      },
      {
        path: 'crearReceta',
        name: 'Crear Receta',
        component: CrearRecetas,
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

  if ((to.name === 'iniciarSesion' || to.name === 'registro') && autenticado) {
    return next({ name: 'interfazPrincipal' });
  }

  if (to.meta.requiresAuth && !autenticado) {
    return next({ name: 'iniciarSesion' });
  }
  return next();
});
