import { Component, ElementRef, inject } from '@angular/core';
import { IonBadge, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  cardOutline,
  chatbubblesOutline,
  clipboardOutline,
  folderOpenOutline,
  gridOutline,
  peopleOutline,
  personCircleOutline,
  starOutline,
} from 'ionicons/icons';

import { NoLeidosService } from '../../../core/services/no-leidos.service';

@Component({
  selector: 'app-cliente-tabs',
  template: `
    <ion-tabs (ionTabsDidChange)="centrar($event)">
      <!-- "desplazable": las 9 secciones no caben, así que la barra se arrastra hacia los lados -->
      <ion-tab-bar slot="bottom" class="desplazable">
        <ion-tab-button tab="dashboard">
          <ion-icon name="grid-outline"></ion-icon>
          <ion-label>Dashboard</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="proyectos">
          <ion-icon name="folder-open-outline"></ion-icon>
          <ion-label>Mis proyectos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="publicar">
          <ion-icon name="add-circle-outline"></ion-icon>
          <ion-label>Publicar</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="propuestas">
          <ion-icon name="people-outline"></ion-icon>
          <ion-label>Propuestas</ion-label>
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
        <ion-tab-button tab="pagos">
          <ion-icon name="card-outline"></ion-icon>
          <ion-label>Pagos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="calificaciones">
          <ion-icon name="star-outline"></ion-icon>
          <ion-label>Calificaciones</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="perfil">
          <ion-icon name="person-circle-outline"></ion-icon>
          <ion-label>Mi perfil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge],
})
export class ClienteTabsPage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly noLeidos = inject(NoLeidosService);

  constructor() {
    addIcons({
      gridOutline,
      folderOpenOutline,
      addCircleOutline,
      peopleOutline,
      clipboardOutline,
      chatbubblesOutline,
      cardOutline,
      starOutline,
      personCircleOutline,
    });
  }

  // Si la sección elegida quedó fuera de la pantalla, la barra se desliza hasta ella
  centrar(evento: { tab: string }): void {
    const boton = this.host.nativeElement.querySelector(`ion-tab-button[tab="${evento.tab}"]`);
    boton?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}
