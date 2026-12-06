const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/usuarioController');
const { auth } = require('../middlewares/auth');

router.get('/', auth, ctrl.listar);
router.get('/:id', auth, ctrl.obtener);
router.post('/', auth, ctrl.crear);
router.put('/:id', auth, ctrl.actualizar);
router.put('/:id/password', auth, ctrl.cambiarPassword);
router.delete('/:id', auth, ctrl.eliminar);

module.exports = router;
