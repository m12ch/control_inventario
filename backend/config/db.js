const { Pool } = require('pg');
require('dotenv').config();

// Parsear NUMERIC (OID 1700 de PostgreSQL) como número de JavaScript
const types = require('pg').types;
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'inventario_global',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('connect', () => {
  console.log(`[DB] Conectado a PostgreSQL: ${process.env.PGDATABASE}`);
});

pool.on('error', (err) => {
  console.error('[DB] Error inesperado en el pool:', err.message);
});

pool.connect()
  .then((conn) => {
    console.log(`[DB] Sesión establecida con PostgreSQL: ${process.env.PGDATABASE}`);
    conn.release();
  })
  .catch((err) => {
    console.error('[DB] Error conectando a PostgreSQL:', err.message);
  });

module.exports = pool;
