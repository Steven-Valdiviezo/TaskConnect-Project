import { DatePipe, DecimalPipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { CalificacionService } from '../../../core/services/calificacion.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { iniciales } from '../../../core/utils/formato';
import type { PerfilPublicoFreelancer } from '../../../models/usuario.model';

// Ventana "Ver perfil" (igual que el modal de la web). Con conContacto muestra correo y teléfono.
@Component({
  selector: 'app-perfil-freelancer',
  templateUrl: './perfil-freelancer.component.html',
  styleUrls: ['./perfil-freelancer.component.scss'],
  imports: [DatePipe, DecimalPipe, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonSpinner],
})
export class PerfilFreelancerComponent implements OnInit {
  private readonly usuarios = inject(UsuarioService);
  private readonly calificaciones = inject(CalificacionService);
  private readonly modal = inject(ModalController);

  // Los pasa la pantalla que abre el modal (componentProps)
  idFreelancer = 0;
  conContacto = false;

  readonly perfil = signal<PerfilPublicoFreelancer | null>(null);
  readonly reputacion = signal(0);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly iniciales = iniciales;

  async ngOnInit(): Promise<void> {
    try {
      const [perfil, reputacion] = await Promise.all([
        this.conContacto
          ? this.usuarios.perfilConContacto(this.idFreelancer)
          : this.usuarios.perfilPublico(this.idFreelancer),
        this.calificaciones.reputacionDe(this.idFreelancer).catch(() => 0),
      ]);
      this.perfil.set(perfil);
      this.reputacion.set(reputacion);
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  cerrar(): void {
    void this.modal.dismiss();
  }
}
