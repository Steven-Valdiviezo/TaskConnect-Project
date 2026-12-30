import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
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
import { PropuestaService } from '../../../core/services/propuesta.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoProyecto } from '../../../core/utils/formato';
import { netoFreelancer } from '../../../core/utils/montos';
import type { Propuesta } from '../../../models/propuesta.model';
import type { Proyecto } from '../../../models/proyecto.model';
import { CampanaComponent } from '../../../shared/campana/campana.component';

@Component({
  selector: 'app-dashboard-freelancer',
  templateUrl: './dashboard.page.html',
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardContent,
    IonBadge,
    CampanaComponent,
  ],
})
export class DashboardFreelancerPage implements ViewWillEnter {
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly pagosSrv = inject(PagoService);
  private readonly router = inject(Router);

  readonly propuestas = signal<Propuesta[]>([]);
  readonly contratosActivos = signal(0);
  readonly ingresosMes = signal(0);
  readonly recomendados = signal<Proyecto[]>([]);
  readonly error = signal<string | null>(null);
  readonly colorEstado = colorEstadoProyecto;

  readonly aceptadas = computed(() => this.propuestas().filter((p) => p.estado === 'aceptada').length);

  ionViewWillEnter(): void {
    void this.cargar();
  }

  // Mismos indicadores que dashboard-freelancer de la web
  async cargar(): Promise<void> {
    this.error.set(null);
    try {
      const [propuestas, proyectos, filas] = await Promise.all([
        this.propuestasSrv.misEnviadas(),
        this.proyectosSrv.listar(),
        this.pagosSrv.filasDeMisContratos(),
      ]);
      this.propuestas.set(propuestas);
      // recomendados: abiertos a los que todavía no postulé
      const postulados = new Set(propuestas.map((p) => p.id_proyecto));
      this.recomendados.set(
        proyectos.filter((p) => p.estado === 'abierto' && !postulados.has(p.id_proyecto)).slice(0, 3),
      );
      this.contratosActivos.set(filas.filter((f) => f.contrato.estado === 'activo').length);
      const hoy = new Date();
      this.ingresosMes.set(
        filas.reduce((a, f) => {
          const d = f.pago?.fecha_pago ? new Date(f.pago.fecha_pago) : null;
          const delMes = !!d && d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear();
          return a + (f.pago?.estado === 'pagado' && delMes ? netoFreelancer(f.pago) : 0);
        }, 0),
      );
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  abrir(p: Proyecto): void {
    void this.router.navigate(['/freelancer/proyectos', p.id_proyecto]);
  }
}
