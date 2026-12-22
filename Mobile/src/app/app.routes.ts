import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'despertar',
    loadComponent: () => import('./pages/despertar/despertar.page').then((m) => m.DespertarPage),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  // al abrir la app, primero se despierta al servidor
  { path: '', redirectTo: 'despertar', pathMatch: 'full' },
];