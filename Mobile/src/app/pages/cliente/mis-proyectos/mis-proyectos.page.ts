import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoProyecto } from '../../../core/utils/formato';
import type { Proyecto } from '../../../models/proyecto.model';

@Component({
  selector: 'app-mis-proyectos',
  templateUrl: './mis-proyectos.page.html',
  styleUrls: ['./mis-proyectos.page.scss'],
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonButton,
    IonBadge,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
  ],
})
export class MisProyectosPage implements ViewWillEnter {
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly proyectos = signal<Proyecto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorEstado = colorEstadoProyecto;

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

  publicar(): void {
    void this.router.navigateByUrl('/cliente/publicar');
  }

  // Igual que la web: solo se ofrece para proyectos abiertos
  async cancelar(p: Proyecto, evento: Event): Promise<void> {
    evento.stopPropagation(); // que no se abra el detalle al tocar el botón
    const ok = await this.aviso.confirmar(
      'Cancelar proyecto',
      `¿Cancelar el proyecto "${p.titulo}"? Esta acción no se puede deshacer.`,
      'Sí, cancelar',
    );
    if (!ok) return;

    this.procesando.set(p.id_proyecto);
    try {
      await this.proyectosSrv.cancelar(p.id_proyecto);
      await this.aviso.mostrar('Proyecto cancelado.', 'medium');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar();
    }
  }
}
