import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type {
  RefresherCustomEvent, ViewWillEnter} from '@ionic/angular';
import {
  IonBadge, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonContent, IonHeader, IonRefresher, IonRefresherContent, IonSpinner, IonTitle, IonToolbar
} from '@ionic/angular';

import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoProyecto } from '../../../core/utils/formato';
import type { Proyecto } from '../../../models/proyecto.model';

@Component({
  selector: 'app-mis-proyectos',
  templateUrl: './mis-proyectos.page.html',
  styleUrls: ['./mis-proyectos.page.scss'],
  imports: [
    DecimalPipe, IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent,
    IonSpinner, IonButton, IonBadge, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  ],
})
export class MisProyectosPage implements ViewWillEnter {
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly router = inject(Router);

  readonly proyectos = signal<Proyecto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly colorEstado = colorEstadoProyecto;

  // se recarga cada vez que se vuelve a la pestaña (por ejemplo, después de aceptar una propuesta)
  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.proyectos.set(await this.proyectosSrv.mios());
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  abrir(p: Proyecto): void {
    void this.router.navigate(['/cliente/proyectos', p.id_proyecto]);
  }
}