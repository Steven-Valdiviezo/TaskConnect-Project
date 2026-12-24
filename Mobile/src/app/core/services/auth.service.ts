import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { LoginConfirmadoRespuesta } from '../../models/auth.model';
import type { PerfilRespuesta } from '../../models/usuario.model';
import { RespuestaInvalidaError, RolNoPermitidoError } from '../utils/errores';

import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/usuarios`;

  // Igual que la web: el login sin 2FA solo aparece en builds que NO son de producción.
  // Además, el backend solo lo atiende si PERMITIR_LOGIN_PRUEBA=true (doble control).
  readonly loginPruebaDisponible = !environment.production;

  // SOLO DESARROLLO: POST /usuarios/login-prueba (sin el correo de verificación)
  async loginPrueba(correo: string, contrasena: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<LoginConfirmadoRespuesta>(`${this.baseUrl}/login-prueba`, { correo, contrasena })
    );
    await this.abrirSesion(respuesta);
  }

  // Valida la respuesta antes de guardarla. La reutilizará el login real con 2FA (fase 5).
  private async abrirSesion(respuesta: LoginConfirmadoRespuesta): Promise<void> {
    if (!respuesta?.token || !respuesta?.usuario?.rol) {
      throw new RespuestaInvalidaError('El login no devolvió token o usuario');
    }
    // El administrador se autentica bien en el backend, pero la app no lo atiende: no se guarda nada
    if (respuesta.usuario.rol !== 'cliente' && respuesta.usuario.rol !== 'freelancer') {
      throw new RolNoPermitidoError();
    }
    await this.sesion.guardar(respuesta.token, respuesta.usuario);
  }

  // GET /usuarios/perfil: el backend verifica el JWT y devuelve los datos reales del usuario
  obtenerPerfil(): Promise<PerfilRespuesta> {
    return firstValueFrom(this.http.get<PerfilRespuesta>(`${this.baseUrl}/perfil`));
  }

  // Pantalla de inicio según el rol de la sesión actual
  rutaInicio(): string {
    if (!this.sesion.estaAutenticado()) return '/login';
    return this.sesion.rol() === 'cliente' ? '/cliente' : '/freelancer';
  }

  async cerrarSesion(): Promise<void> {
    await this.sesion.cerrar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}