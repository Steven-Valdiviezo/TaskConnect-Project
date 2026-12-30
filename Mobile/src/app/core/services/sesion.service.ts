import { Injectable, computed, signal } from '@angular/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

import type { SesionUsuario } from '../../models/usuario.model';

// Mismos nombres de clave que usa la web
const CLAVE_TOKEN = 'tc_token';
const CLAVE_USUARIO = 'tc_usuario';
const CLAVE_CUENTAS = 'tc_cuentas';

// Cuenta que ya pasó la verificación y cuyo token sigue vigente (igual que "Cuentas abiertas" de la web)
export interface CuentaGuardada {
  token: string;
  usuario: SesionUsuario;
}

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly _token = signal<string | null>(null);
  private readonly _usuario = signal<SesionUsuario | null>(null);
  private readonly _cuentas = signal<CuentaGuardada[]>([]);
  private cargada = false;

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly rol = computed(() => this._usuario()?.rol ?? null);

  // Cuentas guardadas en este celular: permiten cambiar de cuenta sin volver a verificar el correo
  readonly cuentas = computed(() => this._cuentas().filter((c) => this.tokenVigente(c.token)));

  // Se evalúa en cada llamada (un computed no se enteraría de que el token venció con el tiempo)
  estaAutenticado(): boolean {
    return this.tokenVigente(this._token());
  }

  // Lo usan las guardias: lee la sesión guardada solo si todavía no se leyó
  async asegurarCargada(): Promise<void> {
    if (!this.cargada) await this.cargar();
  }

  // Recupera las cuentas guardadas y la cuenta activa (si siguen vigentes)
  async cargar(): Promise<void> {
    try {
      const cuentasJson = await SecureStorage.get(CLAVE_CUENTAS);
      const lista: unknown = typeof cuentasJson === 'string' ? JSON.parse(cuentasJson) : [];
      const vigentes = Array.isArray(lista)
        ? (lista as CuentaGuardada[]).filter((c) => c?.usuario?.id_usuario && this.tokenVigente(c.token))
        : [];
      await this.guardarCuentas(vigentes); // las vencidas se borran

      const token = await SecureStorage.get(CLAVE_TOKEN);
      const usuarioJson = await SecureStorage.get(CLAVE_USUARIO);
      if (typeof token === 'string' && typeof usuarioJson === 'string' && this.tokenVigente(token)) {
        await this.guardar(token, JSON.parse(usuarioJson)); // también la agrega a la lista si no estaba
      } else {
        await this.limpiarActiva();
      }
    } catch (error) {
      console.warn('No se pudo leer la sesión guardada', error); // nunca se imprime el token
      this._cuentas.set([]);
      await this.limpiarActiva();
    } finally {
      this.cargada = true;
    }
  }

  // Deja esta cuenta como activa y la agrega (o actualiza) en la lista de cuentas guardadas
  async guardar(token: string, usuario: SesionUsuario): Promise<void> {
    await SecureStorage.set(CLAVE_TOKEN, token);
    await SecureStorage.set(CLAVE_USUARIO, JSON.stringify(usuario));
    this._token.set(token);
    this._usuario.set(usuario);

    const otras = this._cuentas().filter((c) => c.usuario.id_usuario !== usuario.id_usuario);
    await this.guardarCuentas([...otras, { token, usuario }]);
  }

  // Después de editar el perfil: actualiza el nombre que muestra la app y la lista de cuentas.
  // El token no cambia (el nombre del JWT se renueva en el próximo login).
  async actualizarNombre(nombre: string): Promise<void> {
    const token = this._token();
    const usuario = this._usuario();
    if (!token || !usuario) return;
    await this.guardar(token, { ...usuario, nombre });
  }

  // Cambia a una cuenta guardada sin pedir el correo; si su token venció, la quita
  async activar(idUsuario: number): Promise<boolean> {
    const cuenta = this._cuentas().find((c) => c.usuario.id_usuario === idUsuario);
    if (!cuenta || !this.tokenVigente(cuenta.token)) {
      await this.olvidar(idUsuario);
      return false;
    }
    await this.guardar(cuenta.token, cuenta.usuario);
    return true;
  }

  // Quita una cuenta de la lista (no toca la activa)
  async olvidar(idUsuario: number): Promise<void> {
    await this.guardarCuentas(this._cuentas().filter((c) => c.usuario.id_usuario !== idUsuario));
  }

  // "Cambiar de cuenta": deja de usar la activa, pero la conserva en la lista
  async desactivar(): Promise<void> {
    await this.limpiarActiva();
  }

  // "Salir" (o un 401 del servidor): cierra la cuenta activa y la quita de la lista
  async cerrar(): Promise<void> {
    const activa = this._usuario();
    if (activa) {
      try {
        await this.olvidar(activa.id_usuario);
      } catch {
        // si falla el almacenamiento, igual se limpia la sesión activa
      }
    }
    await this.limpiarActiva();
  }

  private async limpiarActiva(): Promise<void> {
    try {
      await SecureStorage.remove(CLAVE_TOKEN);
      await SecureStorage.remove(CLAVE_USUARIO);
    } catch {
      // si no había nada guardado, no pasa nada
    }
    this._token.set(null);
    this._usuario.set(null);
  }

  private async guardarCuentas(cuentas: CuentaGuardada[]): Promise<void> {
    await SecureStorage.set(CLAVE_CUENTAS, JSON.stringify(cuentas));
    this._cuentas.set(cuentas);
  }

  // Lee "exp" del JWT sin verificar la firma (eso lo hace el backend en cada petición)
  private tokenVigente(token: string | null | undefined): boolean {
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
