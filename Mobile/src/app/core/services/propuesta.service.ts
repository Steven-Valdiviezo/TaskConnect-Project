import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Propuesta } from '../../models/propuesta.model';
import { RespuestaInvalidaError, exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class PropuestaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/propuestas`;

  // GET /api/propuestas/mias/enviadas (solo freelancer)
  async misEnviadas(): Promise<Propuesta[]> {
    const r = await firstValueFrom(this.http.get<{ propuestas?: Propuesta[] }>(`${this.baseUrl}/mias/enviadas`));
    return exigirLista(r?.propuestas, 'GET /propuestas/mias/enviadas');
  }

  // POST /api/propuestas — NO se reintenta automáticamente (podría duplicarse)
  async enviar(datos: { id_proyecto: number; mensaje: string; monto_propuesto: number }): Promise<Propuesta> {
    const r = await firstValueFrom(this.http.post<{ propuesta?: Propuesta }>(this.baseUrl, datos));
    if (!r?.propuesta?.id_propuesta) throw new RespuestaInvalidaError('POST /propuestas sin propuesta');
    return r.propuesta;
  }

  // DELETE /api/propuestas/:id — retirar (el backend comprueba que sea tuya y que no esté aceptada)
  async retirar(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.baseUrl}/${id}`));
  }

  // GET /api/propuestas/mias/recibidas (solo cliente). Se usa en lugar de /propuestas/proyecto/:id
  // porque este sí filtra por el dueño en el servidor (ese otro es un hallazgo pendiente del backend)
  async recibidas(): Promise<Propuesta[]> {
    const r = await firstValueFrom(this.http.get<{ propuestas?: Propuesta[] }>(`${this.baseUrl}/mias/recibidas`));
    return exigirLista(r?.propuestas, 'GET /propuestas/mias/recibidas');
  }

  // PATCH /api/propuestas/:id/rechazar (solo el cliente dueño y si sigue pendiente)
  async rechazar(id: number): Promise<Propuesta> {
    const r = await firstValueFrom(this.http.patch<{ propuesta?: Propuesta }>(`${this.baseUrl}/${id}/rechazar`, {}));
    if (!r?.propuesta?.id_propuesta) throw new RespuestaInvalidaError('PATCH /propuestas/:id/rechazar sin propuesta');
    return r.propuesta;
  }
}
