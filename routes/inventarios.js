const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // Crear inventario
  router.post('/', async (req, res) => {
    const { id_usuario, nombre_inventario, descripcion } = req.body;
    try {
      const result = await pool.query(
        'INSERT INTO inventarios (id_usuario, nombre_inventario, descripcion) VALUES ($1, $2, $3) RETURNING *',
        [id_usuario, nombre_inventario, descripcion]
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Obtener inventarios de un usuario
  router.get('/usuario/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        'SELECT * FROM inventarios WHERE id_usuario = $1',
        [id]
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Editar inventario
  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre_inventario, descripcion } = req.body;
    try {
      const result = await pool.query(
        'UPDATE inventarios SET nombre_inventario = $1, descripcion = $2 WHERE id = $3 RETURNING *',
        [nombre_inventario, descripcion, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Inventario no encontrado' });
      }
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Eliminar inventario
  router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        'DELETE FROM inventarios WHERE id = $1 RETURNING *',
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Inventario no encontrado' });
      }
      res.json({ message: 'Inventario eliminado correctamente' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Buscar inventarios por nombre
  router.get('/buscar/:nombre', async (req, res) => {
    const { nombre } = req.params;
    try {
      const result = await pool.query(
        'SELECT * FROM inventarios WHERE nombre_inventario ILIKE $1',
        [`%${nombre}%`]
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};

