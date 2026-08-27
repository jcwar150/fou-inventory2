const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // Crear usuario
  router.post('/', async (req, res) => {
    const { nombre, password } = req.body;

    try {
      const result = await pool.query(
        'INSERT INTO usuarios (nombre, password) VALUES ($1, $2) RETURNING *',
        [nombre, password]
      );
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al crear usuario' });
    }
  });

  // Login usuario
  router.post('/login', async (req, res) => {
    const { nombre, password } = req.body;

    try {
      const result = await pool.query('SELECT * FROM usuarios WHERE nombre = $1', [nombre]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      const usuario = result.rows[0];

      // Comparación directa (sin bcrypt)
      if (password !== usuario.password) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      res.json({ usuario });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al verificar usuario' });
    }
  });

  // Listar usuarios
  router.get('/', async (req, res) => {
    try {
      const result = await pool.query('SELECT id, nombre FROM usuarios');
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener usuarios' });
    }
  });

  return router;
};





