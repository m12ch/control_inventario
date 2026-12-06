const pool = require('../config/db');

class Articulo {
  static async listar() {
    const { rows } = await pool.query(
      `SELECT a.id_articulo, a.codigo_interno, a.descripcion, a.id_unidad,
              a.id_proveedor, a.stock_actual, a.stock_minimo, a.activo,
              a.fecha_registro,
              u.nombre AS unidad_medida,
              p.razon_social AS proveedor
       FROM articulo a
       LEFT JOIN unidad_medida u ON u.id_unidad = a.id_unidad
       LEFT JOIN proveedor p ON p.id_proveedor = a.id_proveedor
       ORDER BY a.id_articulo DESC`
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      `SELECT a.*, u.nombre AS unidad_medida, p.razon_social AS proveedor
       FROM articulo a
       LEFT JOIN unidad_medida u ON u.id_unidad = a.id_unidad
       LEFT JOIN proveedor p ON p.id_proveedor = a.id_proveedor
       WHERE a.id_articulo = $1`,
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const {
      codigo_interno, descripcion, id_unidad, id_proveedor,
      stock_actual = 0, stock_minimo = 0, activo = 1
    } = data;
    const { rows } = await pool.query(
      `INSERT INTO articulo(codigo_interno, descripcion, id_unidad, id_proveedor,
                 stock_actual, stock_minimo, activo)
       VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [codigo_interno, descripcion, id_unidad, id_proveedor || null,
        stock_actual, stock_minimo, activo]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const {
      codigo_interno, descripcion, id_unidad, id_proveedor,
      stock_actual, stock_minimo, activo
    } = data;
    const { rows } = await pool.query(
      `UPDATE articulo
       SET codigo_interno = $1, descripcion = $2, id_unidad = $3, id_proveedor = $4,
           stock_actual = $5, stock_minimo = $6, activo = $7
       WHERE id_articulo = $8 RETURNING *`,
      [codigo_interno, descripcion, id_unidad, id_proveedor || null,
        stock_actual, stock_minimo, activo, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM articulo WHERE id_articulo = $1', [id]);
  }

  static async actualizarStock(id_articulo, cantidad) {
    await pool.query(
      'UPDATE articulo SET stock_actual = stock_actual + $1 WHERE id_articulo = $2',
      [cantidad, id_articulo]
    );
  }
}

module.exports = Articulo;
