import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AvisoService } from '../../../core/services/aviso.service';
import { CatalogoService } from '../../../core/services/catalogo.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { fechaNoPasada, maxDosDecimales, mensajeError, sinSoloEspacios } from '../../../core/validators/validadores';
import type { Categoria } from '../../../models/catalogo.model';

@Component({
  selector: 'app-publicar-proyecto',
  templateUrl: './publicar.page.html',
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class PublicarProyectoPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly catalogo = inject(CatalogoService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly categorias = signal<Categoria[]>([]);
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly msg = mensajeError;
  // fecha mínima del calendario: hoy en hora local (yyyy-mm-dd)
  readonly hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  // Mismas reglas que publicar-proyecto de la web (el backend las vuelve a validar)
  readonly form = this.fb.group({
    titulo: ['', [Validators.required, sinSoloEspacios, Validators.minLength(5), Validators.maxLength(150)]],
    id_categoria: [null as number | null, Validators.required],
    presupuesto: [
      null as number | null,
      [Validators.required, Validators.min(1), Validators.max(1000000), maxDosDecimales],
    ],
    descripcion: ['', [Validators.required, sinSoloEspacios, Validators.minLength(20), Validators.maxLength(2000)]],
    fecha_entrega: ['', [fechaNoPasada]],
  });

  async ngOnInit(): Promise<void> {
    try {
      this.categorias.set(await this.catalogo.categorias());
    } catch (e) {
      this.error.set(mensajeDeError(e));
    }
  }

  async publicar(): Promise<void> {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    const v = this.form.getRawValue();
    try {
      await this.proyectosSrv.crear({
        titulo: String(v.titulo).trim(),
        descripcion: String(v.descripcion).trim(),
        presupuesto: Number(v.presupuesto),
        id_categoria: Number(v.id_categoria),
        fecha_entrega: v.fecha_entrega || undefined,
      });
      await this.aviso.mostrar('Proyecto publicado.');
      this.form.reset();
      await this.router.navigateByUrl('/cliente/proyectos');
    } catch (e) {
      this.error.set(mensajeDeError(e));
    } finally {
      this.enviando.set(false);
    }
  }
}
