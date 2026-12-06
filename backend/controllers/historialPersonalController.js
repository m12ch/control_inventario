const HistorialPersonal = require('../models/HistorialPersonal');
const Bitacora = require('../models/Bitacora');

const historialPersonalController = {
  listar: async (_req, res) => {
    try {
      const rows = await HistorialPersonal.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await HistorialPersonal.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Personal no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await HistorialPersonal.crear(req.body);
      await Bitacora.insertar('historial_personal', 'INSERT', row.id_personal, `Creado personal: ${row.nombres} ${row.apellidos}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await HistorialPersonal.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Personal no encontrado' });
      await Bitacora.insertar('historial_personal', 'UPDATE', req.params.id, `Actualizado personal: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await HistorialPersonal.eliminar(req.params.id);
      await Bitacora.insertar('historial_personal', 'DELETE', req.params.id, `Eliminado personal: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = historialPersonalController;
