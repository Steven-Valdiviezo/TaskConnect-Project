import type { Routes } from '@angular/router';

import { invitadoGuard, rolGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'despertar',
    loadComponent: () => import('./pages/despertar/despertar.page').then((m) => m.DespertarPage),
  },
  {
    path: 'login',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./pages/registro/registro.page').then((m) => m.RegistroPage),
  },
  {
    // sin guardia: también sirve para agregar otra cuenta cuando ya hay una sesión abierta
    path: 'verificar-correo',
    loadComponent: () => import('./pages/verificar-correo/verificar-correo.page').then((m) => m.VerificarCorreoPage),
  },
  {
    path: 'cliente',
    canActivate: [rolGuard('cliente')],
    loadComponent: () => import('./pages/cliente/tabs/cliente-tabs.page').then((m) => m.ClienteTabsPage),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/cliente/dashboard/dashboard.page').then((m) => m.DashboardClientePage),
      },
      {
        path: 'proyectos',
        loadComponent: () => import('./pages/cliente/mis-proyectos/mis-proyectos.page').then((m) => m.MisProyectosPage),
      },
      {
        path: 'proyectos/:id',
        loadComponent: () =>
          import('./pages/cliente/propuestas-proyecto/propuestas-proyecto.page').then((m) => m.PropuestasProyectoPage),
      },
      {
        path: 'publicar',
        loadComponent: () => import('./pages/cliente/publicar/publicar.page').then((m) => m.PublicarProyectoPage),
      },
      {
        path: 'propuestas',
        loadComponent: () => import('./pages/cliente/propuestas/propuestas.page').then((m) => m.PropuestasClientePage),
      },
      {
        path: 'contratos',
        loadComponent: () => import('./pages/contratos/contratos.page').then((m) => m.ContratosPage),
      },
      {
        path: 'mensajes',
        loadComponent: () => import('./pages/mensajes/mensajes.page').then((m) => m.MensajesPage),
      },
      {
        path: 'mensajes/:idUsuario',
        loadComponent: () => import('./pages/chat/chat.page').then((m) => m.ChatPage),
      },
      {
        path: 'pagos',
        loadComponent: () => import('./pages/cliente/pagos/pagos.page').then((m) => m.PagosClientePage),
      },
      {
        path: 'calificaciones',
        loadComponent: () =>
          import('./pages/cliente/calificaciones/calificaciones.page').then((m) => m.CalificacionesPage),
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/perfil/perfil.page').then((m) => m.PerfilPage),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }, // al entrar, el dashboard (como la web)
    ],
  },
  {
    path: 'freelancer',
    canActivate: [rolGuard('freelancer')],
    loadComponent: () => import('./pages/freelancer/tabs/freelancer-tabs.page').then((m) => m.FreelancerTabsPage),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/freelancer/dashboard/dashboard.page').then((m) => m.DashboardFreelancerPage),
      },
      {
        path: 'proyectos',
        loadComponent: () => import('./pages/freelancer/proyectos/proyectos.page').then((m) => m.ProyectosPage),
      },
      {
        // empieza con "proyectos", así que el detalle se abre dentro de esa pestaña
        path: 'proyectos/:id',
        loadComponent: () =>
          import('./pages/freelancer/detalle-proyecto/detalle-proyecto.page').then((m) => m.DetalleProyectoPage),
      },
      {
        path: 'propuestas',
        loadComponent: () =>
          import('./pages/freelancer/mis-propuestas/mis-propuestas.page').then((m) => m.MisPropuestasPage),
      },
      {
        path: 'contratos',
        loadComponent: () => import('./pages/contratos/contratos.page').then((m) => m.ContratosPage),
      },
      {
        path: 'mensajes',
        loadComponent: () => import('./pages/mensajes/mensajes.page').then((m) => m.MensajesPage),
      },
      {
        path: 'mensajes/:idUsuario',
        loadComponent: () => import('./pages/chat/chat.page').then((m) => m.ChatPage),
      },
      {
        path: 'pagos',
        loadComponent: () => import('./pages/freelancer/pagos/pagos.page').then((m) => m.PagosFreelancerPage),
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/perfil/perfil.page').then((m) => m.PerfilPage),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }, // al entrar, el dashboard (como la web)
    ],
  },
  { path: '', redirectTo: 'despertar', pathMatch: 'full' },
  { path: '**', redirectTo: 'despertar' }, // cualquier ruta desconocida vuelve al inicio
];
