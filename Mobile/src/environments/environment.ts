// Ambiente de DESARROLLO: backend local en la laptop.
// El celular llega a localhost:3000 gracias a "adb reverse tcp:3000 tcp:3000" (por el cable USB).
export const environment = {
  production: false,
  nombreAmbiente: 'desarrollo',
  apiUrl: 'http://localhost:3000/api',

  // Tiempo máximo de una petición normal (ms)
  timeoutMs: 15000,
  // Reintentos ante fallas de red o servidor caído (no se reintenta un 400/401/403)
  reintentos: 1,
  // Tiempo máximo que la pantalla "despertando" espera al servidor (ms)
  maxEsperaServidorMs: 20000,
};
