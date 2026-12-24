import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonInput, IonInputPasswordToggle, IonSpinner } from '@ionic/angular';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { mensajeDeError } from '../../core/utils/errores';
import { correoValido } from '../../core/validators/validadores';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [ReactiveFormsModule, IonContent, IonInput, IonInputPasswordToggle, IonButton, IonSpinner],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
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

  async entrarPrueba(): Promise<void> {
    if (!this.loginPruebaDisponible || this.cargando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // muestra los mensajes de error de cada campo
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
}