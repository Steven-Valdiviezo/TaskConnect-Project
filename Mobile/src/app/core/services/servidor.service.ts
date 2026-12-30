import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { REINTENTOS, TIEMPO_ESPERA } from '../interceptors/errores.interceptor';
import { RespuestaInvalidaError } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);

  // GET /api/categorias: es pública y liviana, y despierta a la vez a Render y a la base de datos
  async despertar(): Promise<void> {
    const contexto = new HttpContext()
      .set(TIEMPO_ESPERA, environment.maxEsperaServidorMs) // un solo intento largo
      .set(REINTENTOS, 0);

    const respuesta = await firstValueFrom(
      this.http.get<{ categorias?: unknown }>(`${environment.apiUrl}/categorias`, { context: contexto }),
    );

    // Si no viene la lista esperada, no se da por buena la respuesta
    if (!Array.isArray(respuesta?.categorias)) {
      throw new RespuestaInvalidaError('GET /categorias no devolvió una lista');
    }
  }
}
