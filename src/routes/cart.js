const express = require('express');
const router = express.Router();

// Simple in-memory cart (in production use Redis)
const carts = {};

router.post('/add', (req, res) => {
  const { session_id, product_id, quantity, price, name } = req.body;
  if (!carts[session_id]) carts[session_id] = [];

  const existing = carts[session_id].find(i => i.product_id === product_id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    carts[session_id].push({ product_id, quantity, price, name });
  }

  res.json({ success: true, cart: carts[session_id] });
});

router.get('/:session_id', (req, res) => {
  const cart = carts[req.params.session_id] || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ success: true, cart, total });
});

router.delete('/:session_id', (req, res) => {
  delete carts[req.params.session_id];
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = router;