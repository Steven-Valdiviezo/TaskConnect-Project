import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { clipboardOutline, folderOpenOutline, personCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-cliente-tabs',
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="proyectos">
          <ion-icon name="folder-open-outline"></ion-icon>
          <ion-label>Mis proyectos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="contratos">
          <ion-icon name="clipboard-outline"></ion-icon>
          <ion-label>Contratos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="perfil">
          <ion-icon name="person-circle-outline"></ion-icon>
          <ion-label>Perfil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class ClienteTabsPage {
  constructor() {
    addIcons({ folderOpenOutline, clipboardOutline, personCircleOutline });
  }
}