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
  private cargada = false;

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly rol = computed(() => this._usuario()?.rol ?? null);

  // Se evalúa en cada llamada (un computed no se enteraría de que el token venció con el tiempo)
  estaAutenticado(): boolean {
    return this.tokenVigente(this._token());
  }

  // Lo usan las guardias: lee la sesión guardada solo si todavía no se leyó
  async asegurarCargada(): Promise<void> {
    if (!this.cargada) await this.cargar();
  }

  // Recupera la sesión guardada (si sigue vigente)
  async cargar(): Promise<void> {
    try {
      const token = await SecureStorage.get(CLAVE_TOKEN);
      const usuarioJson = await SecureStorage.get(CLAVE_USUARIO);

      if (typeof token === 'string' && typeof usuarioJson === 'string' && this.tokenVigente(token)) {
        this._token.set(token);
        this._usuario.set(JSON.parse(usuarioJson));
      } else {
        await this.cerrar(); // no hay sesión, está incompleta o ya expiró
      }
    } catch (error) {
      console.warn('No se pudo leer la sesión guardada', error); // nunca se imprime el token
      await this.cerrar();
    } finally {
      this.cargada = true;
    }
  }

  async guardar(token: string, usuario: SesionUsuario): Promise<void> {
    await SecureStorage.set(CLAVE_TOKEN, token);
    await SecureStorage.set(CLAVE_USUARIO, JSON.stringify(usuario));
    this._token.set(token);
    this._usuario.set(usuario);
  }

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

  // Lee "exp" del JWT sin verificar la firma (eso lo hace el backend en cada petición)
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