/**
 * Middleware de autorización por rol.
 * Uso: router.post('/', auth, permitir('ADMINISTRADOR'), ctrl.crear);
 *      router.get('/', auth, permitir('ADMINISTRADOR', 'SUPERVISOR'), ctrl.listar);
 */
function permitir(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !req.usuario.rol) {
      return res.status(403).json({ error: 'Acceso denegado: rol no definido' });
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        error: `Acceso denegado: se requiere rol ${rolesPermitidos.join(' o ')}`,
        rol_actual: req.usuario.rol,
      });
    }
    next();
  };
}

module.exports = { permitir };
