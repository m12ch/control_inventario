const Proyecto = require('../models/Proyecto');
const Bitacora = require('../models/Bitacora');

const proyectoController = {
  listar: async (_req, res) => {
    try {
      const rows = await Proyecto.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await Proyecto.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Proyecto no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await Proyecto.crear(req.body);
      await Bitacora.insertar('proyecto', 'INSERT', row.id_proyecto, `Creado proyecto: ${row.codigo}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await Proyecto.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Proyecto no encontrado' });
      await Bitacora.insertar('proyecto', 'UPDATE', req.params.id, `Actualizado proyecto: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Proyecto.eliminar(req.params.id);
      await Bitacora.insertar('proyecto', 'DELETE', req.params.id, `Eliminado proyecto: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = proyectoController;
