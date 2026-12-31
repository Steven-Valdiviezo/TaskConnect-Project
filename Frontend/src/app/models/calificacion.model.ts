export interface Calificacion {
  id_calificacion: number;
  id_contrato: number;
  id_calificador: number;
  id_calificado: number;
  nombre_calificador?: string;
  puntuacion: number;
  comentario?: string;
  fecha: string;
}