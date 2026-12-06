const Proveedor = require('../models/Proveedor');
const Bitacora = require('../models/Bitacora');

const proveedorController = {
  listar: async (_req, res) => {
    try {
      const rows = await Proveedor.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const row = await Proveedor.obtener(req.params.id);
      if (!row) return res.status(404).json({ error: 'Proveedor no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    try {
      const row = await Proveedor.crear(req.body);
      await Bitacora.insertar('proveedor', 'INSERT', row.id_proveedor, `Creado proveedor: ${row.razon_social}`);
      res.status(201).json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const row = await Proveedor.actualizar(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: 'Proveedor no encontrado' });
      await Bitacora.insertar('proveedor', 'UPDATE', req.params.id, `Actualizado proveedor: ${req.params.id}`);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Proveedor.eliminar(req.params.id);
      await Bitacora.insertar('proveedor', 'DELETE', req.params.id, `Eliminado proveedor: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = proveedorController;
