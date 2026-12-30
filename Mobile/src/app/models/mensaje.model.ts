// Copiado de Frontend/src/app/models/mensaje.model.ts — mantener sincronizado.
export interface Mensaje {
  id_mensaje: number;
  remitente: number;
  destinatario: number;
  contenido: string;
  fecha_envio: string;
  leido: boolean;
}
