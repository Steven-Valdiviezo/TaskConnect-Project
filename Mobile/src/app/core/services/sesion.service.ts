import { Injectable, computed, signal } from '@angular/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

import type { SesionUsuario } from '../../models/usuario.model';

// Mismos nombres de clave que usa la web
const CLAVE_TOKEN = 'tc_token';
const CLAVE_USUARIO = 'tc_usuario';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly _token = signal<string | null>(null);
  private readonly _usuario = signal<SesionUsuario | null>(null);

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly rol = computed(() => this._usuario()?.rol ?? null);
  readonly estaAutenticado = computed(() => this.tokenVigente(this._token()));

  // Se llama una vez al abrir la app: recupera la sesión guardada (si sigue vigente)
  async cargar(): Promise<void> {
    try {
      const token = await SecureStorage.get(CLAVE_TOKEN);
      const usuarioJson = await SecureStorage.get(CLAVE_USUARIO);

      if (typeof token === 'string' && typeof usuarioJson === 'string' && this.tokenVigente(token)) {
        this._token.set(token);
        this._usuario.set(JSON.parse(usuarioJson));
      } else {
        await this.cerrar(); // no hay sesión, está incompleta o el token ya expiró
      }
    } catch (error) {
      // Nunca se imprime el token, solo el aviso
      console.warn('No se pudo leer la sesión guardada', error);
      await this.cerrar();
    }
  }

  // Se llama después de un login correcto (fase 2)
  async guardar(token: string, usuario: SesionUsuario): Promise<void> {
    await SecureStorage.set(CLAVE_TOKEN, token);
    // el usuario se guarda como texto JSON para evitar conversiones automáticas del plugin
    await SecureStorage.set(CLAVE_USUARIO, JSON.stringify(usuario));
    this._token.set(token);
    this._usuario.set(usuario);
  }

  // Cierre de sesión manual o por un 401 del backend
  async cerrar(): Promise<void> {
    try {
      await SecureStorage.remove(CLAVE_TOKEN);
      await SecureStorage.remove(CLAVE_USUARIO);
    } catch {
      // si no había nada guardado, no pasa nada
    }
    this._token.set(null);
    this._usuario.set(null);
  }

  // Misma lógica que la web: lee "exp" del JWT (sin verificar la firma; eso lo hace el backend)
  private tokenVigente(token: string | null): boolean {
    if (!token) return false;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return !!payload.exp && payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}