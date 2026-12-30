import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ec.edu.utmach.taskconnect',
  appName: 'TaskConnect',
  webDir: 'www',
  plugins: {
    // Las peticiones HTTP salen por la red nativa de Android y no por el WebView:
    // no aplica el CORS del navegador ni el bloqueo de contenido mixto (https -> http en desarrollo)
    CapacitorHttp: { enabled: true },
  },
};

export default config;
