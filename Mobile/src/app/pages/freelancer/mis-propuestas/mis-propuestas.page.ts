import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { PropuestaService } from '../../../core/services/propuesta.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoPropuesta } from '../../../core/utils/formato';
import type { Propuesta } from '../../../models/propuesta.model';

type Filtro = 'todas' | 'pendiente' | 'aceptada' | 'rechazada' | 'cancelada';


@Component({
  selector: 'app-mis-propuestas',
  templateUrl: './mis-propuestas.page.html',
  styleUrls: ['./mis-propuestas.page.scss'],
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonSegment,
    IonSegmentButton,
    IonLabel,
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
export class MisPropuestasPage implements ViewWillEnter {
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly alertas = inject(AlertController);
  private readonly aviso = inject(AvisoService);

  readonly propuestas = signal<Propuesta[]>([]);
  readonly filtro = signal<Filtro>('todas');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorEstado = colorEstadoPropuesta;

  readonly visibles = computed(() =>
    this.filtro() === 'todas' ? this.propuestas() : this.propuestas().filter((p) => p.estado === this.filtro()),
  );

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.propuestas.set(await this.propuestasSrv.misEnviadas());
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  cambiarFiltro(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value as Filtro;
    if (['todas', 'pendiente', 'aceptada', 'rechazada', 'cancelada'].includes(valor)) this.filtro.set(valor);
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  async retirar(p: Propuesta): Promise<void> {
    const alerta = await this.alertas.create({
      header: 'Retirar propuesta',
      message: `¿Retirar tu propuesta para "${p.titulo_proyecto}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sí, retirar', role: 'confirm' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'confirm') return;

    this.procesando.set(p.id_propuesta);
    try {
      await this.propuestasSrv.retirar(p.id_propuesta);
      await this.aviso.mostrar('Propuesta retirada.');
      await this.cargar();
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
    }
  }
}
