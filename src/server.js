require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');
const rutasPaises = require('./routes/paises');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API de países activa', rutas: '/api/paises' });
});

app.use('/api/paises', rutasPaises);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada.' });
});

// Errores generales; no se envían detalles internos de MySQL al cliente.
app.use((error, req, res, next) => {
  console.error(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ mensaje: 'El cuerpo de la solicitud debe contener JSON válido.' });
  }
  res.status(500).json({ mensaje: 'Error interno del servidor.' });
});

async function iniciarServidor() {
  try {
    await pool.query('SELECT 1');
    app.listen(port, () => {
      console.log(`Servidor ejecutándose en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('No se pudo conectar a MySQL. Revisa las variables del archivo .env.', error.message);
    process.exit(1);
  }
}

iniciarServidor();
