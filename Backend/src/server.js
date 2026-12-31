import { config } from './main/config.js';
import { AppDataSource } from './infrastructure/database/data-source.js';
import { crearContenedor } from './main/container.js';
import { crearApp } from './main/create-app.js';

// Si la base no responde al arrancar, se reintenta cada 5 segundos durante un minuto
const conectar = async (intentos = 12) => {
  for (let i = 1; ; i++) {
    try {
      return await AppDataSource.initialize();
    } catch (error) {
      if (i >= intentos) throw error;
      console.error(`Sin conexión con la base (intento ${i} de ${intentos}): ${error.message}`);
      await new Promise((resolver) => setTimeout(resolver, 5000));
    }
  }
};

const iniciar = async () => {
  // primero la conexión con TypeORM; si no se logra, el servidor no arranca
  await conectar();
  console.log('Conectado a PostgreSQL (taskconnect) con TypeORM');

  const contenedor = crearContenedor({ dataSource: AppDataSource, config });
  const app = crearApp({ ...contenedor, config });

  app.listen(config.puerto, () => {
    console.log(`Servidor TaskConnect (hexagonal) escuchando en el puerto ${config.puerto}`);
  });
};

iniciar().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exit(1);
});