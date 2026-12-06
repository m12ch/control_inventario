const UnidadMedida = require('../models/UnidadMedida');
const Bitacora = require('../models/Bitacora');

const unidadMedidaController = {
  listar: async (req, res) => {
    try {
      const rows = await UnidadMedida.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await UnidadMedida.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Unidad de medida no encontrada' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await UnidadMedida.crear(req.body);
      await Bitacora.insertar('unidad_medida', 'INSERT', row.id_unidad, `Creada unidad: ${row.nombre}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await UnidadMedida.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Unidad de medida no encontrada' });
      await Bitacora.insertar('unidad_medida', 'UPDATE', req.params.id, `Actualizada unidad: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      const row = await UnidadMedida.obtener(req.params.id);
      await UnidadMedida.eliminar(req.params.id);
      await Bitacora.insertar('unidad_medida', 'DELETE', req.params.id, `Eliminada unidad: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = unidadMedidaController;
