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
    path: 'cliente',
    canActivate: [rolGuard('cliente')],
    loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  {
    path: 'freelancer',
    canActivate: [rolGuard('freelancer')],
    loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  { path: '', redirectTo: 'despertar', pathMatch: 'full' },
  { path: '**', redirectTo: 'despertar' }, // cualquier ruta desconocida vuelve al inicio
];