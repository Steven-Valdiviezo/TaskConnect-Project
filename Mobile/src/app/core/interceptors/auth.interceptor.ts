// Igual que el de la web, pero solo agrega el token a peticiones hacia NUESTRA API
import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { SesionService } from '../services/sesion.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(SesionService).token();

  // sin token, o si la URL no es de nuestro backend, la petición sale tal cual
  if (!token || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};