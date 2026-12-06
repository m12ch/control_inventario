const DetalleMovimiento = require('../models/DetalleMovimiento');

const detalleMovimientoController = {
  listar: async (req, res) => {
    try {
      const rows = await DetalleMovimiento.listar(req.query.movimiento);
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await DetalleMovimiento.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Detalle no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await DetalleMovimiento.crear(req.body);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await DetalleMovimiento.eliminar(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = detalleMovimientoController;
