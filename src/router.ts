import { createRouter, createWebHistory } from 'vue-router';

import IniciarSesionView from './views/IniciarSesionView.vue';
import RegistrarUsuarioView from './views/RegistrarUsuarioView.vue';
import InterfazDeUsuarioView from './views/InterfazDeUsuarioView.vue';
import VerRecetas from './components/recetas/VerRecetas.vue';
const routes = [
  { path: '/', name: 'iniciarSesion', component: IniciarSesionView },
  { path: '/registro', name: 'registro', component: RegistrarUsuarioView },
  {
    path: '/inicio',
    name: 'interfazPrincipal',
    component: InterfazDeUsuarioView,
    children: [
      {
        path: 'recetas',
        component: VerRecetas,
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
