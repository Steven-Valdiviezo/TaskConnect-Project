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
  if (estado === 'cancelada') return 'danger';
  return 'warning'; // pendiente
}

// Color de Ionic para el estado de un proyecto
export function colorEstadoProyecto(estado: string): string {
  if (estado === 'abierto') return 'primary';
  if (estado === 'ejecucion') return 'warning';
  if (estado === 'finalizado') return 'success';
  return 'medium'; // cancelado
}

// Color de Ionic para el estado de un contrato
export function colorEstadoContrato(estado: string): string {
  if (estado === 'activo') return 'warning';
  if (estado === 'completado') return 'success';
  return 'medium'; // cancelado
}

// Iniciales del nombre para el círculo de avatar (como en la web)
export function iniciales(nombre?: string | null): string {
  return (nombre ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}
