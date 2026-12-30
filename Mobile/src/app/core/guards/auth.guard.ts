// Estas guardias solo organizan la navegación de la app.
// La autorización REAL la hace el backend en cada petición (JWT + permitirRoles + dueño del recurso).
import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

import type { RolUsuario } from '../../models/usuario.model';
import { AuthService } from '../services/auth.service';
import { SesionService } from '../services/sesion.service';

// Pantallas de un rol: sin sesión -> login; con otro rol -> su propia pantalla de inicio
export const rolGuard =
  (rol: RolUsuario): CanActivateFn =>
  async () => {
    const sesion = inject(SesionService);
    const auth = inject(AuthService);
    const router = inject(Router);

    await sesion.asegurarCargada();
    if (!sesion.estaAutenticado()) return router.parseUrl('/login');
    return sesion.rol() === rol ? true : router.parseUrl(auth.rutaInicio());
  };

// Pantalla de login: si ya hay sesión vigente, no tiene sentido mostrarla
export const invitadoGuard: CanActivateFn = async () => {
  const sesion = inject(SesionService);
  const auth = inject(AuthService);
  const router = inject(Router);

  await sesion.asegurarCargada();
  return sesion.estaAutenticado() ? router.parseUrl(auth.rutaInicio()) : true;
};
