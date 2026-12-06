const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const Bitacora = require('../models/Bitacora');
const { hashPassword, isPasswordHashed, verifyPassword } = require('../utils/password');

const JWT_SECRET = process.env.JWT_SECRET || 'cambia_este_secreto_en_produccion';

const authController = {
  login: async (req, res) => {
    try {
      const { nombre_usuario, password } = req.body || {};
      if (!nombre_usuario || !password) {
        return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
      }

      const user = await Usuario.obtenerPorNombre(nombre_usuario);
      if (!user) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }
      if (!user.activo) {
        return res.status(401).json({ error: 'Usuario inactivo' });
      }

      if (!(await verifyPassword(password, user.password_hash))) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      if (!isPasswordHashed(user.password_hash)) {
        await Usuario.cambiarPassword(user.id_usuario, await hashPassword(password));
      }

      const token = jwt.sign(
        {
          id_usuario: user.id_usuario,
          nombre_usuario: user.nombre_usuario,
          rol: user.rol,
        },
        JWT_SECRET,
        { expiresIn: '8h' }
      );

      await Bitacora.insertar('usuario', 'INSERT', user.id_usuario, `Inicio de sesión: ${nombre_usuario}`);

      res.json({
        token,
        user: {
          id: user.id_usuario,
          nombre_completo: user.nombre_completo,
          nombre_usuario: user.nombre_usuario,
          correo: user.correo,
          rol: user.rol,
          activo: user.activo,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  me: async (req, res) => {
    try {
      const user = await Usuario.obtener(req.usuario.id_usuario);
      if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = authController;
