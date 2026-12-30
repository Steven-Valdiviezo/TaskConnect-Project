import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Contrato } from '../../models/contrato.model';
import { RespuestaInvalidaError, exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class ContratoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/contratos`;

  // GET /api/contratos/mios (cliente o freelancer: cada uno ve solo los suyos)
  async mios(): Promise<Contrato[]> {
    const r = await firstValueFrom(this.http.get<{ contratos?: Contrato[] }>(`${this.baseUrl}/mios`));
    return exigirLista(r?.contratos, 'GET /contratos/mios');
  }

  // POST /api/contratos/aceptar/:id — genera el contrato. Los triggers pasan el proyecto a
  // 'ejecucion' y rechazan las demás propuestas. No se reintenta automáticamente (es un POST).
  async aceptarPropuesta(idPropuesta: number): Promise<Contrato> {
    const r = await firstValueFrom(
      this.http.post<{ contrato?: Contrato }>(`${this.baseUrl}/aceptar/${idPropuesta}`, {}),
    );
    if (!r?.contrato?.id_contrato) throw new RespuestaInvalidaError('POST /contratos/aceptar sin contrato');
    return r.contrato;
  }

  // PATCH /api/contratos/:id/completar — el trigger pasa el proyecto a 'finalizado'
  async completar(id: number): Promise<Contrato> {
    const r = await firstValueFrom(this.http.patch<{ contrato?: Contrato }>(`${this.baseUrl}/${id}/completar`, {}));
    if (!r?.contrato?.id_contrato) throw new RespuestaInvalidaError('PATCH /contratos/:id/completar sin contrato');
    return r.contrato;
  }

  // PATCH /api/contratos/:id/cancelar — el trigger vuelve a abrir el proyecto
  async cancelar(id: number): Promise<void> {
    await firstValueFrom(this.http.patch(`${this.baseUrl}/${id}/cancelar`, {}));
  }
}
