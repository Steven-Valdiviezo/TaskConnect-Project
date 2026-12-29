import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonButton, IonContent, IonHeader, IonItem, IonLabel, IonRefresher, IonRefresherContent, IonSpinner, IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ContratoService } from '../../core/services/contrato.service';
import { NoLeidosService } from '../../core/services/no-leidos.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { iniciales } from '../../core/utils/formato';

// Una fila = una persona, sin importar cuántos contratos activos tengas con ella (igual que la web)
interface Conversacion {
  idUsuario: number;
  nombre: string;
  proyectos: string[];
}

@Component({
  selector: 'app-mensajes',
  templateUrl: './mensajes.page.html',
  styleUrls: ['./mensajes.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent, IonSpinner, IonButton,
    IonItem, IonLabel,
  ],
})
export class MensajesPage implements ViewWillEnter {
  private readonly contratosSrv = inject(ContratoService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  readonly noLeidos = inject(NoLeidosService);

  readonly conversaciones = signal<Conversacion[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly iniciales = iniciales;

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const contratos = await this.contratosSrv.mios();
      const mapa = new Map<number, Conversacion>();
      for (const c of contratos) {
        // solo se puede escribir con contrato activo (trigger del backend), por eso la web lista solo esos
        if (c.estado !== 'activo' || !c.id_usuario_contraparte) continue;
        const conv = mapa.get(c.id_usuario_contraparte);
        if (conv) {
          if (c.titulo_proyecto) conv.proyectos.push(c.titulo_proyecto);
        } else {
          mapa.set(c.id_usuario_contraparte, {
            idUsuario: c.id_usuario_contraparte,
            nombre: c.nombre_contraparte ?? 'Usuario',
            proyectos: c.titulo_proyecto ? [c.titulo_proyecto] : [],
          });
        }
      }
      this.conversaciones.set([...mapa.values()]);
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

  abrir(conv: Conversacion): void {
    const base = this.sesion.rol() === 'cliente' ? '/cliente' : '/freelancer';
    void this.router.navigate([base, 'mensajes', conv.idUsuario]);
  }
}