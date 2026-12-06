const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/detalleMovimientoController');
const { auth } = require('../middlewares/auth');
const { permitir } = require('../middlewares/roleAuth');

router.get('/', auth, ctrl.listar);
router.get('/:id', auth, ctrl.obtener);
router.post('/', auth, permitir('ADMINISTRADOR', 'ALMACENERO'), ctrl.crear);
router.delete('/:id', auth, permitir('ADMINISTRADOR'), ctrl.eliminar);

module.exports = router;
