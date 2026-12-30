import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ContratoService } from '../../core/services/contrato.service';
import { MensajeService } from '../../core/services/mensaje.service';
import { NoLeidosService } from '../../core/services/no-leidos.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { iniciales } from '../../core/utils/formato';

// Una fila = una persona, sin importar cuántos contratos activos tengas con ella (igual que la web)
interface Conversacion {
  idUsuario: number;
  nombre: string;
  proyectos: string[];
  noLeidos: number; // mensajes de esta persona que todavía no abro
  ultimo: string | null; // vista previa del último mensaje
  fechaUltimo: number; // para ordenar
}

@Component({
  selector: 'app-mensajes',
  templateUrl: './mensajes.page.html',
  styleUrls: ['./mensajes.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonButton,
    IonItem,
    IonLabel,
    IonBadge,
  ],
})
export class MensajesPage implements ViewWillEnter {
  private readonly contratosSrv = inject(ContratoService);
  private readonly mensajesSrv = inject(MensajeService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  readonly noLeidos = inject(NoLeidosService);

  readonly conversaciones = signal<Conversacion[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly iniciales = iniciales;

  // Nombres de quienes escribieron (para el aviso de arriba)
  readonly remitentesNuevos = computed(() =>
    this.conversaciones()
      .filter((c) => c.noLeidos > 0)
      .map((c) => c.nombre),
  );

  constructor() {
    // Si llega un mensaje con esta pantalla abierta, se vuelve a calcular de quién es
    let anterior = this.noLeidos.total();
    effect(() => {
      const total = this.noLeidos.total();
      if (total > anterior) untracked(() => void this.cargar(false));
      anterior = total;
    });
  }

  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(conSpinner = true): Promise<void> {
    if (conSpinner) this.cargando.set(true);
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
            noLeidos: 0,
            ultimo: null,
            fechaUltimo: 0,
          });
        }
      }
      const lista = [...mapa.values()];

      // El backend solo da el TOTAL de no leídos; para saber de quién son se revisa cada conversación.
      // Son pocas (una por persona con contrato activo), así que no hace falta un endpoint nuevo.
      const miId = this.sesion.usuario()?.id_usuario ?? 0;
      await Promise.all(
        lista.map(async (conv) => {
          try {
            const mensajes = await this.mensajesSrv.conversacion(conv.idUsuario);
            conv.noLeidos = mensajes.filter((m) => m.destinatario === miId && !m.leido).length;
            const ultimo = mensajes.at(-1);
            if (ultimo) {
              conv.ultimo = (ultimo.remitente === miId ? 'Tú: ' : '') + ultimo.contenido;
              conv.fechaUltimo = new Date(ultimo.fecha_envio).getTime();
            }
          } catch {
            // si falla una conversación, igual se muestran las demás
          }
        }),
      );

      // primero las que tienen mensajes nuevos; después, las de actividad más reciente
      lista.sort((a, b) => Number(b.noLeidos > 0) - Number(a.noLeidos > 0) || b.fechaUltimo - a.fechaUltimo);
      this.conversaciones.set(lista);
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
