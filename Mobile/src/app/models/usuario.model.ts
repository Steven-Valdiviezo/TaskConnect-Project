// Se deja 'administrador' en el tipo para que coincida con el backend;
// la app lo rechazará al iniciar sesión (fase 2), porque solo atiende cliente y freelancer.
export type RolUsuario = 'cliente' | 'freelancer' | 'administrador';

// Datos que viajan dentro del JWT (los arma armarPayload() en el backend)
export interface SesionUsuario {
  id_usuario: number;
  nombre: string;
  rol: RolUsuario;
  id_cliente?: number;
  id_freelancer?: number;
}