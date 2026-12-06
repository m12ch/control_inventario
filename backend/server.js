require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');

const { auth } = require('./middlewares/auth');

// Rutas
const authRoutes = require('./routes/authRoutes');
const unidadMedidaRoutes = require('./routes/unidadMedidaRoutes');
const proyectoRoutes = require('./routes/proyectoRoutes');
const proveedorRoutes = require('./routes/proveedorRoutes');
const articuloRoutes = require('./routes/articuloRoutes');
const rolRoutes = require('./routes/rolRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const movimientoRoutes = require('./routes/movimientoRoutes');
const detalleMovimientoRoutes = require('./routes/detalleMovimientoRoutes');
const reporteRoutes = require('./routes/reporteRoutes');
const bitacoraRoutes = require('./routes/bitacoraRoutes');
const historialPersonalRoutes = require('./routes/historialPersonalRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Salud
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, servicio: 'SCI Back-end (PostgreSQL)' });
});

// Públicas
app.use('/api/auth', authRoutes);

// Protegidas por JWT
app.use('/api/unidades-medida', auth, unidadMedidaRoutes);
app.use('/api/proyectos', auth, proyectoRoutes);
app.use('/api/proveedores', auth, proveedorRoutes);
app.use('/api/articulos', auth, articuloRoutes);
app.use('/api/roles', auth, rolRoutes);
app.use('/api/usuarios', auth, usuarioRoutes);
app.use('/api/movimientos', auth, movimientoRoutes);
app.use('/api/detalle-movimiento', auth, detalleMovimientoRoutes);
app.use('/api/reportes', auth, reporteRoutes);
app.use('/api/bitacora', auth, bitacoraRoutes);
app.use('/api/historial-personal', auth, historialPersonalRoutes);

// Sirve el front (React build) si existe
const frontDist = path.join(__dirname, '../frontend/dist');
if (require('fs').existsSync(frontDist)) {
  app.use(express.static(frontDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontDist, 'index.html'));
  });
}

// Manejo de errores
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`SCI Back-end escuchando en http://localhost:${PORT}`);
});
