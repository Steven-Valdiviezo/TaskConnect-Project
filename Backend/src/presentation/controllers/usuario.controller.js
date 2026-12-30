// Página puente del login móvil. El token ya viene validado (64 caracteres hexadecimales), así que no se puede
// inyectar HTML. Esta página NO consume el token: eso lo hace la app con POST /login/verificar-2fa.
const paginaAbrirApp = (token) => {
  const intent = `intent://login?token=${token}#Intent;scheme=taskconnect;package=ec.edu.utmach.taskconnect;end`;
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TaskConnect</title>
<style>
  body { font-family: sans-serif; background: #F4FAF8; text-align: center; padding: 48px 16px; color: #222; }
  .boton { display: inline-block; background: #0d6e56; color: #fff; padding: 14px 24px; border-radius: 8px;
           text-decoration: none; font-weight: bold; }
  p { color: #555; }
</style></head>
<body>
  <h2>TaskConnect</h2>
  <p>Toca el botón para terminar de iniciar sesión en la app.</p>
  <p><a class="boton" href="${intent}">Abrir TaskConnect</a></p>
  <p><small>¿No se abrió? <a href="taskconnect://login?token=${token}">Probar este otro enlace</a></small></p>
  <p><small>Abre este enlace desde el celular donde tienes la app. Sirve una sola vez y vence en pocos minutos.</small></p>
</body></html>`;
};

const paginaEnlaceInvalido = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TaskConnect</title></head>
<body style="font-family:sans-serif;text-align:center;padding:48px 16px;">
  <h2>TaskConnect</h2><p>El enlace no es válido. Vuelve a iniciar sesión desde la app.</p>
</body></html>`;

export class UsuarioController {
  // casos: { registrarUsuario, loginUsuario, confirmarLogin2FA, loginPrueba, obtenerPerfil,
  //          actualizarPerfil, obtenerPerfilPublicoFreelancer, obtenerPerfilFreelancerConContacto }
  constructor(casos) {
    this.casos = casos;
  }

  registrar = async (req, res) => {
    const resultado = await this.casos.registrarUsuario.execute(req.body);
    res.status(201).json({ mensaje: 'Usuario registrado correctamente', ...resultado });
  };

  login = async (req, res) => {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      return res.status(400).json({ mensaje: 'correo y contrasena son obligatorios' });
    }
    const resultado = await this.casos.loginUsuario.execute({ correo, contrasena, origen: req.body.origen });
    res.json({ mensaje: 'Inicio de sesión exitoso', ...resultado });
  };

  // SOLO desarrollo: login sin el paso del correo
  loginPrueba = async (req, res) => {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      return res.status(400).json({ mensaje: 'correo y contrasena son obligatorios' });
    }
    const resultado = await this.casos.loginPrueba.execute({ correo, contrasena });
    res.json({ mensaje: 'Inicio de sesión de prueba exitoso (sin 2FA)', ...resultado });
  };

  confirmarLogin2FA = async (req, res) => {
    const resultado = await this.casos.confirmarLogin2FA.execute({ token: req.body.token });
    res.json({ mensaje: 'Inicio de sesión exitoso', ...resultado });
  };
  
  // GET /api/usuarios/abrir-app?token=... (enlace del correo cuando el login vino de la app móvil)
  abrirApp = (req, res) => {
    const token = String(req.query.token ?? '');
    res.set('Cache-Control', 'no-store'); // que el navegador no guarde la página con el token
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).type('html').send(paginaEnlaceInvalido);
    }
    res.type('html').send(paginaAbrirApp(token));
  };

  perfilActual = async (req, res) => {
    const resultado = await this.casos.obtenerPerfil.execute(req.usuario.id_usuario);
    res.json({ mensaje: 'Perfil del usuario autenticado', ...resultado });
  };

  actualizarPerfil = async (req, res) => {
    const resultado = await this.casos.actualizarPerfil.execute(req.usuario, req.body);
    res.json({ mensaje: 'Perfil actualizado correctamente', ...resultado });
  };

  perfilPublicoFreelancer = async (req, res) => {
    const perfil = await this.casos.obtenerPerfilPublicoFreelancer.execute(Number(req.params.id));
    res.json({ mensaje: 'Perfil público del freelancer', perfil });
  };

  perfilFreelancerConContacto = async (req, res) => {
    const perfil = await this.casos.obtenerPerfilFreelancerConContacto.execute(req.usuario, Number(req.params.id));
    res.json({ mensaje: 'Perfil del freelancer con datos de contacto', perfil });
  };
}