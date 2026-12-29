import type { OnInit} from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import {
  IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/angular';

import { AuthService } from '../../core/services/auth.service';
import { SesionService } from '../../core/services/sesion.service';
import { RespuestaInvalidaError, mensajeDeError } from '../../core/utils/errores';
import type { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonSpinner,
  ],
})
export class InicioPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly sesion = inject(SesionService);

  readonly usuario = this.sesion.usuario;          // lo que guardó la app al iniciar sesión
  readonly perfil = signal<Usuario | null>(null);  // lo que confirma el servidor
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    void this.verificar();
  }

  // Pide el perfil al backend: si el token no es válido, responde 401 y el interceptor cierra la sesión
  async verificar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const respuesta = await this.auth.obtenerPerfil();
      if (!respuesta?.usuario?.correo) throw new RespuestaInvalidaError('Perfil sin datos de usuario');
      this.perfil.set(respuesta.usuario);
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  async salir(): Promise<void> {
    await this.auth.cerrarSesion();
  }

  async cambiarCuenta(): Promise<void> {
    await this.auth.cambiarCuenta();
  }
}