// Ambiente de PRODUCCIÓN: backend en Render, solo HTTPS.
export const environment = {
  production: true,
  nombreAmbiente: 'produccion',
  apiUrl: 'https://taskconnect-project.onrender.com/api',

  // Render gratis "duerme": la primera petición puede tardar bastante
  timeoutMs: 20000,
  reintentos: 2,
  // Hasta 90 s esperando que Render despierte antes de mostrar el error
  maxEsperaServidorMs: 90000,
};
