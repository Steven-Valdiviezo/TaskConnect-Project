import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { EnlaceService } from './core/services/enlace.service';
import { NoLeidosService } from './core/services/no-leidos.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Escucha los enlaces del login desde que arranca la app
    void inject(EnlaceService).iniciar();
    // Prepara el canal de notificaciones y el contador de mensajes no leídos
    void inject(NoLeidosService).iniciar();
  }
}