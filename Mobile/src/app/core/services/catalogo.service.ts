import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Categoria, MetodoPago, Profesion } from '../../models/catalogo.model';
import { exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);

  // GET /api/categorias (pública)
  async categorias(): Promise<Categoria[]> {
    const r = await firstValueFrom(this.http.get<{ categorias?: Categoria[] }>(`${environment.apiUrl}/categorias`));
    return exigirLista(r?.categorias, 'GET /categorias');
  }

  // GET /api/metodos-pago (pública)
  async metodosPago(): Promise<MetodoPago[]> {
    const r = await firstValueFrom(this.http.get<{ metodos?: MetodoPago[] }>(`${environment.apiUrl}/metodos-pago`));
    return exigirLista(r?.metodos, 'GET /metodos-pago');
  }

  // GET /api/configuracion: tarifa de IVA vigente (si no llega, 15% como el backend)
  async tarifaIva(): Promise<number> {
    const r = await firstValueFrom(this.http.get<{ tarifa_iva?: number }>(`${environment.apiUrl}/configuracion`));
    const tarifa = Number(r?.tarifa_iva);
    return Number.isFinite(tarifa) ? tarifa : 0.15;
  }

  // GET /api/profesiones (pública; la usan el registro y el perfil del freelancer)
  async profesiones(): Promise<Profesion[]> {
    const r = await firstValueFrom(this.http.get<{ profesiones?: Profesion[] }>(`${environment.apiUrl}/profesiones`));
    return exigirLista(r?.profesiones, 'GET /profesiones');
  }
}
