import { Component, computed, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { briefcase, checkmark, ellipseOutline } from 'ionicons/icons';

import { AuthService } from '../../core/services/auth.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { mensajeDeError } from '../../core/utils/errores';
import {
  contrasenasIguales,
  correoRegistro,
  evaluarContrasena,
  fuerzaContrasena,
  mensajeError,
  nombreCompleto,
  normalizar,
  politicaContrasena,
  sinSoloEspacios,
  telefonoEcuador,
} from '../../core/validators/validadores';
import type { Profesion } from '../../models/catalogo.model';
import type { RegistroPayload } from '../../models/usuario.model';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonInput,
    IonInputPasswordToggle,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class RegistroPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly catalogo = inject(CatalogoService);
  private readonly router = inject(Router);

  readonly profesiones = signal<Profesion[]>([]);
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly exito = signal(false);
  readonly msg = mensajeError;

  // Mismas reglas que el registro de la web (el backend las repite)
  readonly form = this.fb.group(
    {
      rol: ['cliente' as 'cliente' | 'freelancer', Validators.required],
      nombre: ['', [Validators.required, sinSoloEspacios, nombreCompleto, Validators.maxLength(100)]],
      correo: ['', [Validators.required, correoRegistro]],
      contrasena: ['', [Validators.required, politicaContrasena]],
      confirmar: ['', Validators.required],
      telefono: ['', [telefonoEcuador]],
      empresa: ['', [Validators.maxLength(30)]],
      direccion: ['', [Validators.maxLength(100)]],
      id_profesion: [null as number | null],
      descripcion: ['', [Validators.maxLength(500)]],
      experiencia: [0 as number | null, [Validators.min(0), Validators.max(60), Validators.pattern(/^\d+$/)]],
    },
    { validators: contrasenasIguales },
  );

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  readonly esFreelancer = computed(() => this.valores().rol === 'freelancer');
  // Chips de requisitos y barra de fortaleza, que se recalculan mientras escribe
  readonly reglas = computed(() => {
    const v = this.valores();
    return evaluarContrasena(v.contrasena ?? '', v.correo ?? '', v.nombre ?? '');
  });
  readonly fuerza = computed(() => {
    const v = this.valores();
    return fuerzaContrasena(v.contrasena ?? '', v.correo ?? '', v.nombre ?? '');
  });

  constructor() {
    addIcons({ briefcase, checkmark, ellipseOutline });
    const c = this.form.controls;
    // la contraseña no puede contener el nombre ni el correo: si cambian, se vuelve a validar
    c.correo.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => c.contrasena.updateValueAndValidity());
    c.nombre.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => c.contrasena.updateValueAndValidity());
    // profesión y descripción solo son obligatorias para el freelancer
    c.rol.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.ajustarPorRol());
  }

  async ngOnInit(): Promise<void> {
    this.ajustarPorRol();
    try {
      this.profesiones.set(await this.catalogo.profesiones());
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async crear(): Promise<void> {
    if (this.enviando()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Revisa los campos marcados en rojo.');
      return;
    }
    const v = this.form.getRawValue();
    const base = {
      nombre: normalizar(v.nombre),
      correo: String(v.correo ?? '')
        .trim()
        .toLowerCase(),
      contrasena: String(v.contrasena),
      telefono: String(v.telefono ?? '').replace(/[\s-]/g, '') || undefined,
    };
    const datos: RegistroPayload =
      v.rol === 'freelancer'
        ? {
            ...base,
            rol: 'freelancer',
            perfil: {
              id_profesion: Number(v.id_profesion),
              descripcion: String(v.descripcion ?? '').trim(),
              experiencia: Number(v.experiencia ?? 0),
            },
          }
        : { ...base, rol: 'cliente', perfil: { empresa: v.empresa || undefined, direccion: v.direccion || undefined } };

    this.error.set(null);
    this.enviando.set(true);
    try {
      await this.auth.registrar(datos);
      this.exito.set(true);
      this.form.reset({ rol: 'cliente', experiencia: 0 });
      setTimeout(() => void this.router.navigateByUrl('/login', { replaceUrl: true }), 1500);
    } catch (e) {
      this.error.set(mensajeDeError(e)); // ej. "Ya existe un usuario registrado con ese correo"
    } finally {
      this.enviando.set(false);
    }
  }

  irAlLogin(): void {
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private ajustarPorRol(): void {
    const { id_profesion, descripcion } = this.form.controls;
    if (this.form.controls.rol.value === 'freelancer') {
      id_profesion.setValidators([Validators.required]);
      descripcion.setValidators([
        Validators.required,
        sinSoloEspacios,
        Validators.minLength(20),
        Validators.maxLength(500),
      ]);
    } else {
      id_profesion.clearValidators();
      descripcion.setValidators([Validators.maxLength(500)]);
    }
    id_profesion.updateValueAndValidity();
    descripcion.updateValueAndValidity();
  }
}
