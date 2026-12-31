import { NoEncontrado, Prohibido } from '../../../errors/errores.js';

export class ObtenerPagoDeContrato {
  constructor(pagoRepository) {
    this.pagos = pagoRepository;
  }

  // Solo las partes del contrato (o el administrador) pueden ver su pago
  async execute(usuario, id_contrato) {
    const contrato = await this.pagos.obtenerContratoConCliente(id_contrato);
    if (!contrato) throw new NoEncontrado('Contrato no encontrado');

    const esParte = contrato.id_cliente === usuario.id_cliente || contrato.id_freelancer === usuario.id_freelancer;
    if (!esParte && usuario.rol !== 'administrador') {
      throw new Prohibido('No puedes ver el pago de un contrato que no es tuyo');
    }

    const pago = await this.pagos.buscarPorContrato(id_contrato);
    if (!pago) throw new NoEncontrado('Este contrato aún no tiene pago registrado');
    return pago;
  }
}