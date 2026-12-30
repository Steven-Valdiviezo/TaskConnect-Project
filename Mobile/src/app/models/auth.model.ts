import type { SesionUsuario } from './usuario.model';

// Respuesta de POST /usuarios/login (paso 1, envía el correo)
export interface LoginPaso1Respuesta {
  mensaje: string;
  requiere2fa: true;
  correo: string;
}

// Respuesta de /login-prueba y de /login/verificar-2fa
export interface LoginConfirmadoRespuesta {
  mensaje: string;
  token: string;
  usuario: SesionUsuario;
}
