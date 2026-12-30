import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { PagoService } from '../../../core/services/pago.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoProyecto } from '../../../core/utils/formato';
import { totalCliente } from '../../../core/utils/montos';
import type { Proyecto } from '../../../models/proyecto.model';
import { CampanaComponent } from '../../../shared/campana/campana.component';

@Component({
  selector: 'app-dashboard-cliente',
  templateUrl: './dashboard.page.html',
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardContent,
    IonBadge,
    CampanaComponent,
  ],
})
export class DashboardClientePage implements ViewWillEnter {
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly pagosSrv = inject(PagoService);
  private readonly router = inject(Router);

  readonly proyectos = signal<Proyecto[]>([]);
  readonly totalPagado = signal(0);
  readonly error = signal<string | null>(null);
  readonly colorEstado = colorEstadoProyecto;

  // Mismos indicadores que el dashboard de la web
  readonly activos = computed(
    () => this.proyectos().filter((p) => p.estado === 'abierto' || p.estado === 'ejecucion').length,
  );
  readonly propuestasRecibidas = computed(() => this.proyectos().reduce((a, p) => a + (p.total_propuestas ?? 0), 0));
  readonly recientes = computed(() => this.proyectos().slice(0, 3));

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.error.set(null);
    try {
      const [proyectos, filas] = await Promise.all([this.proyectosSrv.mios(), this.pagosSrv.filasDeMisContratos()]);
      this.proyectos.set(proyectos);
      this.totalPagado.set(filas.reduce((a, f) => a + (f.pago?.estado === 'pagado' ? totalCliente(f.pago) : 0), 0));
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  abrir(p: Proyecto): void {
    void this.router.navigate(['/cliente/proyectos', p.id_proyecto]);
  }

  nuevo(): void {
    void this.router.navigateByUrl('/cliente/publicar');
  }
}
