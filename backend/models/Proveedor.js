const pool = require('../config/db');

class Proveedor {
  static async listar() {
    const { rows } = await pool.query(
      'SELECT * FROM proveedor ORDER BY id_proveedor'
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM proveedor WHERE id_proveedor = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const { razon_social, nit, telefono, activo = 1 } = data;
    const { rows } = await pool.query(
      `INSERT INTO proveedor(razon_social, nit, telefono, activo)
       VALUES($1, $2, $3, $4) RETURNING *`,
      [razon_social, nit || null, telefono || null, activo]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const { razon_social, nit, telefono, activo } = data;
    const { rows } = await pool.query(
      `UPDATE proveedor
       SET razon_social = $1, nit = $2, telefono = $3, activo = $4
       WHERE id_proveedor = $5 RETURNING *`,
      [razon_social, nit, telefono, activo, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM proveedor WHERE id_proveedor = $1', [id]);
  }
}

module.exports = Proveedor;
