const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// ------------------- CONEXIÓN A POSTGRES -------------------
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// ------------------- CONFIGURACIÓN CLOUDINARY -------------------
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// ------------------- CONFIGURACIÓN DE MULTER -------------------
const upload = multer({ dest: 'temp/' }); // carpeta temporal para recibir archivos

// ------------------- ENDPOINT PARA SUBIR IMAGEN -------------------
app.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ninguna imagen' });
    }

    // Subir a Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'inventario' // opcional: carpeta en Cloudinary
    });

    // URL pública
    const imageUrl = result.secure_url;

    // Aquí podrías guardar directamente en la BD si quieres:
    // await pool.query('INSERT INTO productos (nombre_producto, image_url) VALUES ($1, $2)', [nombre, imageUrl]);

    res.json({ url: imageUrl });
  } catch (err) {
    console.error('❌ Error al subir a Cloudinary:', err);
    res.status(500).json({ error: 'Error al subir imagen' });
  }
});

// ------------------- RUTAS EXISTENTES -------------------
const usuariosRouter = require('./routes/usuarios')(pool);
app.use('/usuarios', usuariosRouter);

const inventariosRouter = require('./routes/inventarios')(pool);
app.use('/inventarios', inventariosRouter);

const productosRouter = require('./routes/productos')(pool);
app.use('/productos', productosRouter);

app.listen(process.env.PORT || 3000, () => {
  console.log('Servidor corriendo...');
});

const { enviarNotificacion } = require("./services/onesignalService");

// Ruta de prueba
app.get("/test-notificacion", async (req, res) => {
  await enviarNotificacion("Prueba de stock mínimo desde backend");
  res.send("Notificación de prueba enviada");
});



