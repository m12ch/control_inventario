const Usuario = require('../models/Usuario');
const Bitacora = require('../models/Bitacora');
const { hashPassword, verifyPassword } = require('../utils/password');

const usuarioController = {
  listar: async (_req, res) => {
    try {
      const rows = await Usuario.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await Usuario.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const { password_hash } = req.body || {};
      if (typeof password_hash !== 'string' || password_hash.length < 8) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
      }
      const row = await Usuario.crear({
        ...req.body,
        password_hash: await hashPassword(password_hash),
      });
      await Bitacora.insertar('usuario', 'INSERT', row.id_usuario, `Creado usuario: ${row.nombre_usuario}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await Usuario.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Usuario no encontrado' });
      await Bitacora.insertar('usuario', 'UPDATE', req.params.id, `Actualizado usuario: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Usuario.eliminar(req.params.id);
      await Bitacora.insertar('usuario', 'DELETE', req.params.id, `Eliminado usuario: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  cambiarPassword: async (req, res) => {
    try {
      const { id } = req.params;
      const { password, password_actual } = req.body || {};

      const user = await Usuario.obtenerCredenciales(id);
      if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

      const esPropia = Number(id) === Number(req.usuario.id_usuario);
      if (!esPropia && req.usuario.rol !== 'ADMINISTRADOR') {
        return res.status(403).json({ error: 'Solo puede cambiar su propia contraseña' });
      }
      if (esPropia) {
        if (typeof password_actual !== 'string' || !password_actual) {
          return res.status(400).json({ error: 'Contraseña actual requerida' });
        }
        if (!(await verifyPassword(password_actual, user.password_hash))) {
          return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
        }
      }

      if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
      }
      if (await verifyPassword(password, user.password_hash)) {
        return res.status(400).json({ error: 'La nueva contraseña debe ser diferente a la actual' });
      }

      const actualizado = await Usuario.cambiarPassword(id, await hashPassword(password));

      await Bitacora.insertar('usuario', 'UPDATE', id, `Cambio de contraseña de usuario: ${user.nombre_usuario}`);

      res.json({
        ok: true,
        mensaje: 'Contraseña actualizada correctamente',
        usuario: actualizado,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = usuarioController;
