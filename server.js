require('dotenv').config();
const app = require('./src/app');
const { probarConexionDB } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

probarConexionDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error al iniciar el servidor:', err.message);
    process.exit(1);
  });