import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { PerfilPublicoFreelancer, PerfilRespuesta } from '../../models/usuario.model';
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

  // GET /api/usuarios/perfil (datos reales del usuario del token)
  async perfil(): Promise<PerfilRespuesta> {
    const r = await firstValueFrom(this.http.get<PerfilRespuesta>(`${this.baseUrl}/perfil`));
    if (!r?.usuario?.id_usuario) throw new RespuestaInvalidaError('GET /usuarios/perfil sin usuario');
    return r;
  }

  // PUT /api/usuarios/perfil — el backend valida según el rol del token (el correo no se puede cambiar)
  async actualizar(datos: {
    nombre: string;
    telefono?: string;
    empresa?: string;
    direccion?: string;
    id_profesion?: number;
    experiencia?: number;
    descripcion?: string;
  }): Promise<PerfilRespuesta> {
    const r = await firstValueFrom(this.http.put<PerfilRespuesta>(`${this.baseUrl}/perfil`, datos));
    if (!r?.usuario?.id_usuario) throw new RespuestaInvalidaError('PUT /usuarios/perfil sin usuario');
    return r;
  }
}
