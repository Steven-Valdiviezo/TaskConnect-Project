import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Mensaje } from '../../models/mensaje.model';
import { RespuestaInvalidaError, exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class MensajeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/mensajes`;

  // GET /api/mensajes/conversacion/:idUsuario (siempre entre el usuario del token y otra persona)
  async conversacion(idUsuario: number): Promise<Mensaje[]> {
    const r = await firstValueFrom(
      this.http.get<{ conversacion?: Mensaje[] }>(`${this.baseUrl}/conversacion/${idUsuario}`),
    );
    return exigirLista(r?.conversacion, 'GET /mensajes/conversacion');
  }

  // POST /api/mensajes — el trigger exige un contrato activo entre los dos (no se reintenta)
  async enviar(destinatario: number, contenido: string): Promise<Mensaje> {
    const r = await firstValueFrom(this.http.post<{ datos?: Mensaje }>(this.baseUrl, { destinatario, contenido }));
    if (!r?.datos?.id_mensaje) throw new RespuestaInvalidaError('POST /mensajes sin mensaje');
    return r.datos;
  }

  // PATCH /api/mensajes/:id/leido — solo el destinatario puede marcarlo
  async marcarLeido(id: number): Promise<void> {
    await firstValueFrom(this.http.patch(`${this.baseUrl}/${id}/leido`, {}));
  }
}
