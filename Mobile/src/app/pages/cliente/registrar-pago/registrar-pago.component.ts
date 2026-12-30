import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { calcularIva, redondear2 } from '../../../core/utils/montos';
import { maxDosDecimales } from '../../../core/validators/validadores';
import type { MetodoPago } from '../../../models/catalogo.model';
import type { Contrato } from '../../../models/contrato.model';

// Formulario "Registrar pago" de la web en una ventana. Pago SIMULADO: queda pendiente hasta "Marcar pagado".
@Component({
  selector: 'app-registrar-pago',
  templateUrl: './registrar-pago.component.html',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonSelect,
    IonSelectOption,
    IonInput,
  ],
})
export class RegistrarPagoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly modal = inject(ModalController);

  // Los pasa ContratosPage (componentProps)
  contrato!: Contrato;
  metodos: MetodoPago[] = [];
  tarifaIva = 0.15;

  readonly form = this.fb.group({
    id_metodo_pago: [null as number | null, Validators.required],
    adicional: [0 as number | null, [Validators.min(0), maxDosDecimales]],
  });
  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  // Mismos cálculos que la web. La comisión total (10%) la calcula el trigger y cada parte paga la mitad.
  readonly adicional = computed(() => Number(this.valores().adicional) || 0);
  readonly monto = computed(() => redondear2(this.base() + this.adicional()));
  readonly iva = computed(() => calcularIva(this.monto(), this.tarifaIva));
  readonly comision = computed(() => redondear2(this.monto() * 0.1));
  readonly totalCliente = computed(() => redondear2(this.monto() + this.iva() + this.comision() / 2));
  readonly recibeFreelancer = computed(() => redondear2(this.monto() - this.comision() / 2));
  readonly superaMargen = computed(() => this.adicional() > this.margen());

  base(): number {
    return Number(this.contrato?.monto_propuesto ?? 0);
  }

  // Lo que todavía cabe dentro del presupuesto (el trigger rechaza pagos mayores al presupuesto)
  margen(): number {
    return Math.max(0, redondear2(Number(this.contrato?.presupuesto ?? 0) - this.base()));
  }

  pct(): number {
    return +(this.tarifaIva * 100).toFixed(2);
  }

  confirmar(): void {
    if (this.form.invalid || this.superaMargen()) {
      this.form.markAllAsTouched();
      return;
    }
    const idMetodo = Number(this.form.getRawValue().id_metodo_pago);
    void this.modal.dismiss({ id_metodo_pago: idMetodo, monto: this.monto() }, 'confirm');
  }

  cancelar(): void {
    void this.modal.dismiss(null, 'cancel');
  }
}
