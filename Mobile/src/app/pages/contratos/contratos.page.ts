import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type {
  RefresherCustomEvent, ViewWillEnter} from '@ionic/angular';
import {
  IonBadge, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonContent, IonHeader, IonRefresher, IonRefresherContent, IonSpinner, IonTitle, IonToolbar
} from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { ContratoService } from '../../core/services/contrato.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { colorEstadoContrato } from '../../core/utils/formato';
import type { Contrato } from '../../models/contrato.model';

@Component({
  selector: 'app-contratos',
  templateUrl: './contratos.page.html',
  styleUrls: ['./contratos.page.scss'],
  imports: [
    DatePipe, DecimalPipe, IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent,
    IonSpinner, IonButton, IonBadge, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  ],
})
export class ContratosPage implements ViewWillEnter {
  private readonly contratosSrv = inject(ContratoService);
  private readonly sesion = inject(SesionService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly contratos = signal<Contrato[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorEstado = colorEstadoContrato;

  // El botón "completar" solo se muestra al cliente; igual el backend responde 403 a un freelancer
  readonly esCliente = computed(() => this.sesion.rol() === 'cliente');

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.contratos.set(await this.contratosSrv.mios());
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

  async completar(c: Contrato): Promise<void> {
    if (this.procesando() !== null) return;
    if (c.estado_contraparte === 'inactivo') {
      await this.aviso.mostrar(`No se puede completar: el freelancer ${c.nombre_contraparte} está inactivo.`, 'danger');
      return;
    }
    const ok = await this.aviso.confirmar(
      'Completar contrato',
      `¿Marcar como completado el contrato de "${c.titulo_proyecto}"? El proyecto pasará a finalizado.`,
      'Sí, completar'
    );
    if (!ok) return;

    this.procesando.set(c.id_contrato);
    try {
      await this.contratosSrv.completar(c.id_contrato);
      await this.aviso.mostrar('Contrato completado.');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar();
    }
  }

  abrirChat(c: Contrato): void {
    if (!c.id_usuario_contraparte) return;
    const base = this.esCliente() ? '/cliente' : '/freelancer';
    void this.router.navigate([base, 'contratos', 'chat', c.id_usuario_contraparte]);
  }
}