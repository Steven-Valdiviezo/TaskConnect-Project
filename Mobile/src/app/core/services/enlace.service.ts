import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';

// Recibe taskconnect://login?token=... (lo abre el botón de la página puente del correo)
@Injectable({ providedIn: 'root' })
export class EnlaceService {
  private readonly router = inject(Router);
  private readonly _token = signal<string | null>(null);
  private ultimo: string | null = null; // evita procesar dos veces el mismo enlace

  readonly tokenPendiente = this._token.asReadonly();

  async iniciar(): Promise<void> {
    try {
      // app abierta o en segundo plano
      await App.addListener('appUrlOpen', ({ url }) => this.recibir(url));
      // app cerrada: el enlace es el que la abrió
      const inicio = await App.getLaunchUrl();
      if (inicio?.url) this.recibir(inicio.url);
    } catch (error) {
      console.warn('No se pudo escuchar los enlaces de la app', error); // por ejemplo, en el navegador
    }
  }

  // Entrega el token una sola vez
  tomar(): string | null {
    const token = this._token();
    this._token.set(null);
    return token;
  }

  private recibir(url: string): void {
    let token: string | null = null;
    try {
      const u = new URL(url);
      if (u.protocol === 'taskconnect:' && u.hostname === 'login') token = u.searchParams.get('token');
    } catch {
      return;
    }
    // mismo formato que genera el backend (64 hexadecimales); cualquier otra cosa se ignora
    if (!token || !/^[a-f0-9]{64}$/.test(token) || token === this.ultimo) return;

    this.ultimo = token;
    this._token.set(token);

    // Al arrancar, la pantalla "despertar" decide a dónde ir; con la app ya en uso, se va directo
    const actual = this.router.url;
    if (actual !== '/' && !actual.startsWith('/despertar')) {
      void this.router.navigateByUrl('/verificar-correo');
    }
  }
}
