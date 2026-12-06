const pool = require('../config/db');

class HistorialPersonal {
  static async listar() {
    const { rows } = await pool.query(
      'SELECT * FROM historial_personal ORDER BY id_personal'
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      'SELECT * FROM historial_personal WHERE id_personal = $1',
      [id]
    );
    return rows[0];
  }

  static async crear(data) {
    const {
      nombres, apellidos, cargo, fecha_ingreso, estado_laboral = 'ACTIVO',
      rol_propiedad = null, fecha_sucesion = null, observaciones
    } = data;
    const { rows } = await pool.query(
      `INSERT INTO historial_personal(nombres, apellidos, cargo, fecha_ingreso,
                 estado_laboral, rol_propiedad, fecha_sucesion, observaciones)
       VALUES($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [nombres, apellidos, cargo, fecha_ingreso, estado_laboral,
        rol_propiedad, fecha_sucesion, observaciones || null]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const {
      nombres, apellidos, cargo, fecha_ingreso, estado_laboral,
      rol_propiedad, fecha_sucesion, observaciones
    } = data;
    const { rows } = await pool.query(
      `UPDATE historial_personal
       SET nombres = $1, apellidos = $2, cargo = $3, fecha_ingreso = $4,
           estado_laboral = $5, rol_propiedad = $6, fecha_sucesion = $7,
           observaciones = $8
       WHERE id_personal = $9 RETURNING *`,
      [nombres, apellidos, cargo, fecha_ingreso, estado_laboral,
        rol_propiedad, fecha_sucesion, observaciones, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM historial_personal WHERE id_personal = $1', [id]);
  }
}

module.exports = HistorialPersonal;
