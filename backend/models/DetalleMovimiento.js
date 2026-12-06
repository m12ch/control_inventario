const pool = require('../config/db');

class DetalleMovimiento {
  static async listar(idMovimiento) {
    let sql = `
      SELECT d.id_detalle, d.id_movimiento, d.id_articulo, d.cantidad,
             d.costo_unitario, d.observacion,
             a.codigo_interno, a.descripcion AS articulo
      FROM detalle_movimiento d
      LEFT JOIN articulo a ON a.id_articulo = d.id_articulo
    `;
    const params = [];
    if (idMovimiento) {
      sql += ' WHERE d.id_movimiento = $1';
      params.push(idMovimiento);
    }
    sql += ' ORDER BY d.id_detalle';
    const { rows } = await pool.query(sql, params);
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM detalle_movimiento WHERE id_detalle = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const { id_movimiento, id_articulo, cantidad, costo_unitario = 0, observacion } = data;
    const { rows } = await pool.query(
      `INSERT INTO detalle_movimiento(id_movimiento, id_articulo, cantidad, costo_unitario, observacion)
       VALUES($1, $2, $3, $4, $5) RETURNING *`,
      [id_movimiento, id_articulo, cantidad, costo_unitario, observacion || null]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM detalle_movimiento WHERE id_detalle = $1', [id]);
  }
}

module.exports = DetalleMovimiento;
