const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, estado: 'activo' });
});

// Aquí irás conectando tus rutas, por ejemplo:
app.use('/api/auth', require('./routes/auth.routes'));
// app.use('/api/productos', require('./routes/producto.routes'));
// app.use('/api/pedidos', require('./routes/pedido.routes'));

app.use(errorMiddleware);

module.exports = app;