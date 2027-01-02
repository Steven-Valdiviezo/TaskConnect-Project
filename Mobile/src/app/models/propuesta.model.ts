// Copiado de Frontend/src/app/models/propuesta.model.ts — mantener sincronizado.
export type EstadoPropuesta = 'pendiente' | 'aceptada' | 'rechazada' | 'cancelada';

export interface Propuesta {
  id_propuesta: number;
  id_proyecto: number;
  id_freelancer: number;
  nombre_freelancer?: string;
  estado_freelancer?: 'activo' | 'inactivo';
  titulo_proyecto?: string;
  mensaje: string;
  monto_propuesto: number;
  fecha_propuesta: string;
  estado: EstadoPropuesta;
  presupuesto_proyecto?: number;
}
