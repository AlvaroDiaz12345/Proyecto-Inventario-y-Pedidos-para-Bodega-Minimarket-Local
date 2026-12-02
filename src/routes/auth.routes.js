const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const { registrar, login } = require('../controllers/auth.controller');

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { ok: false, mensaje: 'Demasiados intentos. Espera 1 minuto.' },
});

router.post('/register', registrar);
router.post('/login', loginLimiter, login);

module.exports = router;