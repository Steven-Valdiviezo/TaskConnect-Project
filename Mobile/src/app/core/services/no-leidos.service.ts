import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { REINTENTOS } from '../interceptors/errores.interceptor';

import { SesionService } from './sesion.service';

const INTERVALO_MS = 30000; // cada 30 s mientras haya sesión
const ID_NOTIFICACION = 1001; // siempre el mismo id: la notificación nueva reemplaza a la anterior
const CANAL = 'mensajes';

// Contador de mensajes no leídos + notificación local (sin push, por decisión del equipo)
@Injectable({ providedIn: 'root' })
export class NoLeidosService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  private readonly _total = signal(0);
  readonly total = this._total.asReadonly();

  private readonly idUsuario = computed(() => this.sesion.usuario()?.id_usuario ?? null);
  private usuarioBase: number | null = null; // cuenta a la que pertenece el último total
  private ultimoTotal = -1; // -1 = sin base todavía: la primera consulta no notifica
  private reloj?: ReturnType<typeof setInterval>;

  constructor() {
    // Arranca o detiene las consultas según la sesión; al cambiar de cuenta empieza de cero
    effect(() => {
      const id = this.idUsuario();
      untracked(() => this.cambioDeSesion(id));
    });
  }

  async iniciar(): Promise<void> {
    try {
      await LocalNotifications.createChannel({
        id: CANAL,
        name: 'Mensajes',
        description: 'Mensajes nuevos de tus contratos',
        importance: 4,
        visibility: 0,
      });
      // al tocar la notificación se abre la pestaña Contratos
      await LocalNotifications.addListener('localNotificationActionPerformed', () => this.abrirMensajes());
      // al volver a la app se consulta enseguida (sin esperar los 30 s)
      await App.addListener('appStateChange', ({ isActive }) => {
        if (isActive) void this.consultar();
      });
    } catch (error) {
      console.warn('No se pudieron preparar las notificaciones', error);
    }
  }

  async consultar(): Promise<void> {
    const id = this.usuarioBase;
    if (id === null || !this.sesion.estaAutenticado()) return;
    try {
      const contexto = new HttpContext().set(REINTENTOS, 0); // si falla, se intenta en la siguiente vuelta
      const r = await firstValueFrom(
        this.http.get<{ total?: number }>(`${environment.apiUrl}/mensajes/no-leidos`, { context: contexto }),
      );
      if (id !== this.usuarioBase) return; // se cambió de cuenta mientras llegaba la respuesta
      const total = Number(r?.total);
      if (!Number.isInteger(total) || total < 0) return; // respuesta rara: se ignora

      const anterior = this.ultimoTotal;
      this.ultimoTotal = total;
      this._total.set(total);
      if (anterior >= 0 && total > anterior) await this.notificar(total - anterior, total);
    } catch {
      // sin conexión o servidor dormido: no se molesta al usuario (un 401 ya lo maneja el interceptor)
    }
  }

  private cambioDeSesion(id: number | null): void {
    clearInterval(this.reloj);
    this.usuarioBase = id;
    this.ultimoTotal = -1;
    this._total.set(0);

    if (id === null) {
      // al salir, se quitan las notificaciones para que la siguiente persona no las vea
      void LocalNotifications.removeAllDeliveredNotifications().catch(() => undefined);
      return;
    }
    void this.consultar();
    this.reloj = setInterval(() => void this.consultar(), INTERVALO_MS);
  }

  private async notificar(nuevos: number, total: number): Promise<void> {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: ID_NOTIFICACION,
            channelId: CANAL,
            title: 'TaskConnect',
            // sin el contenido del mensaje: la notificación se ve aunque el celular esté bloqueado
            body:
              nuevos === 1
                ? `Tienes 1 mensaje nuevo (${total} sin leer).`
                : `Tienes ${nuevos} mensajes nuevos (${total} sin leer).`,
          },
        ],
      });
    } catch (error) {
      console.warn('No se pudo mostrar la notificación', error);
    }
  }

  private abrirMensajes(): void {
    if (!this.sesion.estaAutenticado()) return;
    void this.router.navigateByUrl(this.sesion.rol() === 'cliente' ? '/cliente/mensajes' : '/freelancer/mensajes');
  }
}
