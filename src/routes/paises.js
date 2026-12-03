const express = require('express');
const pool = require('../db');

const router = express.Router();
const campos = ['nombre', 'capital', 'continente', 'poblacion'];

function validarId(id) {
  const numero = Number(id);
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

function validarPais(body) {
  const errores = [];
  const pais = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errores: ['El cuerpo de la solicitud debe ser un objeto JSON.'], pais };
  }

  const maximos = { nombre: 100, capital: 100, continente: 50 };
  for (const campo of Object.keys(maximos)) {
    if (typeof body[campo] !== 'string' || body[campo].trim() === '') {
      errores.push(`El campo ${campo} es obligatorio y debe ser texto.`);
    } else if (body[campo].trim().length > maximos[campo]) {
      errores.push(`El campo ${campo} no puede superar ${maximos[campo]} caracteres.`);
    } else {
      pais[campo] = body[campo].trim();
    }
  }

  const valorPoblacion = body.poblacion;
  const poblacion = typeof valorPoblacion === 'number'
    ? valorPoblacion
    : typeof valorPoblacion === 'string' && valorPoblacion.trim() !== ''
      ? Number(valorPoblacion)
      : Number.NaN;
  if (!Number.isInteger(poblacion) || poblacion < 0 || poblacion > 4294967295) {
    errores.push('El campo poblacion debe ser un entero entre 0 y 4294967295.');
  } else {
    pais.poblacion = poblacion;
  }

  return { errores, pais };
}

// GET /api/paises - listar todos los países
router.get('/', async (req, res, next) => {
  try {
    const [paises] = await pool.execute(
      'SELECT id, nombre, capital, continente, poblacion FROM paises ORDER BY id'
    );
    res.json(paises);
  } catch (error) {
    next(error);
  }
});

// GET /api/paises/:id - consultar un país
router.get('/:id', async (req, res, next) => {
  const id = validarId(req.params.id);
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un entero positivo.' });

  try {
    const [filas] = await pool.execute(
      'SELECT id, nombre, capital, continente, poblacion FROM paises WHERE id = ?',
      [id]
    );
    if (filas.length === 0) return res.status(404).json({ mensaje: 'País no encontrado.' });
    res.json(filas[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/paises - crear un país
router.post('/', async (req, res, next) => {
  const { errores, pais } = validarPais(req.body);
  if (errores.length) return res.status(400).json({ errores });

  try {
    const [resultado] = await pool.execute(
      'INSERT INTO paises (nombre, capital, continente, poblacion) VALUES (?, ?, ?, ?)',
      campos.map((campo) => pais[campo])
    );
    res.status(201).json({ id: resultado.insertId, ...pais });
  } catch (error) {
    next(error);
  }
});

// PUT /api/paises/:id - reemplazar los datos de un país
router.put('/:id', async (req, res, next) => {
  const id = validarId(req.params.id);
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un entero positivo.' });

  const { errores, pais } = validarPais(req.body);
  if (errores.length) return res.status(400).json({ errores });

  try {
    const [resultado] = await pool.execute(
      'UPDATE paises SET nombre = ?, capital = ?, continente = ?, poblacion = ? WHERE id = ?',
      [...campos.map((campo) => pais[campo]), id]
    );
    if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'País no encontrado.' });
    res.json({ id, ...pais });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/paises/:id - eliminar un país
router.delete('/:id', async (req, res, next) => {
  const id = validarId(req.params.id);
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un entero positivo.' });

  try {
    const [resultado] = await pool.execute('DELETE FROM paises WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'País no encontrado.' });
    res.json({ mensaje: 'País eliminado correctamente.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
