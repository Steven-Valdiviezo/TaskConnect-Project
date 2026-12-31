import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DialogoService } from '../../../core/services/dialogo.service';

// Colores de cada panel: azul para el freelancer y verde para los demás
const VERDE = { fondo: '#142b21', borde: '#1c3c2d', titulo: '#cce8d8', texto: '#9fc2ae', boton: '#5DCAA5', textoBoton: '#04342C' };
const AZUL = { fondo: '#162234', borde: '#1c2d3c', titulo: '#cde0f0', texto: '#8ea8c2', boton: '#60b4e8', textoBoton: '#0d1420' };

@Component({
  selector: 'app-dialogo-global',
  imports: [],
  templateUrl: './dialogo-global.html',
  styleUrl: './dialogo-global.css',
})
export class DialogoGlobal {
  private auth = inject(AuthService);
  dialogo = inject(DialogoService);
  color = computed(() => (this.auth.rol() === 'freelancer' ? AZUL : VERDE));
}