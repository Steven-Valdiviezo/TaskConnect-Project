import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

// Proveedores comunes de las pruebas: rutas vacías y peticiones simuladas, sin llamar a la API publicada
export default [provideRouter([]), provideHttpClient(), provideHttpClientTesting()];
