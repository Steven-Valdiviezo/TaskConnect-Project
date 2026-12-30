// Convierte cualquier error en un mensaje que el usuario entienda.
import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

// Se lanza cuando el servidor responde, pero no con los datos que esperábamos
export class RespuestaInvalidaError extends Error {}

// El backend autenticó bien, pero la app móvil no atiende ese rol (administrador)
export class RolNoPermitidoError extends Error {}

export function mensajeDeError(error: unknown): string {
  if (error instanceof TimeoutError) {
    return 'El servidor tardó demasiado en responder. Inténtalo de nuevo.';
  }
  if (error instanceof RespuestaInvalidaError) {
    return 'El servidor respondió con datos inesperados. Inténtalo más tarde.';
  }
  if (error instanceof RolNoPermitidoError) {
    return 'La app móvil es solo para clientes y freelancers. El administrador usa la versión web.';
  }
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.';
    // 200 pero el cuerpo no era JSON (por ejemplo, una página HTML de error)
    if (error.status >= 200 && error.status < 300)
      return 'El servidor respondió con datos inesperados. Inténtalo más tarde.';
    // En los 5xx NUNCA mostramos el texto del backend: podría traer detalles internos
    if (error.status >= 500) return 'El servidor tuvo un problema. Inténtalo en unos minutos.';

    // Los 4xx del backend traen un "mensaje" pensado para el usuario (validaciones, triggers, permisos)
    const mensaje = error.error?.mensaje;
    if (typeof mensaje === 'string' && mensaje.trim()) return mensaje;
    if (error.status === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión.';
    if (error.status === 403) return 'No tienes permiso para realizar esta acción.';
    if (error.status === 404) return 'No se encontró lo que buscabas.';
  }
  return 'Ocurrió un error inesperado.';
}

// Comprueba que la API devolvió una lista; si no, la respuesta no es válida (RF-09)
export function exigirLista<T>(valor: T[] | null | undefined, origen: string): T[] {
  if (!Array.isArray(valor)) throw new RespuestaInvalidaError(`${origen} no devolvió una lista`);
  return valor;
}
