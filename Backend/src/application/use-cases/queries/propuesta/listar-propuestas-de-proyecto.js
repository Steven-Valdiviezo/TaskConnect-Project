import { NoEncontrado, Prohibido } from '../../../errors/errores.js';

export class ListarPropuestasDeProyecto {
  constructor({ propuestaRepository, proyectoRepository }) {
    this.propuestas = propuestaRepository;
    this.proyectos = proyectoRepository;
  }

  // Solo el cliente dueño del proyecto (o el administrador) puede ver sus propuestas
  async execute(usuario, id_proyecto) {
    const dueno = await this.proyectos.obtenerDueno(id_proyecto);
    if (!dueno) throw new NoEncontrado('Proyecto no encontrado');

    if (dueno.id_cliente !== usuario.id_cliente && usuario.rol !== 'administrador') {
      throw new Prohibido('Solo el cliente dueño del proyecto puede ver sus propuestas');
    }

    return this.propuestas.listarPorProyecto(id_proyecto);
  }
}