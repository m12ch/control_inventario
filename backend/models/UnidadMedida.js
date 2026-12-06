const pool = require('../config/db');

class UnidadMedida {
  static async listar() {
    const { rows } = await pool.query(
      'SELECT * FROM unidad_medida ORDER BY id_unidad'
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM unidad_medida WHERE id_unidad = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const { nombre, abreviatura, activo = 1 } = data;
    const { rows } = await pool.query(
      `INSERT INTO unidad_medida(nombre, abreviatura, activo)
       VALUES($1, $2, $3) RETURNING *`,
      [nombre, abreviatura, activo]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const { nombre, abreviatura, activo } = data;
    const { rows } = await pool.query(
      `UPDATE unidad_medida
       SET nombre = $1, abreviatura = $2, activo = $3
       WHERE id_unidad = $4 RETURNING *`,
      [nombre, abreviatura, activo, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM unidad_medida WHERE id_unidad = $1', [id]);
  }
}

module.exports = UnidadMedida;
