const pool = require('../config/db');

class Usuario {
  static async listar() {
    const { rows } = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.nombre_usuario,
              u.correo, u.id_rol, u.activo, u.ultimo_acceso,
              r.nombre AS rol
       FROM usuario u
       INNER JOIN rol r ON r.id_rol = u.id_rol
       ORDER BY u.id_usuario`
    );
    return rows;
  }

  static async obtener(id) {
    const { rows } = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.nombre_usuario,
              u.correo, u.id_rol, u.activo, u.ultimo_acceso, r.nombre AS rol
       FROM usuario u
       INNER JOIN rol r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = $1`,
      [id]
    );
    return rows[0];
  }

  static async obtenerCredenciales(id) {
    const { rows } = await pool.query(
      `SELECT id_usuario, nombre_usuario, password_hash
       FROM usuario
       WHERE id_usuario = $1`,
      [id]
    );
    return rows[0];
  }

  static async obtenerPorNombre(nombre_usuario) {
    const { rows } = await pool.query(
      `SELECT u.*, r.nombre AS rol
       FROM usuario u
       INNER JOIN rol r ON r.id_rol = u.id_rol
       WHERE u.nombre_usuario = $1`,
      [nombre_usuario]
    );
    return rows[0];
  }

  static async cambiarPassword(id, password_hash) {
    const { rows } = await pool.query(
      `UPDATE usuario
       SET password_hash = $1
       WHERE id_usuario = $2
       RETURNING id_usuario, nombre_usuario, nombre_completo`,
      [password_hash, id]
    );
    return rows[0];
  }

  static async crear(data) {
    const {
      nombre_completo, nombre_usuario, password_hash, correo,
      id_rol, activo = 1
    } = data;
    const { rows } = await pool.query(
      `INSERT INTO usuario(nombre_completo, nombre_usuario, password_hash,
                 correo, id_rol, activo)
       VALUES($1, $2, $3, $4, $5, $6)
       RETURNING id_usuario, nombre_completo, nombre_usuario, correo, id_rol, activo`,
      [nombre_completo, nombre_usuario, password_hash, correo || null, id_rol, activo]
    );
    return rows[0];
  }

  static async actualizar(id, data) {
    const { nombre_completo, nombre_usuario, correo, id_rol, activo } = data;
    const { rows } = await pool.query(
      `UPDATE usuario
       SET nombre_completo = $1, nombre_usuario = $2, correo = $3,
           id_rol = $4, activo = $5
       WHERE id_usuario = $6
       RETURNING id_usuario, nombre_completo, nombre_usuario, correo, id_rol, activo`,
      [nombre_completo, nombre_usuario, correo, id_rol, activo, id]
    );
    return rows[0];
  }

  static async eliminar(id) {
    await pool.query('DELETE FROM usuario WHERE id_usuario = $1', [id]);
  }
}

module.exports = Usuario;
