const pool = require('../config/db');

class Movimiento {
  static async listar() {
    const { rows } = await pool.query(
      `SELECT m.id_movimiento, m.tipo, m.fecha_movimiento, m.referencia,
              m.observacion, m.estado, m.id_usuario, m.id_proyecto,
              u.nombre_usuario,
              p.nombre AS proyecto
       FROM movimientos m
       INNER JOIN usuario u ON u.id_usuario = m.id_usuario
       LEFT JOIN proyecto p ON p.id_proyecto = m.id_proyecto
       ORDER BY m.fecha_movimiento DESC`
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      `SELECT m.*, u.nombre_usuario, p.nombre AS proyecto
       FROM movimientos m
       INNER JOIN usuario u ON u.id_usuario = m.id_usuario
       LEFT JOIN proyecto p ON p.id_proyecto = m.id_proyecto
       WHERE m.id_movimiento = $1`,
      [id]
    );
    return rows[0];
  }

  static async crear(data, idUsuario) {
    const { tipo, id_proyecto, referencia, observacion } = data;
    const { rows } = await pool.query(
      `INSERT INTO movimientos(tipo, id_usuario, id_proyecto, referencia, observacion)
       VALUES($1, $2, $3, $4, $5) RETURNING *`,
      [tipo, idUsuario, id_proyecto || null, referencia || null, observacion || null]
    );
    return rows[0];
  }

  static async actualizarEstado(id, estado) {
    const { rows } = await pool.query(
      `UPDATE movimientos SET estado = $1 WHERE id_movimiento = $2 RETURNING *`,
      [estado, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM movimientos WHERE id_movimiento = $1', [id]);
  }
}

module.exports = Movimiento;
