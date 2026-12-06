const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reporteController');
const { auth } = require('../middlewares/auth');
const { permitir } = require('../middlewares/roleAuth');

router.get('/movimientos-por-fecha', auth, permitir('ADMINISTRADOR', 'SUPERVISOR'), ctrl.movimientosPorFecha);
router.get('/resumen-tipos', auth, permitir('ADMINISTRADOR', 'SUPERVISOR'), ctrl.resumenTipos);
router.get('/resumen-existencias', auth, permitir('ADMINISTRADOR', 'SUPERVISOR', 'ALMACENERO'), ctrl.resumenExistencias);

module.exports = router;
