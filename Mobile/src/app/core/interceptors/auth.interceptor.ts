// Igual que el de la web, pero solo agrega el token a peticiones hacia NUESTRA API
import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { SesionService } from '../services/sesion.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(SesionService).token();

  // El login y su verificación no llevan token: así, si alguien toca un enlace viejo con una sesión abierta,
  // el 401 de "enlace ya utilizado" no cierra esa sesión (el interceptor de errores solo cierra si hubo token)
  const esLogin = req.url.startsWith(`${environment.apiUrl}/usuarios/login`);
  if (!token || esLogin || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
