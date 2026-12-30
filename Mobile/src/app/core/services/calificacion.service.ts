import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Calificacion } from '../../models/calificacion.model';
import { RespuestaInvalidaError, exigirLista } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class CalificacionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/calificaciones`;

  // POST /api/calificaciones (solo cliente; contrato completado; una por contrato)
  async registrar(datos: { id_contrato: number; puntuacion: number; comentario?: string }): Promise<Calificacion> {
    const r = await firstValueFrom(this.http.post<{ calificacion?: Calificacion }>(this.baseUrl, datos));
    if (!r?.calificacion?.id_calificacion) throw new RespuestaInvalidaError('POST /calificaciones sin calificación');
    return r.calificacion;
  }

  // GET /api/calificaciones/mias/emitidas
  async misEmitidas(): Promise<Calificacion[]> {
    const r = await firstValueFrom(this.http.get<{ calificaciones?: Calificacion[] }>(`${this.baseUrl}/mias/emitidas`));
    return exigirLista(r?.calificaciones, 'GET /calificaciones/mias/emitidas');
  }

  // GET /api/calificaciones/reputacion/:idFreelancer (la calcula fn_calcular_reputacion en la BD)
  async reputacionDe(idFreelancer: number): Promise<number> {
    const r = await firstValueFrom(
      this.http.get<{ reputacion?: number }>(`${this.baseUrl}/reputacion/${idFreelancer}`),
    );
    return Number(r?.reputacion) || 0;
  }

  // GET /api/calificaciones/usuario/:idUsuario (reseñas que recibió un freelancer, con el nombre de quien califica)
  async recibidasPor(idUsuario: number): Promise<(Calificacion & { nombre_calificador?: string })[]> {
    const r = await firstValueFrom(
      this.http.get<{ calificaciones?: (Calificacion & { nombre_calificador?: string })[] }>(
        `${this.baseUrl}/usuario/${idUsuario}`,
      ),
    );
    return exigirLista(r?.calificaciones, 'GET /calificaciones/usuario/:id');
  }
}
