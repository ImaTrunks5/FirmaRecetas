import { createRouter, createWebHistory } from 'vue-router';
import { authService } from './services/authService';

import IniciarSesionView from './views/IniciarSesionView.vue';
import RegistrarUsuarioView from './views/RegistrarUsuarioView.vue';
import RecuperarContrasenaView from './views/RecuperarContrasenaView.vue';
import InterfazDeUsuarioView from './views/InterfazDeUsuarioView.vue';
import PacientesVIew from './views/PacientesVIew.vue';
import HistorialRecetas from './components/recetas/HistorialRecetas.vue';
import CrearReceta from './components/recetas/CrearReceta.vue';
import InventarioExistente from './components/inventario/InventarioExistente.vue';
import VerificarReceta from './components/recetas/VerificarReceta.vue';
import DespacharReceta from './components/recetas/DespacharReceta.vue';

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
        meta: { requiresAuth: true, roles: ['M'] },
      },
      {
        path: 'historialRecetas',
        name: 'Recetas',
        component: HistorialRecetas,
        meta: { requiresAuth: true, roles: ['M', 'P'] },
      },
      {
        path: 'crearReceta',
        name: 'Crear Receta',
        component: CrearReceta,
        meta: { requiresAuth: true, roles: ['M', 'P', 'F'] },
      },
      {
        path: 'verRecetas',
        name: 'Ver Receta',
        component: CrearReceta,
        meta: { requiresAuth: true, roles: ['M', 'P', 'F'] },
      },
      {
        path: 'verificarSurtirReceta',
        name: 'Verificar y Surtir Receta',
        component: CrearReceta,
        meta: { requiresAuth: true, roles: ['M', 'P', 'F'] },
      },
      {
        path: 'inventario',
        name: 'Inventario',
        component: InventarioExistente,
        meta: { requiresAuth: true, roles: ['F'] },
      },
      {
        path: 'verificarReceta',
        name: 'Verificar Receta',
        component: VerificarReceta,
        meta: { requiresAuth: true, roles: ['F'] },
      },
      {
        path: 'despacharReceta',
        name: 'Despachar Receta',
        component: DespacharReceta,
        meta: { requiresAuth: true, roles: ['F'] },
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
  const usuario = authService.obtenerUsuario();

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

  // Verificar si la ruta tiene restricción de roles
  if (to.meta.roles && usuario) {
    const roles = to.meta.roles as string[];
    if (!roles.includes(usuario.rol)) {
      // Redirigir según el rol del usuario
      if (usuario.rol === 'F') {
        return next({ name: 'Inventario' });
      } else if (usuario.rol === 'P') {
        return next({ name: 'Recetas' });
      } else if (usuario.rol === 'M') {
        return next({ name: 'Pacientes' });
      }
      return next({ name: 'interfazPrincipal' });
    }
  }

  return next();
});
