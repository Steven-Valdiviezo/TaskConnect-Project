import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Contrato } from '../../models/contrato.model';
import type { Pago } from '../../models/pago.model';
import { RespuestaInvalidaError } from '../utils/errores';

import { ContratoService } from './contrato.service';

// Un contrato con su pago (null si todavía no se registró)
export interface FilaPagoContrato {
  contrato: Contrato;
  pago: Pago | null;
}

// Pagos SIMULADOS, igual que la web: no hay pasarela real; los triggers calculan comisión e IVA
@Injectable({ providedIn: 'root' })
export class PagoService {
  private readonly http = inject(HttpClient);
  private readonly contratosSrv = inject(ContratoService);
  private readonly baseUrl = `${environment.apiUrl}/pagos`;

  // GET /api/pagos/contrato/:id — un 404 significa "todavía sin pago"
  async deContrato(idContrato: number): Promise<Pago | null> {
    try {
      const r = await firstValueFrom(this.http.get<{ pago?: Pago }>(`${this.baseUrl}/contrato/${idContrato}`));
      return r?.pago?.id_pago ? r.pago : null;
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) return null;
      throw e;
    }
  }

  // Cada contrato PROPIO (de /contratos/mios) con su pago, como hace la web
  async filasDeMisContratos(): Promise<FilaPagoContrato[]> {
    const contratos = await this.contratosSrv.mios();
    return Promise.all(
      contratos.map(async (contrato) => ({ contrato, pago: await this.deContrato(contrato.id_contrato) })),
    );
  }

  // POST /api/pagos — no se reintenta automáticamente (es un POST)
  async registrar(datos: { id_contrato: number; id_metodo_pago: number; monto: number }): Promise<Pago> {
    const r = await firstValueFrom(this.http.post<{ pago?: Pago }>(this.baseUrl, datos));
    if (!r?.pago?.id_pago) throw new RespuestaInvalidaError('POST /pagos sin pago');
    return r.pago;
  }

  // PATCH /api/pagos/:id/marcar-pagado — solo el cliente dueño del contrato
  async marcarPagado(id: number): Promise<Pago> {
    const r = await firstValueFrom(this.http.patch<{ pago?: Pago }>(`${this.baseUrl}/${id}/marcar-pagado`, {}));
    if (!r?.pago?.id_pago) throw new RespuestaInvalidaError('PATCH /pagos/:id/marcar-pagado sin pago');
    return r.pago;
  }
}
