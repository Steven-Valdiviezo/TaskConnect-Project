import { Component, inject } from '@angular/core';
import { IonBadge, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chatbubblesOutline, clipboardOutline, folderOpenOutline, personCircleOutline } from 'ionicons/icons';

import { NoLeidosService } from '../../../core/services/no-leidos.service';

@Component({
  selector: 'app-cliente-tabs',
  template: `
    <ion-tabs>
      <!-- "desplazable": si no caben todas las secciones, la barra se arrastra hacia los lados -->
      <ion-tab-bar slot="bottom" class="desplazable">
        <ion-tab-button tab="proyectos">
          <ion-icon name="folder-open-outline"></ion-icon>
          <ion-label>Mis proyectos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="contratos">
          <ion-icon name="clipboard-outline"></ion-icon>
          <ion-label>Contratos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="mensajes">
          <ion-icon name="chatbubbles-outline"></ion-icon>
          <ion-label>Mensajes</ion-label>
          @if (noLeidos.total() > 0) {
            <ion-badge class="no-leidos">{{ noLeidos.total() }}</ion-badge>
          }
        </ion-tab-button>
        <ion-tab-button tab="perfil">
          <ion-icon name="person-circle-outline"></ion-icon>
          <ion-label>Perfil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge],
})
export class ClienteTabsPage {
  readonly noLeidos = inject(NoLeidosService);

  constructor() {
    addIcons({ folderOpenOutline, clipboardOutline, chatbubblesOutline, personCircleOutline });
  }
}