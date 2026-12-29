import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { EnlaceService } from './core/services/enlace.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Escucha los enlaces del login desde que arranca la app
    void inject(EnlaceService).iniciar();
  }
}