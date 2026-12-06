const pool = require('../config/db');

const reporteController = {
  movimientosPorFecha: async (req, res) => {
    try {
      const { inicio, fin } = req.query;
      if (!inicio || !fin) {
        return res.status(400).json({ error: 'Parámetros inicio y fin requeridos (YYYY-MM-DD)' });
      }
      // sp_movimientos_por_fecha es una función RETURNS TABLE en PostgreSQL
      const { rows } = await pool.query(
        'SELECT * FROM sp_movimientos_por_fecha($1, $2)',
        [inicio, fin]
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  resumenTipos: async (_req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT tipo,
                COUNT(*) AS cantidad,
                SUM(CASE WHEN estado = 'REGISTRADO' THEN 1 ELSE 0 END) AS registrados
         FROM movimientos
         GROUP BY tipo
         ORDER BY tipo`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  resumenExistencias: async (_req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT
           (SELECT COUNT(*) FROM articulo) AS total_articulos,
           (SELECT COUNT(*) FROM vw_existencias WHERE stock_actual <= stock_minimo AND activo = 1) AS bajo_stock,
           (SELECT COUNT(*) FROM articulo WHERE activo = 0) AS articulos_inactivos,
           (SELECT COUNT(*) FROM movimientos) AS total_movimientos`
      );
      const resumen = rows[0];
      res.json({
        total_articulos: Number(resumen.total_articulos),
        bajo_stock: Number(resumen.bajo_stock),
        articulos_inactivos: Number(resumen.articulos_inactivos),
        total_movimientos: Number(resumen.total_movimientos),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = reporteController;
