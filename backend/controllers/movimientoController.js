const Movimiento = require('../models/Movimiento');
const DetalleMovimiento = require('../models/DetalleMovimiento');
const Articulo = require('../models/Articulo');
const Bitacora = require('../models/Bitacora');
const pool = require('../config/db');

const movimientoController = {
  listar: async (_req, res) => {
    try {
      const rows = await Movimiento.listar();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  obtener: async (req, res) => {
    try {
      const movimiento = await Movimiento.obtener(req.params.id);
      if (!movimiento) return res.status(404).json({ error: 'Movimiento no encontrado' });
      const detalles = await DetalleMovimiento.listar(movimiento.id_movimiento);
      res.json({ ...movimiento, detalles });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  crear: async (req, res) => {
    const { tipo, id_usuario, id_proyecto, referencia, observacion, detalles } = req.body || {};
    if (!tipo || !id_usuario || !Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({ error: 'tipo, id_usuario y al menos un detalle son requeridos' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const movimiento = await Movimiento.crear(
        { tipo, id_proyecto, referencia, observacion },
        id_usuario
      );

      for (const d of detalles) {
        await DetalleMovimiento.crear({
          id_movimiento: movimiento.id_movimiento,
          id_articulo: d.id_articulo,
          cantidad: d.cantidad,
          costo_unitario: d.costo_unitario,
          observacion: d.observacion,
        });

        let factor = 0;
        if (tipo === 'ENTRADA') factor = 1;
        else if (tipo === 'SALIDA') factor = -1;
        else if (tipo === 'AJUSTE') factor = 1; // la cantidad ya trae el signo (negativo reduce)

        await Articulo.actualizarStock(d.id_articulo, factor * d.cantidad);
      }

      await client.query('COMMIT');

      await Bitacora.insertar('movimientos', 'INSERT', movimiento.id_movimiento, `Nuevo movimiento: ${tipo}`);

      res.status(201).json({ id_movimiento: movimiento.id_movimiento });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
  actualizarEstado: async (req, res) => {
    try {
      const { estado } = req.body;
      const row = await Movimiento.actualizarEstado(req.params.id, estado);
      if (!row) return res.status(404).json({ error: 'Movimiento no encontrado' });
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  eliminar: async (req, res) => {
    try {
      await Movimiento.eliminar(req.params.id);
      await Bitacora.insertar('movimientos', 'DELETE', req.params.id, `Eliminado movimiento: ${req.params.id}`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = movimientoController;
