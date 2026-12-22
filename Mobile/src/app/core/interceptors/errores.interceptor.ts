import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TimeoutError, catchError, retry, throwError, timeout, timer } from 'rxjs';

import { environment } from '../../../environments/environment';
import { SesionService } from '../services/sesion.service';

// Permite que una petición concreta pida más tiempo (lo usará la pantalla "despertando")
export const TIEMPO_ESPERA = new HttpContextToken<number>(() => environment.timeoutMs);
// Permite que una petición concreta use otra cantidad de reintentos (la pantalla "despertando" usa 0)
export const REINTENTOS = new HttpContextToken<number>(() => environment.reintentos);

// Fallas en las que vale la pena reintentar: sin red, servidor caído o despertando, o demasiada demora
function esFallaDeRed(error: unknown): boolean {
  if (error instanceof TimeoutError) return true;
  return error instanceof HttpErrorResponse && [0, 502, 503, 504].includes(error.status);
}

export const erroresInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const esGet = req.method === 'GET';

  return next(req).pipe(
    // cada intento tiene su propio límite de tiempo
    timeout(req.context.get(TIEMPO_ESPERA)),

    // solo los GET se reintentan; POST/PATCH/DELETE no, porque podrían duplicar datos
    retry({
      count: esGet ? req.context.get(REINTENTOS) : 0,
      delay: (error, intento) =>
        esFallaDeRed(error) ? timer(1500 * intento) : throwError(() => error)
    }),

    catchError((error) => {
      // 401 con token = la sesión venció o el token no es válido
      // (un 401 sin token, por ejemplo "Credenciales inválidas" en el login, no cierra nada)
      if (error instanceof HttpErrorResponse && error.status === 401 && req.headers.has('Authorization')) {
        void sesion.cerrar();
        router.navigateByUrl('/login', { replaceUrl: true }); // la ruta /login se crea en la fase 2
      }
      return throwError(() => error);
    })
  );
};