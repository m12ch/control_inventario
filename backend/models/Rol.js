const pool = require('../config/db');

class Rol {
  static async listar() {
    const { rows } = await pool.query(
      'SELECT * FROM rol ORDER BY id_rol'
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM rol WHERE id_rol = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const { nombre, descripcion } = data;
    const { rows } = await pool.query(
      `INSERT INTO rol(nombre, descripcion) VALUES($1, $2) RETURNING *`,
      [nombre, descripcion || null]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const { nombre, descripcion } = data;
    const { rows } = await pool.query(
      `UPDATE rol SET nombre = $1, descripcion = $2 WHERE id_rol = $3 RETURNING *`,
      [nombre, descripcion, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM rol WHERE id_rol = $1', [id]);
  }
}

module.exports = Rol;
