import type { OnInit } from '@angular/core';
import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonItem, IonLabel, IonPopover } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cardOutline,
  cashOutline,
  checkmarkCircleOutline,
  hourglassOutline,
  notificationsOutline,
  peopleOutline,
  receiptOutline,
  starOutline,
} from 'ionicons/icons';

import { CalificacionService } from '../../core/services/calificacion.service';
import { PagoService } from '../../core/services/pago.service';
import { PropuestaService } from '../../core/services/propuesta.service';
import { ProyectoService } from '../../core/services/proyecto.service';
import { SesionService } from '../../core/services/sesion.service';
import { netoFreelancer } from '../../core/utils/montos';

interface Aviso {
  icono: string;
  color: string;
  texto: string;
  ruta: string;
}

// Campana de la barra superior de la web: avisos calculados con los datos de cada rol
@Component({
  selector: 'app-campana',
  templateUrl: './campana.component.html',
  styleUrls: ['./campana.component.scss'],
  imports: [IonButton, IonIcon, IonPopover, IonContent, IonItem, IonLabel],
})
export class CampanaComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly sesion = inject(SesionService);
  private readonly proyectos = inject(ProyectoService);
  private readonly propuestas = inject(PropuestaService);
  private readonly pagos = inject(PagoService);
  private readonly calificaciones = inject(CalificacionService);

  readonly avisos = signal<Aviso[]>([]);
  readonly abierta = signal(false);
  evento: Event | null = null; // para que el globo salga junto a la campana

  private readonly popover = viewChild(IonPopover);

  constructor() {
    addIcons({
      notificationsOutline,
      peopleOutline,
      cardOutline,
      receiptOutline,
      starOutline,
      checkmarkCircleOutline,
      cashOutline,
      hourglassOutline,
    });
  }

  ngOnInit(): void {
    void this.cargar();
  }

  async abrir(evento: Event): Promise<void> {
    this.evento = evento;
    this.abierta.set(true);
    await this.cargar(); // al abrirla siempre se recalculan
  }

  // Al cambiar de pestaña, la página de la campana queda oculta y ya no se actualiza,
  // por eso el globo se cierra a mano ANTES de navegar (no basta con abierta.set(false))
  async irA(ruta: string): Promise<void> {
    await this.popover()?.dismiss();
    this.abierta.set(false);
    await this.router.navigateByUrl(ruta);
  }

  private async cargar(): Promise<void> {
    try {
      this.avisos.set(this.sesion.rol() === 'cliente' ? await this.avisosCliente() : await this.avisosFreelancer());
    } catch {
      // si falla, la campana queda sin avisos; no es crítico
    }
  }

  // Mismos avisos que cliente-shell de la web
  private async avisosCliente(): Promise<Aviso[]> {
    const [proyectos, filas, emitidas] = await Promise.all([
      this.proyectos.mios(),
      this.pagos.filasDeMisContratos(),
      this.calificaciones.misEmitidas(),
    ]);
    const avisos: Aviso[] = [];

    proyectos
      .filter((p) => p.estado === 'abierto' && (p.total_propuestas ?? 0) > 0)
      .forEach((p) =>
        avisos.push({
          icono: 'people-outline',
          color: '#5dcaa5',
          texto: `${p.total_propuestas} propuesta(s) en "${p.titulo}"`,
          ruta: '/cliente/propuestas',
        }),
      );

    filas
      .filter((f) => f.pago?.estado === 'pendiente')
      .forEach((f) =>
        avisos.push({
          icono: 'card-outline',
          color: '#ef9f27',
          texto: `Pago pendiente de confirmar · ${f.contrato.titulo_proyecto}`,
          ruta: '/cliente/contratos',
        }),
      );

    // en la app (igual que el botón de la web) el pago se registra con el contrato completado
    filas
      .filter((f) => !f.pago && f.contrato.estado === 'completado')
      .forEach((f) =>
        avisos.push({
          icono: 'receipt-outline',
          color: '#5dcaa5',
          texto: `Registra el pago de "${f.contrato.titulo_proyecto}"`,
          ruta: '/cliente/contratos',
        }),
      );

    const calificados = new Set(emitidas.map((c) => c.id_contrato));
    filas
      .filter((f) => f.contrato.estado === 'completado' && !calificados.has(f.contrato.id_contrato))
      .forEach((f) =>
        avisos.push({
          icono: 'star-outline',
          color: '#ef9f27',
          texto: `Califica a ${f.contrato.nombre_contraparte}`,
          ruta: '/cliente/calificaciones',
        }),
      );

    return avisos;
  }

  // Mismos avisos que freelancer-shell de la web
  private async avisosFreelancer(): Promise<Aviso[]> {
    const [enviadas, filas] = await Promise.all([this.propuestas.misEnviadas(), this.pagos.filasDeMisContratos()]);
    const avisos: Aviso[] = [];

    enviadas
      .filter((p) => p.estado === 'aceptada')
      .forEach((p) =>
        avisos.push({
          icono: 'checkmark-circle-outline',
          color: '#60b4e8',
          texto: `Tu propuesta para "${p.titulo_proyecto}" fue aceptada`,
          ruta: '/freelancer/propuestas',
        }),
      );

    filas.forEach((f) => {
      if (f.pago?.estado === 'pagado') {
        avisos.push({
          icono: 'cash-outline',
          color: '#5dcaa5',
          texto: `Cobraste $${netoFreelancer(f.pago).toFixed(2)} en "${f.contrato.titulo_proyecto}"`,
          ruta: '/freelancer/pagos',
        });
      } else if (!f.pago && f.contrato.estado === 'activo') {
        avisos.push({
          icono: 'hourglass-outline',
          color: '#ef9f27',
          texto: `Esperando que el cliente pague "${f.contrato.titulo_proyecto}"`,
          ruta: '/freelancer/contratos',
        });
      }
    });

    return avisos;
  }
}
