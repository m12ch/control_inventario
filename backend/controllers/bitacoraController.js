const Bitacora = require('../models/Bitacora');

const bitacoraController = {
  listar: async (req, res) => {
    try {
      const limite = parseInt(req.query.limite || '200', 10);
      const rows = await Bitacora.listar(limite);
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = bitacoraController;
