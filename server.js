const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tienda_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Conectado exitosamente a MongoDB'))
  .catch((err) => console.error('Error de conexion a MongoDB:', err));

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  categoria: { type: String, required: true },
  precio: { type: Number, required: true },
  stock: { type: Number, default: 0 }
}, { timestamps: true });

const Producto = mongoose.model('Producto', productoSchema);

// 1. ALTA (CREATE) - POST
app.post('/api/productos', async (req, res) => {
  try {
    const nuevoProducto = new Producto(req.body);
    const guardado = await nuevoProducto.save();
    res.status(201).json({ mensaje: 'Producto creado correctamente', data: guardado });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. CONSULTA GENERAL (READ ALL) - GET
app.get('/api/productos', async (req, res) => {
  try {
    const productos = await Producto.find();
    res.status(200).json({ total: productos.length, data: productos });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2.1 CONSULTA POR ID (READ ONE) - GET
app.get('/api/productos/:id', async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.status(200).json(producto);
  } catch (error) {
    res.status(400).json({ error: 'ID invalido' });
  }
});

// 3. MODIFICACION (UPDATE) - PUT
app.put('/api/productos/:id', async (req, res) => {
  try {
    const actualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!actualizado) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.status(200).json({ mensaje: 'Producto actualizado correctamente', data: actualizado });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. BAJA (DELETE) - DELETE
app.delete('/api/productos/:id', async (req, res) => {
  try {
    const eliminado = await Producto.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.status(200).json({ mensaje: 'Producto eliminado correctamente', data: eliminado });
  } catch (error) {
    res.status(400).json({ error: 'ID invalido' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor REST corriendo en http://localhost:${PORT}`);
});
