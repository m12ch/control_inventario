const pool = require('../config/db');

class Bitacora {
  static async listar(limite = 200) {
    const { rows } = await pool.query(
      `SELECT * FROM bitacora
       ORDER BY fecha_evento DESC
       LIMIT $1`,
      [limite]
    );
    return rows;
  }

  static async insertar(tabla_afectada, operacion, id_registro, detalle) {
    const { rows } = await pool.query(
      `INSERT INTO bitacora(tabla_afectada, operacion, id_registro, detalle)
       VALUES($1, $2, $3, $4) RETURNING *`,
      [tabla_afectada, operacion, id_registro || null, detalle || null]
    );
    return rows[0];
  }
}

module.exports = Bitacora;
