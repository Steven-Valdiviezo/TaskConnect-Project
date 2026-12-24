// Mobile/src/app/core/services/aviso.service.ts
import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class AvisoService {
  private readonly toast = inject(ToastController);

  async mostrar(mensaje: string, color: 'success' | 'danger' | 'medium' = 'success'): Promise<void> {
    const t = await this.toast.create({ message: mensaje, duration: 2500, color, position: 'top' });
    await t.present();
  }
}