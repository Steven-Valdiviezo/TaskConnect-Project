import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonSpinner, IonTextarea, IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ContratoService } from '../../core/services/contrato.service';
import { MensajeService } from '../../core/services/mensaje.service';
import { NoLeidosService } from '../../core/services/no-leidos.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { sinSoloEspacios } from '../../core/validators/validadores';
import type { Mensaje } from '../../models/mensaje.model';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  imports: [
    ReactiveFormsModule, DatePipe, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent,
    IonSpinner, IonFooter, IonTextarea, IonButton,
  ],
})
export class ChatPage implements ViewWillEnter {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly mensajesSrv = inject(MensajeService);
  private readonly contratosSrv = inject(ContratoService);
  private readonly sesion = inject(SesionService);
  private readonly noLeidos = inject(NoLeidosService);
  private readonly contenido = viewChild(IonContent);

  readonly idOtro = Number(this.route.snapshot.paramMap.get('idUsuario'));
  readonly miId = computed(() => this.sesion.usuario()?.id_usuario ?? 0);
  readonly rutaContratos = computed(() => (this.sesion.rol() === 'cliente' ? '/cliente/contratos' : '/freelancer/contratos'));

  readonly nombreOtro = signal('Conversación');
  readonly hayContratoActivo = signal(false);
  readonly mensajes = signal<Mensaje[]>([]);
  readonly cargando = signal(true);
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  // Mismas reglas que el chat de la web
  readonly form = this.fb.nonNullable.group({
    texto: ['', [Validators.required, sinSoloEspacios, Validators.maxLength(1000)]],
  });

  constructor() {
    // Si el contador sube con la conversación abierta, se recarga para mostrar lo nuevo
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

  esMio(m: Mensaje): boolean {
    return m.remitente === this.miId();
  }

  async cargar(conSpinner = true): Promise<void> {
    if (!Number.isInteger(this.idOtro) || this.idOtro <= 0) {
      this.error.set('Conversación no válida.');
      this.cargando.set(false);
      return;
    }
    if (conSpinner) this.cargando.set(true);
    this.error.set(null);
    try {
      const [conversacion, contratos] = await Promise.all([
        this.mensajesSrv.conversacion(this.idOtro),
        this.contratosSrv.mios(),
      ]);
      const conEsaPersona = contratos.filter((c) => c.id_usuario_contraparte === this.idOtro);
      this.nombreOtro.set(conEsaPersona[0]?.nombre_contraparte ?? 'Conversación');
      // el trigger del backend solo deja escribir con un contrato activo; aquí solo se oculta el campo
      this.hayContratoActivo.set(conEsaPersona.some((c) => c.estado === 'activo'));
      this.mensajes.set(conversacion);
      await this.marcarLeidos(conversacion);
      this.bajar();
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  async enviar(): Promise<void> {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    try {
      await this.mensajesSrv.enviar(this.idOtro, this.form.getRawValue().texto.trim());
      this.form.reset();
      await this.cargar(false);
    } catch (e) {
      this.error.set(mensajeDeError(e)); // ej. "Solo pueden intercambiar mensajes usuarios con un contrato activo."
    } finally {
      this.enviando.set(false);
    }
  }

  // Marca como leídos los mensajes recibidos y actualiza el contador enseguida
  private async marcarLeidos(lista: Mensaje[]): Promise<void> {
    const pendientes = lista.filter((m) => m.destinatario === this.miId() && !m.leido);
    if (!pendientes.length) return;
    await Promise.all(pendientes.map((m) => this.mensajesSrv.marcarLeido(m.id_mensaje)));
    this.mensajes.update((ms) => ms.map((m) => (pendientes.includes(m) ? { ...m, leido: true } : m)));
    await this.noLeidos.consultar();
  }

  private bajar(): void {
    setTimeout(() => void this.contenido()?.scrollToBottom(200), 50);
  }
}