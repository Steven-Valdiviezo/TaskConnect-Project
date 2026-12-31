import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  // El login no lleva token: un enlace vencido no debe cerrar otra sesión abierta
  if (!token || req.url.includes('/usuarios/login')) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error) => {
      // 401 con token: la sesión venció o desactivaron la cuenta
      if (error instanceof HttpErrorResponse && error.status === 401 && auth.token() === token) {
        auth.cerrarSesion();
        router.navigateByUrl('/login');
      }
      return throwError(() => error);
    }),
  );
};