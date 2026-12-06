const Rol = require('../models/Rol');
const Bitacora = require('../models/Bitacora');

const rolController = {
  listar: async (_req, res) => {
    try {
      const rows = await Rol.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await Rol.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Rol no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await Rol.crear(req.body);
      await Bitacora.insertar('rol', 'INSERT', row.id_rol, `Creado rol: ${row.nombre}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await Rol.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Rol no encontrado' });
      await Bitacora.insertar('rol', 'UPDATE', req.params.id, `Actualizado rol: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Rol.eliminar(req.params.id);
      await Bitacora.insertar('rol', 'DELETE', req.params.id, `Eliminado rol: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = rolController;
