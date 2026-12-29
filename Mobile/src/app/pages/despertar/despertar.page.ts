import type { OnDestroy, OnInit} from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { EnlaceService } from '../../core/services/enlace.service';
import { ServidorService } from '../../core/services/servidor.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  selector: 'app-despertar',
  templateUrl: './despertar.page.html',
  styleUrls: ['./despertar.page.scss'],
  imports: [IonContent, IonSpinner, IonButton],
})
export class DespertarPage implements OnInit, OnDestroy {
  private readonly servidor = inject(ServidorService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly enlace = inject(EnlaceService);

  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly segundos = signal(0);
  readonly ambiente = environment.nombreAmbiente;

  private reloj?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.intentar();
  }

  async intentar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    this.segundos.set(0);
    clearInterval(this.reloj);
    this.reloj = setInterval(() => this.segundos.update((s) => s + 1), 1000);

    try {
      await this.sesion.cargar();       // recupera la sesión guardada (si la hay)
      await this.servidor.despertar();  // espera a que Render y la base de datos respondan
      // con sesión vigente va a su inicio según el rol; sin sesión, al login
      
      // si la app se abrió desde el enlace del correo, primero se termina ese inicio de sesión
      const destino = this.enlace.tokenPendiente() ? '/verificar-correo' : this.auth.rutaInicio();
      await this.router.navigateByUrl(destino, { replaceUrl: true });

    } catch (e) {
      console.warn('No se pudo contactar al servidor', e); // queda en el log del celular (sin datos sensibles)
      this.error.set(mensajeDeError(e));
    } finally {
      clearInterval(this.reloj);
      this.cargando.set(false);
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.reloj);
  }
}