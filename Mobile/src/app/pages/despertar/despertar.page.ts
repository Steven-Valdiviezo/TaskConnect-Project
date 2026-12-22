import type { OnDestroy, OnInit} from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';

import { environment } from '../../../environments/environment';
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
      // En la fase 2 esto irá al login o al panel según el rol; por ahora, a la página de inicio
      this.router.navigateByUrl('/home', { replaceUrl: true });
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