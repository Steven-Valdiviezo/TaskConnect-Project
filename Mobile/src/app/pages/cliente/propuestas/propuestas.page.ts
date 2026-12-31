import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { ContratoService } from '../../../core/services/contrato.service';
import { PropuestaService } from '../../../core/services/propuesta.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoPropuesta, iniciales } from '../../../core/utils/formato';
import type { Propuesta } from '../../../models/propuesta.model';
import type { Proyecto } from '../../../models/proyecto.model';
import { PerfilFreelancerComponent } from '../perfil-freelancer/perfil-freelancer.component';

type Filtro = 'todas' | 'pendiente' | 'aceptada' | 'rechazada' | 'cancelada';  

@Component({
  selector: 'app-propuestas-cliente',
  templateUrl: './propuestas.page.html',
  styleUrls: ['./propuestas.page.scss'],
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
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonCard,
    IonCardContent,
    IonBadge,
    IonButton,
  ],
})
export class PropuestasClientePage implements ViewWillEnter {
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly contratosSrv = inject(ContratoService);
  private readonly aviso = inject(AvisoService);
  private readonly modales = inject(ModalController);

  readonly propuestas = signal<Propuesta[]>([]);
  readonly proyectos = signal<Proyecto[]>([]);
  readonly filtroEstado = signal<Filtro>('todas');
  readonly filtroProyecto = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorEstado = colorEstadoPropuesta;
  readonly iniciales = iniciales;

  // Primero se filtra por proyecto; los contadores de los botones respetan ese filtro (como la web)
  readonly delProyecto = computed(() => {
    const id = this.filtroProyecto();
    return id ? this.propuestas().filter((p) => p.id_proyecto === id) : this.propuestas();
  });
  readonly visibles = computed(() =>
    this.filtroEstado() === 'todas'
      ? this.delProyecto()
      : this.delProyecto().filter((p) => p.estado === this.filtroEstado()),
  );

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const [propuestas, proyectos] = await Promise.all([this.propuestasSrv.recibidas(), this.proyectosSrv.mios()]);
      this.propuestas.set(propuestas);
      this.proyectos.set(proyectos);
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

  contar(estado: Filtro): number {
    return estado === 'todas'
      ? this.delProyecto().length
      : this.delProyecto().filter((p) => p.estado === estado).length;
  }

  cambiarEstado(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value as Filtro;
    if (['todas', 'pendiente', 'aceptada', 'rechazada', 'cancelada'].includes(valor)) this.filtroEstado.set(valor);
  }

  cambiarProyecto(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value;
    this.filtroProyecto.set(valor ? Number(valor) : null);
  }

  // Solo se decide sobre pendientes de proyectos abiertos (el backend lo vuelve a comprobar)
  puedeDecidir(p: Propuesta): boolean {
    const proyecto = this.proyectos().find((py) => py.id_proyecto === p.id_proyecto);
    return p.estado === 'pendiente' && proyecto?.estado === 'abierto';
  }

  async verPerfil(p: Propuesta): Promise<void> {
    const modal = await this.modales.create({
      component: PerfilFreelancerComponent,
      componentProps: { idFreelancer: p.id_freelancer, conContacto: false },
    });
    await modal.present();
  }

  async aceptar(p: Propuesta): Promise<void> {
    if (this.procesando() !== null) return;
    if (p.estado_freelancer === 'inactivo') {
      await this.aviso.mostrar(`No se puede aceptar: el freelancer ${p.nombre_freelancer} está inactivo.`, 'danger');
      return;
    }
    const ok = await this.aviso.confirmar(
      'Aceptar propuesta',
      `¿Aceptar la propuesta de ${p.nombre_freelancer} por $${Number(p.monto_propuesto).toFixed(2)}? ` +
        'Se generará el contrato y las demás propuestas de ese proyecto se rechazarán.',
      'Sí, aceptar',
    );
    if (!ok) return;

    this.procesando.set(p.id_propuesta);
    try {
      await this.contratosSrv.aceptarPropuesta(p.id_propuesta);
      await this.aviso.mostrar('Contrato generado. Puedes verlo en Contratos.');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar();
    }
  }

  async rechazar(p: Propuesta): Promise<void> {
    if (this.procesando() !== null) return;
    const ok = await this.aviso.confirmar(
      'Rechazar propuesta',
      `¿Rechazar la propuesta de ${p.nombre_freelancer}?`,
      'Sí, rechazar',
    );
    if (!ok) return;

    this.procesando.set(p.id_propuesta);
    try {
      await this.propuestasSrv.rechazar(p.id_propuesta);
      await this.aviso.mostrar('Propuesta rechazada.', 'medium');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar();
    }
  }
}
