import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBackButton,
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
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { ContratoService } from '../../../core/services/contrato.service';
import { PropuestaService } from '../../../core/services/propuesta.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoPropuesta, colorEstadoProyecto } from '../../../core/utils/formato';
import type { Propuesta } from '../../../models/propuesta.model';
import type { Proyecto } from '../../../models/proyecto.model';

@Component({
  selector: 'app-propuestas-proyecto',
  templateUrl: './propuestas-proyecto.page.html',
  styleUrls: ['./propuestas-proyecto.page.scss'],
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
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
export class PropuestasProyectoPage implements ViewWillEnter {
  private readonly route = inject(ActivatedRoute);
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly contratosSrv = inject(ContratoService);
  private readonly aviso = inject(AvisoService);

  readonly proyecto = signal<Proyecto | null>(null);
  readonly propuestas = signal<Propuesta[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);
  readonly colorProyecto = colorEstadoProyecto;
  readonly colorPropuesta = colorEstadoPropuesta;

  readonly pendientes = computed(() => this.propuestas().filter((p) => p.estado === 'pendiente').length);

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cargando.set(true);
    this.error.set(null);
    try {
      // /mias/recibidas ya viene filtrado por el dueño en el servidor; aquí solo se separan las de este proyecto
      const [proyecto, recibidas] = await Promise.all([this.proyectosSrv.obtener(id), this.propuestasSrv.recibidas()]);
      this.proyecto.set(proyecto);
      this.propuestas.set(recibidas.filter((p) => p.id_proyecto === id));
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  // Solo se decide sobre propuestas pendientes de un proyecto abierto (el backend lo vuelve a comprobar)
  puedeDecidir(p: Propuesta): boolean {
    return p.estado === 'pendiente' && this.proyecto()?.estado === 'abierto';
  }

  async aceptar(p: Propuesta): Promise<void> {
    if (this.procesando() !== null) return; // evita doble toque
    if (p.estado_freelancer === 'inactivo') {
      await this.aviso.mostrar(`No se puede aceptar: el freelancer ${p.nombre_freelancer} está inactivo.`, 'danger');
      return;
    }
    const ok = await this.aviso.confirmar(
      'Aceptar propuesta',
      `¿Aceptar la propuesta de ${p.nombre_freelancer} por $${Number(p.monto_propuesto).toFixed(2)}? ` +
        'Se generará el contrato y las demás propuestas de este proyecto se rechazarán.',
      'Sí, aceptar',
    );
    if (!ok) return;

    this.procesando.set(p.id_propuesta);
    try {
      await this.contratosSrv.aceptarPropuesta(p.id_propuesta);
      await this.aviso.mostrar('Contrato generado. Puedes verlo en la pestaña Contratos.');
    } catch (e) {
      await this.aviso.mostrar(mensajeDeError(e), 'danger');
    } finally {
      this.procesando.set(null);
      await this.cargar(); // en ambos casos se muestra el estado real del servidor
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
