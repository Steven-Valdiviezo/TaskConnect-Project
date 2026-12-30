import { DOCUMENT } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { EnlaceService } from './core/services/enlace.service';
import { NoLeidosService } from './core/services/no-leidos.service';
import { SesionService } from './core/services/sesion.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  private readonly documento = inject(DOCUMENT);
  private readonly sesion = inject(SesionService);

  constructor() {
    // Escucha los enlaces del login desde que arranca la app
    void inject(EnlaceService).iniciar();
    // Prepara el canal de notificaciones y el contador de mensajes no leídos
    void inject(NoLeidosService).iniciar();

    // Tema según el rol (verde cliente, azul freelancer). Va en <body> para que también lo tomen
    // las alertas, los avisos y los menús, que Ionic dibuja fuera de las páginas.
    effect(() => {
      const rol = this.sesion.rol();
      const body = this.documento.body;
      body.classList.toggle('tema-cliente', rol === 'cliente');
      body.classList.toggle('tema-freelancer', rol === 'freelancer');
      void this.pintarBarraDeEstado(rol !== null);
    });
  }

  // Barra de estado de Android del mismo color que la cabecera de la web
  private async pintarBarraDeEstado(conSesion: boolean): Promise<void> {
    try {
      await StatusBar.setBackgroundColor({ color: conSesion ? '#04342C' : '#F4FAF8' });
      await StatusBar.setStyle({ style: conSesion ? Style.Dark : Style.Light }); // Dark = letras claras
    } catch {
      // en el navegador no hay barra de estado nativa
    }
  }
}
