import { Component, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { mailOutline } from 'ionicons/icons';

import { AuthService } from '../../core/services/auth.service';
import { EnlaceService } from '../../core/services/enlace.service';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  selector: 'app-verificar-correo',
  templateUrl: './verificar-correo.page.html',
  styleUrls: ['./verificar-correo.page.scss'],
  imports: [IonContent, IonIcon, IonSpinner, IonButton],
})
export class VerificarCorreoPage {
  private readonly auth = inject(AuthService);
  private readonly enlace = inject(EnlaceService);
  private readonly router = inject(Router);

  readonly correo = this.auth.correoEnviado;
  readonly estado = signal<'esperando' | 'verificando' | 'error'>('esperando');
  readonly error = signal<string | null>(null);

  constructor() {
    addIcons({ mailOutline });
    // Se ejecuta al abrir la pantalla y cada vez que llega un enlace nuevo
    effect(() => {
      if (this.enlace.tokenPendiente()) untracked(() => void this.verificar());
    });
  }

  private async verificar(): Promise<void> {
    if (this.estado() === 'verificando') return;
    const token = this.enlace.tomar();
    if (!token) return;

    this.estado.set('verificando');
    this.error.set(null);
    try {
      await this.auth.confirmar2fa(token);
      this.auth.correoEnviado.set(null);
      await this.router.navigateByUrl(this.auth.rutaInicio(), { replaceUrl: true });
    } catch (e) {
      this.error.set(mensajeDeError(e)); // ej. "El enlace es inválido, expiró o ya fue utilizado"
      this.estado.set('error');
    }
  }

  // Sin sesión vuelve al login; con sesión, la guardia lo manda a su inicio
  volver(): void {
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
