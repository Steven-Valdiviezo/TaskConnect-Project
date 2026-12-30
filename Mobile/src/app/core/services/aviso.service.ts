// Mobile/src/app/core/services/aviso.service.ts
import { Injectable, inject } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class AvisoService {
  private readonly toast = inject(ToastController);
  private readonly alertas = inject(AlertController);

  // Los errores duran más en pantalla para alcanzar a leerlos
  async mostrar(mensaje: string, color: 'success' | 'danger' | 'medium' = 'success'): Promise<void> {
    const t = await this.toast.create({
      message: mensaje,
      duration: color === 'danger' ? 4000 : 2500,
      color,
      position: 'top',
    });
    await t.present();
  }

  // Diálogo de confirmación: devuelve true solo si se tocó el botón de confirmar
  async confirmar(titulo: string, mensaje: string, textoOk: string): Promise<boolean> {
    const alerta = await this.alertas.create({
      header: titulo,
      message: mensaje,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: textoOk, role: 'confirm' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    return role === 'confirm';
  }
}
