import { DatePipe, DecimalPipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import type { RefresherCustomEvent, ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { debounceTime } from 'rxjs';

import { CatalogoService } from '../../../core/services/catalogo.service';
import { PropuestaService } from '../../../core/services/propuesta.service';
import { ProyectoService } from '../../../core/services/proyecto.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { aNumero } from '../../../core/utils/formato';
import type { Categoria } from '../../../models/catalogo.model';
import type { Proyecto } from '../../../models/proyecto.model';

@Component({
  selector: 'app-proyectos',
  templateUrl: './proyectos.page.html',
  styleUrls: ['./proyectos.page.scss'],
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonSpinner,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class ProyectosPage implements OnInit, ViewWillEnter {
  private readonly proyectosSrv = inject(ProyectoService);
  private readonly propuestasSrv = inject(PropuestaService);
  private readonly catalogo = inject(CatalogoService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly categorias = signal<Categoria[]>([]);
  readonly proyectos = signal<Proyecto[]>([]);
  readonly idsPostulados = signal<Set<number>>(new Set());
  readonly texto = signal('');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly errorFiltros = signal<string | null>(null);

  // Filtros que se envían al backend (RF-11)
  readonly filtros = this.fb.group({
    id_categoria: [null as number | null],
    presupuesto_min: [null as number | null, [Validators.min(0)]],
    presupuesto_max: [null as number | null, [Validators.min(0)]],
  });

  // Número de la última consulta: si llega una respuesta vieja, se descarta
  private consulta = 0;

  constructor() {
    // Los filtros se aplican solos 500 ms después del último cambio (sin botón "Aplicar")
    this.filtros.valueChanges.pipe(debounceTime(500), takeUntilDestroyed()).subscribe(() => void this.cargar());
  }

  // Igual que la web: solo proyectos abiertos y búsqueda por texto en título o descripción
  readonly visibles = computed(() => {
    const t = this.texto().toLowerCase().trim();
    return this.proyectos().filter(
      (p) =>
        p.estado === 'abierto' && (!t || p.titulo.toLowerCase().includes(t) || p.descripcion.toLowerCase().includes(t)),
    );
  });

  async ngOnInit(): Promise<void> {
    try {
      this.categorias.set(await this.catalogo.categorias());
    } catch {
      // sin categorías el filtro queda solo con "Todas"; la lista igual carga
    }
  }

  // Ionic: se ejecuta cada vez que se entra a la pestaña (por ejemplo, al volver de enviar una propuesta)
  ionViewWillEnter(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    const n = ++this.consulta; // una consulta nueva deja sin efecto las anteriores que sigan en camino
    const f = this.filtros.getRawValue();
    const min = aNumero(f.presupuesto_min);
    const max = aNumero(f.presupuesto_max);

    if (this.filtros.invalid) {
      this.errorFiltros.set('Los presupuestos no pueden ser negativos.');
      this.cargando.set(false);
      return;
    }
    if (min !== null && max !== null && min > max) {
      this.errorFiltros.set('El presupuesto mínimo no puede ser mayor al máximo.');
      this.cargando.set(false);
      return;
    }

    this.errorFiltros.set(null);
    this.error.set(null);
    this.cargando.set(true);
    try {
      const [proyectos, mias] = await Promise.all([
        this.proyectosSrv.listar({ id_categoria: f.id_categoria, presupuesto_min: min, presupuesto_max: max }),
        this.propuestasSrv.misEnviadas(),
      ]);
      if (n !== this.consulta) return; // ya hay una consulta más nueva
      this.proyectos.set(proyectos);
      this.idsPostulados.set(new Set(mias.map((p) => p.id_proyecto)));
    } catch (e) {
      if (n === this.consulta) this.error.set(mensajeDeError(e));
    } finally {
      if (n === this.consulta) this.cargando.set(false);
    }
  }

  // reset() dispara valueChanges, así que la lista se recarga sola
  limpiar(): void {
    this.filtros.reset({ id_categoria: null, presupuesto_min: null, presupuesto_max: null });
  }

  buscar(evento: Event): void {
    this.texto.set(String((evento as CustomEvent).detail?.value ?? ''));
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await evento.target.complete();
  }

  abrir(p: Proyecto): void {
    void this.router.navigate(['/freelancer/proyectos', p.id_proyecto]);
  }
}
