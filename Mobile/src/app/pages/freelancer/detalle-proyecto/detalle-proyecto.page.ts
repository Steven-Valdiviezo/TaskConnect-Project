import { DatePipe, DecimalPipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { PropuestaService } from '../../../core/services/propuesta.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { colorEstadoPropuesta } from '../../../core/utils/formato';
import { maxDosDecimales, sinSoloEspacios } from '../../../core/validators/validadores';
import type { Propuesta } from '../../../models/propuesta.model';
import type { Proyecto } from '../../../models/proyecto.model';

@Component({
  selector: 'app-detalle-proyecto',
  templateUrl: './detalle-proyecto.page.html',
  styleUrls: ['./detalle-proyecto.page.scss'],
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSpinner,
    IonBadge,
    IonCard,
    IonCardContent,
    IonInput,
    IonTextarea,
    IonButton,
  ],
})
export class DetalleProyectoPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly aviso = inject(AvisoService);

  readonly proyecto = signal<Proyecto | null>(null);
  readonly miPropuesta = signal<Propuesta | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly errorEnvio = signal<string | null>(null);
  readonly colorEstado = colorEstadoPropuesta;

  // Mismas reglas que detalle-proyecto.ts de la web (el máximo = presupuesto se agrega al cargar)
  readonly form = this.fb.group({
    monto_propuesto: [null as number | null, [Validators.required, Validators.min(1), maxDosDecimales]],
    mensaje: ['', [Validators.required, sinSoloEspacios, Validators.minLength(20), Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cargando.set(true);
    this.error.set(null);
    try {
      const [proyecto, mias] = await Promise.all([this.proyectosSrv.obtener(id), this.propuestasSrv.misEnviadas()]);
      this.proyecto.set(proyecto);
      // La BD no permite dos propuestas del mismo freelancer al mismo proyecto (UNIQUE + trigger)
      this.miPropuesta.set(mias.find((p) => p.id_proyecto === id) ?? null);

      const monto = this.form.controls.monto_propuesto;
      monto.addValidators(Validators.max(Number(proyecto.presupuesto)));
      monto.updateValueAndValidity();
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  errorMonto(): string {
    const c = this.form.controls.monto_propuesto;
    if (c.hasError('required')) return 'Escribe el monto de tu propuesta';
    if (c.hasError('min')) return 'El monto debe ser de al menos $1';
    if (c.hasError('max')) return `No puede superar el presupuesto ($${this.proyecto()?.presupuesto})`;
    if (c.hasError('decimales')) return 'Máximo 2 decimales';
    return '';
  }

  errorMensaje(): string {
    const c = this.form.controls.mensaje;
    if (c.hasError('required') || c.hasError('soloEspacios')) return 'Escribe un mensaje para el cliente';
    if (c.hasError('minlength')) return 'El mensaje debe tener al menos 20 caracteres';
    if (c.hasError('maxlength')) return 'El mensaje no puede superar los 1000 caracteres';
    return '';
  }

  async enviar(): Promise<void> {
    const p = this.proyecto();
    if (!p || this.enviando()) return; // evita doble toque
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.errorEnvio.set(null);
    const v = this.form.getRawValue();
    try {
      await this.propuestasSrv.enviar({
        id_proyecto: p.id_proyecto,
        mensaje: String(v.mensaje).trim(),
        monto_propuesto: Number(v.monto_propuesto),
      });
      await this.aviso.mostrar('Tu propuesta fue enviada correctamente.');
      this.form.reset();
      await this.router.navigateByUrl('/freelancer/propuestas');
    } catch (e) {
      this.errorEnvio.set(mensajeDeError(e)); // aquí llegan también los mensajes de los triggers
    } finally {
      this.enviando.set(false);
    }
  }
}
