// ion-input type="number" puede entregar texto; vacío o inválido = null
export function aNumero(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

// Color de Ionic para el estado de una propuesta
export function colorEstadoPropuesta(estado: string): string {
  if (estado === 'aceptada') return 'success';
  if (estado === 'rechazada') return 'medium';
  return 'warning'; // pendiente
}