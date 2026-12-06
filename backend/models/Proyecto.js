const pool = require('../config/db');

class Proyecto {
  static async listar() {
    const { rows } = await pool.query(
      'SELECT * FROM proyecto ORDER BY id_proyecto'
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM proyecto WHERE id_proyecto = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const { codigo, nombre, estado = 'ACTIVO' } = data;
    const { rows } = await pool.query(
      `INSERT INTO proyecto(codigo, nombre, estado)
       VALUES($1, $2, $3) RETURNING *`,
      [codigo, nombre, estado]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const { codigo, nombre, estado } = data;
    const { rows } = await pool.query(
      `UPDATE proyecto
       SET codigo = $1, nombre = $2, estado = $3
       WHERE id_proyecto = $4 RETURNING *`,
      [codigo, nombre, estado, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM proyecto WHERE id_proyecto = $1', [id]);
  }
}

module.exports = Proyecto;
