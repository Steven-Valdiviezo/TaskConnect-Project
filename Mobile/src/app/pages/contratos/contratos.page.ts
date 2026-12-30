import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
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
  ModalController,
} from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ContratoService } from '../../core/services/contrato.service';
import type { FilaPagoContrato } from '../../core/services/pago.service';
import { PagoService } from '../../core/services/pago.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { colorEstadoContrato } from '../../core/utils/formato';
import { netoFreelancer, totalCliente } from '../../core/utils/montos';
import type { MetodoPago } from '../../models/catalogo.model';
import type { Contrato } from '../../models/contrato.model';
import type { Pago } from '../../models/pago.model';
import { PerfilFreelancerComponent } from '../cliente/perfil-freelancer/perfil-freelancer.component';
import { RegistrarPagoComponent } from '../cliente/registrar-pago/registrar-pago.component';

@Component({
  selector: 'app-contratos',
  templateUrl: './contratos.page.html',
  styleUrls: ['./contratos.page.scss'],
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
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
export class ContratosPage implements ViewWillEnter {
  private readonly contratosSrv = inject(ContratoService);
  private readonly pagosSrv = inject(PagoService);
  private readonly catalogo = inject(CatalogoService);
  private readonly sesion = inject(SesionService);
  private readonly aviso = inject(AvisoService);
  private readonly modales = inject(ModalController);

  readonly filas = signal<FilaPagoContrato[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorEstado = colorEstadoContrato;
  readonly totalCliente = totalCliente;
  readonly netoFreelancer = netoFreelancer;

  // Los botones solo se muestran al cliente; igual el backend responde 403 a un freelancer
  readonly esCliente = computed(() => this.sesion.rol() === 'cliente');

  private metodos: MetodoPago[] = [];
  private tarifaIva = 0.15;

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.filas.set(await this.pagosSrv.filasDeMisContratos());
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

  pct(tarifa: number): number {
    return +(Number(tarifa) * 100).toFixed(2);
  }

  async verPerfil(c: Contrato): Promise<void> {
    if (!this.esCliente()) return;
    const modal = await this.modales.create({
      component: PerfilFreelancerComponent,
      componentProps: { idFreelancer: c.id_freelancer, conContacto: true }, // con contrato se ve el contacto
    });
    await modal.present();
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
      'Sí, completar',
    );
    if (!ok) return;
    await this.ejecutar(c.id_contrato, () => this.contratosSrv.completar(c.id_contrato), 'Contrato completado.');
  }

  async cancelar(c: Contrato): Promise<void> {
    if (this.procesando() !== null) return;
    const ok = await this.aviso.confirmar(
      'Cancelar contrato',
      '¿Cancelar este contrato? Úsalo si el freelancer no está cumpliendo con el trabajo. Esta acción no se puede deshacer.',
      'Sí, cancelar',
    );
    if (!ok) return;
    await this.ejecutar(c.id_contrato, () => this.contratosSrv.cancelar(c.id_contrato), 'Contrato cancelado.');
  }

  async registrarPago(c: Contrato): Promise<void> {
    if (this.procesando() !== null) return;
    try {
      if (!this.metodos.length) {
        [this.metodos, this.tarifaIva] = await Promise.all([this.catalogo.metodosPago(), this.catalogo.tarifaIva()]);
      }
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
      return;
    }
    const modal = await this.modales.create({
      component: RegistrarPagoComponent,
      componentProps: { contrato: c, metodos: this.metodos, tarifaIva: this.tarifaIva },
    });
    await modal.present();
    const { data, role } = await modal.onDidDismiss<{ id_metodo_pago: number; monto: number }>();
    if (role !== 'confirm' || !data) return;

    await this.ejecutar(
      c.id_contrato,
      () => this.pagosSrv.registrar({ id_contrato: c.id_contrato, ...data }),
      'Pago registrado. Queda pendiente hasta que lo marques como pagado.',
    );
  }

  async marcarPagado(c: Contrato, p: Pago): Promise<void> {
    if (this.procesando() !== null) return;
    const ok = await this.aviso.confirmar(
      'Marcar pagado',
      `¿Confirmas el pago de $${this.totalCliente(p).toFixed(2)}? (pago simulado)`,
      'Sí, marcar pagado',
    );
    if (!ok) return;
    await this.ejecutar(c.id_contrato, () => this.pagosSrv.marcarPagado(p.id_pago), 'Pago confirmado.');
  }

  // Ejecuta una acción del cliente, muestra el resultado y recarga para ver el estado real del servidor
  private async ejecutar(idContrato: number, accion: () => Promise<unknown>, exito: string): Promise<void> {
    this.procesando.set(idContrato);
    try {
      await accion();
      await this.aviso.mostrar(exito);
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar();
    }
  }
}
