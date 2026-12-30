import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonLabel,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { briefcase } from 'ionicons/icons';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/errores';
import { correoValido } from '../../core/validators/validadores';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonSpinner,
    IonIcon,
    IonItem,
    IonLabel,
  ],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  // Mismas reglas que el login de la web
  readonly form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, correoValido]],
    contrasena: ['', [Validators.required, Validators.maxLength(64)]],
  });

  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly loginPruebaDisponible = this.auth.loginPruebaDisponible;
  readonly ambiente = environment.nombreAmbiente;

  // Cuentas guardadas en este celular (como "Cuentas abiertas" de la web)
  readonly cuentas = this.sesion.cuentas;
  readonly mostrarFormulario = signal(false);

  constructor() {
    addIcons({ briefcase });
  }

  // Login real: el backend valida la contraseña y envía el enlace de verificación al correo
  async entrar(): Promise<void> {
    if (this.cargando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.cargando.set(true);
    const { correo, contrasena } = this.form.getRawValue();
    try {
      await this.auth.login(correo.trim(), contrasena);
      this.form.reset();
      await this.router.navigateByUrl('/verificar-correo');
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  // SOLO DESARROLLO: entra sin el correo de verificación
  async entrarPrueba(): Promise<void> {
    if (!this.loginPruebaDisponible || this.cargando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.cargando.set(true);
    const { correo, contrasena } = this.form.getRawValue();
    try {
      await this.auth.loginPrueba(correo.trim(), contrasena);
      this.form.reset();
      await this.router.navigateByUrl(this.auth.rutaInicio(), { replaceUrl: true });
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  // Entra con una cuenta guardada sin pedir el correo (mientras su token siga vigente)
  async usarCuenta(idUsuario: number): Promise<void> {
    this.error.set(null);
    if (await this.sesion.activar(idUsuario)) {
      await this.router.navigateByUrl(this.auth.rutaInicio(), { replaceUrl: true });
    } else {
      this.error.set('La sesión de esa cuenta venció. Vuelve a iniciar sesión.');
    }
  }

  async quitarCuenta(idUsuario: number, evento: Event): Promise<void> {
    evento.stopPropagation(); // que no se active la cuenta al tocar "Quitar"
    await this.sesion.olvidar(idUsuario);
  }

  iniciales(nombre: string): string {
    return nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('');
  }

  registrarse(): void {
    void this.router.navigateByUrl('/registro');
  }
}
