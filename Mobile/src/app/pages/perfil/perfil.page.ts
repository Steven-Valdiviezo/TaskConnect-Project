import { DatePipe, DecimalPipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, star, starOutline } from 'ionicons/icons';

import { AuthService } from '../../core/services/auth.service';
import { AvisoService } from '../../core/services/aviso.service';
import { CalificacionService } from '../../core/services/calificacion.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { PagoService } from '../../core/services/pago.service';
import { SesionService } from '../../core/services/sesion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { mensajeDeError } from '../../core/utils/errores';
import { iniciales } from '../../core/utils/formato';
import { netoFreelancer } from '../../core/utils/montos';
import {
  mensajeError,
  nombreCompleto,
  normalizar,
  sinSoloEspacios,
  telefonoEcuador,
} from '../../core/validators/validadores';
import type { Calificacion } from '../../models/calificacion.model';
import type { Profesion } from '../../models/catalogo.model';
import type { PerfilCliente, PerfilFreelancer, PerfilRespuesta } from '../../models/usuario.model';
import { CampanaComponent } from '../../shared/campana/campana.component';

type Resena = Calificacion & { nombre_calificador?: string };

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonSpinner,
    IonBadge,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonCard,
    IonCardContent,
    CampanaComponent,
  ],
})
export class PerfilPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usuarios = inject(UsuarioService);
  private readonly auth = inject(AuthService);
  private readonly sesion = inject(SesionService);
  private readonly catalogo = inject(CatalogoService);
  private readonly calificaciones = inject(CalificacionService);
  private readonly pagos = inject(PagoService);
  private readonly aviso = inject(AvisoService);

  readonly esFreelancer = computed(() => this.sesion.rol() === 'freelancer');
  readonly datos = signal<PerfilRespuesta | null>(null);
  readonly profesiones = signal<Profesion[]>([]);
  readonly cargando = signal(true);
  readonly editando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  readonly msg = mensajeError;
  readonly iniciales = iniciales;
  readonly estrellas = [1, 2, 3, 4, 5];

  // Estadísticas del freelancer (como el perfil de la web)
  readonly reputacion = signal(0);
  readonly contratosCompletados = signal(0);
  readonly ingresosTotales = signal(0);
  readonly resenas = signal<Resena[]>([]);

  // Mismas reglas que perfil-cliente y perfil-freelancer de la web
  readonly form = this.fb.group({
    nombre: ['', [Validators.required, sinSoloEspacios, nombreCompleto, Validators.maxLength(100)]],
    telefono: ['', [telefonoEcuador]],
    empresa: ['', [Validators.maxLength(30)]],
    direccion: ['', [Validators.maxLength(100)]],
    id_profesion: [null as number | null],
    experiencia: [0 as number | null, [Validators.min(0), Validators.max(60), Validators.pattern(/^\d+$/)]],
    descripcion: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    addIcons({ createOutline, star, starOutline });
    this.form.disable(); // solo lectura hasta tocar "Editar"
  }

  async ngOnInit(): Promise<void> {
    if (this.esFreelancer()) {
      this.form.controls.id_profesion.setValidators([Validators.required]);
      this.form.controls.descripcion.setValidators([
        Validators.required,
        sinSoloEspacios,
        Validators.minLength(20),
        Validators.maxLength(500),
      ]);
    }
    await this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const datos = await this.usuarios.perfil();
      this.datos.set(datos);
      this.llenarFormulario(datos);
      if (this.esFreelancer()) await this.cargarEstadisticas(datos.usuario.id_usuario);
    } catch (e) {
      this.error.set(/*mensajeError(null) ||*/ mensajeDeError(e)); // para que el mensaje de error sea el del servidor
    } finally {
      this.cargando.set(false);
    }
  }

  editar(): void {
    this.editando.set(true);
    this.form.enable();
  }

  cancelar(): void {
    const datos = this.datos();
    if (datos) this.llenarFormulario(datos);
    this.form.disable();
    this.editando.set(false);
    this.error.set(null);
  }

  async guardar(): Promise<void> {
    if (this.guardando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.error.set(null);
    const v = this.form.getRawValue();
    const base = {
      nombre: normalizar(v.nombre),
      telefono: String(v.telefono ?? '').replace(/[\s-]/g, '') || undefined,
    };
    try {
      const datos = await this.usuarios.actualizar(
        this.esFreelancer()
          ? {
              ...base,
              id_profesion: Number(v.id_profesion),
              experiencia: Number(v.experiencia ?? 0),
              descripcion: String(v.descripcion ?? '').trim(),
            }
          : { ...base, empresa: v.empresa || undefined, direccion: v.direccion || undefined },
      );
      // el backend no devuelve el correo al actualizar: se conserva el que ya teníamos
      const anterior = this.datos();
      this.datos.set({ ...datos, usuario: { ...anterior?.usuario, ...datos.usuario } } as PerfilRespuesta);
      await this.sesion.actualizarNombre(datos.usuario.nombre); // el trigger lo guarda en MAYÚSCULAS
      this.form.disable();
      this.editando.set(false);
      await this.aviso.mostrar('Perfil actualizado.');
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.guardando.set(false);
    }
  }

  async cambiarCuenta(): Promise<void> {
    await this.auth.cambiarCuenta();
  }

  async salir(): Promise<void> {
    await this.auth.cerrarSesion();
  }

  private llenarFormulario(datos: PerfilRespuesta): void {
    const perfil = datos.perfil as (PerfilCliente & PerfilFreelancer) | null;
    this.form.reset({
      nombre: datos.usuario.nombre,
      telefono: datos.usuario.telefono ?? '',
      empresa: perfil?.empresa ?? '',
      direccion: perfil?.direccion ?? '',
      id_profesion: perfil?.id_profesion ?? null,
      experiencia: perfil?.experiencia ?? 0,
      descripcion: perfil?.descripcion ?? '',
    });
  }

  private async cargarEstadisticas(idUsuario: number): Promise<void> {
    const idFreelancer = this.sesion.usuario()?.id_freelancer;
    const [profesiones, filas, resenas, reputacion] = await Promise.all([
      this.catalogo.profesiones(),
      this.pagos.filasDeMisContratos(),
      this.calificaciones.recibidasPor(idUsuario),
      idFreelancer ? this.calificaciones.reputacionDe(idFreelancer) : Promise.resolve(0),
    ]);
    this.profesiones.set(profesiones);
    this.contratosCompletados.set(filas.filter((f) => f.contrato.estado === 'completado').length);
    this.ingresosTotales.set(filas.reduce((a, f) => a + (f.pago?.estado === 'pagado' ? netoFreelancer(f.pago) : 0), 0));
    this.resenas.set(resenas);
    this.reputacion.set(reputacion);
  }
}
