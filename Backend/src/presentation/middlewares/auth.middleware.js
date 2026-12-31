// Recibe los puertos TokenService y UsuarioRepository, así no depende de jsonwebtoken ni de TypeORM
export const crearAutenticar = (tokenService, usuarioRepository) => async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' });
  }

  const token = header.split(' ')[1];

  try {
    req.usuario = tokenService.verificar(token); // { id_usuario, rol, id_cliente?, id_freelancer? }
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }

  // El token sigue siendo válido aunque desactiven la cuenta, por eso se consulta su estado
  const usuario = await usuarioRepository.buscarPorId(req.usuario.id_usuario);
  if (usuario?.estado !== 'activo') {
    return res.status(401).json({ mensaje: 'Tu cuenta está desactivada' });
  }
  next();
};

export const permitirRoles = (...rolesPermitidos) => (req, res, next) => {
  if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permisos para esta acción' });
  }
  next();
};