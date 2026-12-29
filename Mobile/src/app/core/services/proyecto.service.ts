import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { NuevoProyecto, Proyecto } from '../../models/proyecto.model';
import { RespuestaInvalidaError, exigirLista } from '../utils/errores';

export interface FiltrosProyectos {
  id_categoria?: number | null;
  presupuesto_min?: number | null;
  presupuesto_max?: number | null;
}

@Injectable({ providedIn: 'root' })
export class ProyectoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/proyectos`;

  // GET /api/proyectos con filtros opcionales; el backend vuelve a validarlos (ListarProyectos)
  async listar(filtros: FiltrosProyectos = {}): Promise<Proyecto[]> {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== null && valor !== undefined) params = params.set(clave, String(valor));
    }
    const r = await firstValueFrom(this.http.get<{ proyectos?: Proyecto[] }>(this.baseUrl, { params }));
    return exigirLista(r?.proyectos, 'GET /proyectos');
  }

  // GET /api/proyectos/:id
  async obtener(id: number): Promise<Proyecto> {
    const r = await firstValueFrom(this.http.get<{ proyecto?: Proyecto }>(`${this.baseUrl}/${id}`));
    if (!r?.proyecto?.id_proyecto) throw new RespuestaInvalidaError('GET /proyectos/:id sin proyecto');
    return r.proyecto;
  }
  
  // GET /api/proyectos/mios (solo cliente; el backend filtra por el id_cliente del token)
  async mios(): Promise<Proyecto[]> {
    const r = await firstValueFrom(this.http.get<{ proyectos?: Proyecto[] }>(`${this.baseUrl}/mios`));
    return exigirLista(r?.proyectos, 'GET /proyectos/mios');
  }

  // POST /api/proyectos (solo cliente; el DTO del backend vuelve a validar todo)
  async crear(datos: NuevoProyecto): Promise<Proyecto> {
    const r = await firstValueFrom(this.http.post<{ proyecto?: Proyecto }>(this.baseUrl, datos));
    if (!r?.proyecto?.id_proyecto) throw new RespuestaInvalidaError('POST /proyectos sin proyecto');
    return r.proyecto;
  }

  // PATCH /api/proyectos/:id/cancelar (solo el dueño; cancela proyecto, contrato y propuestas en una transacción)
  async cancelar(id: number): Promise<void> {
    await firstValueFrom(this.http.patch(`${this.baseUrl}/${id}/cancelar`, {}));
  }
}