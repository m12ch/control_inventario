const Articulo = require('../models/Articulo');
const Bitacora = require('../models/Bitacora');

const articuloController = {
  listar: async (_req, res) => {
    try {
      const rows = await Articulo.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await Articulo.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Artículo no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await Articulo.crear(req.body);
      await Bitacora.insertar('articulo', 'INSERT', row.id_articulo, `Creado artículo: ${row.codigo_interno}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await Articulo.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Artículo no encontrado' });
      await Bitacora.insertar('articulo', 'UPDATE', req.params.id, `Actualizado artículo: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Articulo.eliminar(req.params.id);
      await Bitacora.insertar('articulo', 'DELETE', req.params.id, `Eliminado artículo: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = articuloController;
