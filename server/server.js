const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.json());

// 1. Conexão com o Banco de Dados
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Conectado ao MongoDB"))
  .catch(err => console.error("Erro ao conectar:", err));

// 2. Definição do Schema 
const OrderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  value: Number,
  creationDate: Date,
  items: [{
    productId: Number,
    quantity: Number,
    price: Number
  }]
});

const Order = mongoose.model('Order', OrderSchema);

// --- ENDPOINTS ---

/**
 * @route POST /order
 * @desc  Cria um novo pedido com transformação de dados 
 */
app.post('/order', async (req, res) => {
  try {
    const data = req.body;

    // Realizando o Mapping 
    const mappedOrder = {
      orderId: data.numeroPedido.split('-')[0], // Ex: v10089015vdb
      value: data.valorTotal,
      creationDate: new Date(data.dataCriacao),
      items: data.items.map(item => ({
        productId: parseInt(item.idItem),
        quantity: item.quantidadeItem,
        price: item.valorItem
      }))
    };

    const newOrder = new Order(mappedOrder);
    await newOrder.save();
    
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(400).json({ error: "Erro ao criar pedido", details: error.message });
  }
});

/**
 * @route GET /order/:orderId
 * @desc  
 */
app.get('/order/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ message: "Pedido não encontrado" });
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: "Erro na busca" });
  }
});

/**
 * @route GET /order/list
 * @desc  Lista todos os pedidos 
 */
app.get('/order/list', async (req, res) => {
  try {
    const orders = await Order.find();
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: "Erro ao listar" });
  }
});

/**
 * @route PUT /order/:orderId
 * @desc  Atualiza um pedido 
 */
app.put('/order/:orderId', async (req, res) => {
  try {
    const updatedOrder = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      req.body,
      { new: true }
    );
    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(400).json({ error: "Erro ao atualizar" });
  }
});

/**
 * @route DELETE /order/:orderId
 * @desc  
 */
app.delete('/order/:orderId', async (req, res) => {
  try {
    await Order.findOneAndDelete({ orderId: req.params.orderId });
    res.status(204).send(); 
  } catch (error) {
    res.status(500).json({ error: "Erro ao deletar" });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));