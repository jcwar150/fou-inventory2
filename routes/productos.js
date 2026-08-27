const express = require('express');
const { enviarNotificacion } = require('../services/onesignalService'); // 👈 importamos el servicio

module.exports = (pool) => {
  const router = express.Router();

  // Crear producto
  router.post('/', async (req, res) => {
    const { id_inventario, nombre_producto, cantidad, categoria, image_url, cantidad_minima } = req.body;
    try {
      const result = await pool.query(
        `INSERT INTO productos (id_inventario, nombre_producto, cantidad, categoria, image_url, cantidad_minima)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [id_inventario, nombre_producto, cantidad, categoria, image_url, cantidad_minima]
      );

      const producto = result.rows[0];

      // 👇 Verificar stock bajo
      if (producto.cantidad <= producto.cantidad_minima) {
        await enviarNotificacion(`El producto ${producto.nombre_producto} está en mínimo (${producto.cantidad})`);
      }

      res.json(producto);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al crear producto' });
    }
  });

  // Obtener productos de un inventario
  router.get('/inventario/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query('SELECT * FROM productos WHERE id_inventario = $1', [id]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al obtener productos' });
    }
  });

  // Editar producto completo
  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre_producto, cantidad, categoria, image_url, cantidad_minima } = req.body;
    try {
      const result = await pool.query(
        `UPDATE productos
         SET nombre_producto=$1, cantidad=$2, categoria=$3, image_url=$4, cantidad_minima=$5
         WHERE id=$6 RETURNING *`,
        [nombre_producto, cantidad, categoria, image_url, cantidad_minima, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
      }

      const producto = result.rows[0];

      // 👇 Verificar stock bajo
      if (producto.cantidad <= producto.cantidad_minima) {
        await enviarNotificacion(`El producto ${producto.nombre_producto} está en mínimo (${producto.cantidad})`);
      }

      res.json(producto);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al actualizar producto' });
    }
  });

  // Editar únicamente cantidad_minima
  router.patch('/:id/cantidad_minima', async (req, res) => {
    const { id } = req.params;
    const { cantidad_minima } = req.body;
    try {
      const result = await pool.query(
        'UPDATE productos SET cantidad_minima = $1 WHERE id = $2 RETURNING *',
        [cantidad_minima, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
      }

      const producto = result.rows[0];

      // 👇 Verificar stock bajo
      if (producto.cantidad <= producto.cantidad_minima) {
        await enviarNotificacion(`El producto ${producto.nombre_producto} está en mínimo (${producto.cantidad})`);
      }

      res.json(producto);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al actualizar cantidad_minima' });
    }
  });

  // Editar únicamente cantidad
  router.patch('/:id/cantidad', async (req, res) => {
    const { id } = req.params;
    const { cantidad } = req.body;
    try {
      const result = await pool.query(
        'UPDATE productos SET cantidad = $1 WHERE id = $2 RETURNING *',
        [cantidad, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
      }

      const producto = result.rows[0];

      // 👇 Verificar stock bajo
      if (producto.cantidad <= producto.cantidad_minima) {
        await enviarNotificacion(`El producto ${producto.nombre_producto} está en mínimo (${producto.cantidad})`);
      }

      res.json(producto);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al actualizar cantidad' });
    }
  });

  // Eliminar producto
  router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query('DELETE FROM productos WHERE id=$1 RETURNING *', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
      }
      res.json({ mensaje: 'Producto eliminado correctamente' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al eliminar producto' });
    }
  });

  // Buscar productos por nombre
  router.get('/buscar/:nombre', async (req, res) => {
    const { nombre } = req.params;
    try {
      const result = await pool.query(
        'SELECT * FROM productos WHERE nombre_producto ILIKE $1',
        [`%${nombre}%`]
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error al buscar productos' });
    }
  });

  return router;
};

