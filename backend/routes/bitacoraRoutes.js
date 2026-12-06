const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bitacoraController');
const { auth } = require('../middlewares/auth');
const { permitir } = require('../middlewares/roleAuth');

router.get('/', auth, permitir('ADMINISTRADOR', 'SUPERVISOR'), ctrl.listar);

module.exports = router;
