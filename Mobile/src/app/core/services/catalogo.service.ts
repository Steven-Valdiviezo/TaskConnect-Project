import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Categoria } from '../../models/catalogo.model';
import { exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);

  // GET /api/categorias (pública)
  async categorias(): Promise<Categoria[]> {
    const r = await firstValueFrom(this.http.get<{ categorias?: Categoria[] }>(`${environment.apiUrl}/categorias`));
    return exigirLista(r?.categorias, 'GET /categorias');
  }
}