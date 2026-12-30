import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { LoginConfirmadoRespuesta, LoginPaso1Respuesta } from '../../models/auth.model';
import type { PerfilRespuesta, RegistroPayload } from '../../models/usuario.model';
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

  // Correo al que se envió el último enlace (lo muestra la pantalla "Revisa tu correo")
  readonly correoEnviado = signal<string | null>(null);

  // Paso 1 del login real: el backend valida la contraseña y envía el enlace al correo.
  // origen 'movil' hace que el enlace pase por la página puente y abra la app (taskconnect://)
  async login(correo: string, contrasena: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<LoginPaso1Respuesta>(`${this.baseUrl}/login`, { correo, contrasena, origen: 'movil' }),
    );
    if (respuesta?.requiere2fa !== true) {
      throw new RespuestaInvalidaError('El login no pidió la verificación por correo');
    }
    this.correoEnviado.set(respuesta.correo ?? correo);
  }

  // Paso 2: canjea el token del enlace por el JWT (el backend lo acepta una sola vez)
  async confirmar2fa(token: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<LoginConfirmadoRespuesta>(`${this.baseUrl}/login/verificar-2fa`, { token }),
    );
    await this.abrirSesion(respuesta);
  }

  // SOLO DESARROLLO: POST /usuarios/login-prueba (sin el correo de verificación)
  async loginPrueba(correo: string, contrasena: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<LoginConfirmadoRespuesta>(`${this.baseUrl}/login-prueba`, { correo, contrasena }),
    );
    await this.abrirSesion(respuesta);
  }

  // Valida la respuesta antes de guardarla (la usan el login real y el de prueba)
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

  // Deja la cuenta guardada (sin cerrarla) y vuelve al login para elegir otra
  async cambiarCuenta(): Promise<void> {
    await this.sesion.desactivar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // Cierra la cuenta activa y la quita de las cuentas guardadas
  async cerrarSesion(): Promise<void> {
    await this.sesion.cerrar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // POST /usuarios/registro (público). El backend repite todas las validaciones y revisa el dominio del correo.
  async registrar(datos: RegistroPayload): Promise<void> {
    await firstValueFrom(this.http.post(`${this.baseUrl}/registro`, datos));
  }
}
