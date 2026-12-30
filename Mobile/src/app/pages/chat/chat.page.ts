import { Component, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTextarea,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkDoneOutline, checkmarkOutline, send } from 'ionicons/icons';

import { ContratoService } from '../../core/services/contrato.service';
import { MensajeService } from '../../core/services/mensaje.service';
import { NoLeidosService } from '../../core/services/no-leidos.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { iniciales } from '../../core/utils/formato';
import { sinSoloEspacios } from '../../core/validators/validadores';
import type { Mensaje } from '../../models/mensaje.model';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonContent,
    IonFooter,
    IonTextarea,
    IonButton,
    IonIcon,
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
  readonly rutaMensajes = computed(() =>
    this.sesion.rol() === 'cliente' ? '/cliente/mensajes' : '/freelancer/mensajes',
  );
  readonly iniciales = iniciales;

  readonly nombreOtro = signal('');
  readonly proyectos = signal<string[]>([]);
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
    addIcons({ checkmarkOutline, checkmarkDoneOutline, send });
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

  // Igual que la web muestra la hora; si el mensaje no es de hoy, se antepone el día
  horaDe(fecha: string): string {
    const d = new Date(fecha);
    const hora = d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === new Date().toDateString()) return hora;
    return `${d.toLocaleDateString('es', { day: '2-digit', month: '2-digit' })} ${hora}`;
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
      const activos = conEsaPersona.filter((c) => c.estado === 'activo');
      this.nombreOtro.set(conEsaPersona[0]?.nombre_contraparte ?? 'Conversación');
      this.proyectos.set(
        (activos.length ? activos : conEsaPersona).map((c) => c.titulo_proyecto ?? '').filter(Boolean),
      );
      // el trigger del backend solo deja escribir con un contrato activo; aquí solo se oculta el campo
      this.hayContratoActivo.set(activos.length > 0);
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
      this.error.set(mensajeDeError(e));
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
