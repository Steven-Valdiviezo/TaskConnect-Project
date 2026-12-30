import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star, starOutline } from 'ionicons/icons';

import { AvisoService } from '../../../core/services/aviso.service';
import { CalificacionService } from '../../../core/services/calificacion.service';
import { ContratoService } from '../../../core/services/contrato.service';
import { mensajeDeError } from '../../../core/utils/errores';
import type { Calificacion } from '../../../models/calificacion.model';
import type { Contrato } from '../../../models/contrato.model';

interface Borrador {
  puntuacion: number;
  comentario: string;
}

@Component({
  selector: 'app-calificaciones',
  templateUrl: './calificaciones.page.html',
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardContent,
    IonIcon,
    IonTextarea,
    IonButton,
  ],
})
export class CalificacionesPage implements ViewWillEnter {
  private readonly contratosSrv = inject(ContratoService);
  private readonly calificacionesSrv = inject(CalificacionService);
  private readonly aviso = inject(AvisoService);

  readonly completados = signal<Contrato[]>([]);
  readonly emitidas = signal<Calificacion[]>([]);
  readonly borradores = signal<Record<number, Borrador>>({});
  readonly enviando = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly estrellas = [1, 2, 3, 4, 5];

  // Contratos completados que aún no califico (como la web)
  readonly pendientes = computed(() => {
    const yaCalificados = new Set(this.emitidas().map((c) => c.id_contrato));
    return this.completados().filter((c) => !yaCalificados.has(c.id_contrato));
  });
  readonly yaCalificados = computed(() => {
    const mapa = new Map(this.completados().map((c) => [c.id_contrato, c]));
    return [...this.emitidas()]
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
      .map((cal) => ({ cal, contrato: mapa.get(cal.id_contrato) }));
  });

  constructor() {
    addIcons({ star, starOutline });
  }

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.error.set(null);
    try {
      const [contratos, emitidas] = await Promise.all([this.contratosSrv.mios(), this.calificacionesSrv.misEmitidas()]);
      this.completados.set(contratos.filter((c) => c.estado === 'completado'));
      this.emitidas.set(emitidas);
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  borrador(idContrato: number): Borrador {
    return this.borradores()[idContrato] ?? { puntuacion: 0, comentario: '' };
  }

  fijarPuntuacion(idContrato: number, puntuacion: number): void {
    this.borradores.update((b) => ({ ...b, [idContrato]: { ...this.borrador(idContrato), puntuacion } }));
  }

  fijarComentario(idContrato: number, evento: Event): void {
    const comentario = String((evento as CustomEvent).detail?.value ?? '');
    this.borradores.update((b) => ({ ...b, [idContrato]: { ...this.borrador(idContrato), comentario } }));
  }

  async calificar(c: Contrato): Promise<void> {
    const b = this.borrador(c.id_contrato);
    if (!b.puntuacion) {
      await this.aviso.mostrar('Selecciona una puntuación entre 1 y 5.', 'danger');
      return;
    }
    if (b.comentario.length > 500) {
      await this.aviso.mostrar('El comentario no puede superar los 500 caracteres.', 'danger');
      return;
    }
    this.enviando.set(c.id_contrato);
    try {
      const nueva = await this.calificacionesSrv.registrar({
        id_contrato: c.id_contrato,
        puntuacion: b.puntuacion,
        comentario: b.comentario.trim() || undefined,
      });
      this.emitidas.update((lista) => [...lista, nueva]);
      await this.aviso.mostrar('Calificación registrada.');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.enviando.set(null);
    }
  }
}
