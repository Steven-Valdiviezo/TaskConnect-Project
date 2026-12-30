import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { CatalogoService } from '../../../core/services/catalogo.service';
import type { FilaPagoContrato } from '../../../core/services/pago.service';
import { PagoService } from '../../../core/services/pago.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { netoFreelancer, totalCliente } from '../../../core/utils/montos';
import type { MetodoPago } from '../../../models/catalogo.model';

@Component({
  selector: 'app-pagos-cliente',
  templateUrl: './pagos.page.html',
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonBadge,
  ],
})
export class PagosClientePage implements ViewWillEnter {
  private readonly pagosSrv = inject(PagoService);
  private readonly catalogo = inject(CatalogoService);

  readonly filas = signal<FilaPagoContrato[]>([]);
  readonly metodos = signal<MetodoPago[]>([]);
  readonly error = signal<string | null>(null);
  readonly totalCliente = totalCliente;
  readonly netoFreelancer = netoFreelancer;

  // Mismos indicadores que "Mis pagos" de la web
  readonly registrados = computed(() => this.filas().filter((f) => !!f.pago));
  readonly pagados = computed(() => this.registrados().filter((f) => f.pago!.estado === 'pagado'));
  readonly delMes = computed(() => {
    const hoy = new Date();
    return this.pagados().filter((f) => {
      const d = f.pago!.fecha_pago ? new Date(f.pago!.fecha_pago) : null;
      return !!d && d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear();
    });
  });
  readonly totalGastado = computed(() => this.pagados().reduce((a, f) => a + totalCliente(f.pago!), 0));
  readonly totalMes = computed(() => this.delMes().reduce((a, f) => a + totalCliente(f.pago!), 0));
  readonly totalPendiente = computed(() =>
    this.registrados()
      .filter((f) => f.pago!.estado === 'pendiente')
      .reduce((a, f) => a + totalCliente(f.pago!), 0),
  );
  readonly totalIva = computed(() => this.pagados().reduce((a, f) => a + Number(f.pago!.iva), 0));
  readonly totalComision = computed(() => this.pagados().reduce((a, f) => a + Number(f.pago!.comision), 0));

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.error.set(null);
    try {
      const [filas, metodos] = await Promise.all([this.pagosSrv.filasDeMisContratos(), this.catalogo.metodosPago()]);
      this.filas.set(filas);
      this.metodos.set(metodos);
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  nombreMetodo(id: number): string {
    return this.metodos().find((m) => m.id_metodo_pago === id)?.nombre ?? '—';
  }

  pct(tarifa: number): number {
    return +(Number(tarifa) * 100).toFixed(2);
  }
}
