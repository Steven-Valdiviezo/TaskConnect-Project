import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { PerfilPublicoFreelancer } from '../../models/usuario.model';
import { RespuestaInvalidaError } from '../utils/errores';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/usuarios`;

  // GET /api/usuarios/freelancer/:id (público, sin datos de contacto)
  async perfilPublico(idFreelancer: number): Promise<PerfilPublicoFreelancer> {
    return this.leerPerfil(`${this.baseUrl}/freelancer/${idFreelancer}`);
  }

  // GET /api/usuarios/freelancer/:id/contacto — el backend exige que ya exista un contrato entre los dos
  async perfilConContacto(idFreelancer: number): Promise<PerfilPublicoFreelancer> {
    return this.leerPerfil(`${this.baseUrl}/freelancer/${idFreelancer}/contacto`);
  }

  private async leerPerfil(url: string): Promise<PerfilPublicoFreelancer> {
    const r = await firstValueFrom(this.http.get<{ perfil?: PerfilPublicoFreelancer }>(url));
    if (!r?.perfil?.id_freelancer) throw new RespuestaInvalidaError('Perfil de freelancer sin datos');
    return r.perfil;
  }
}