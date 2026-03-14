const express = require('express');
const router = express.Router();
const db = require('../models/db');

// POST place an order
router.post('/', async (req, res) => {
  const { customer_email, product_id, quantity } = req.body;

  if (!customer_email || !product_id || !quantity) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Check stock
    const [products] = await conn.execute(
      'SELECT * FROM products WHERE id = ? AND stock >= ?',
      [product_id, quantity]
    );

    if (products.length === 0) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Insufficient stock' });
    }

    const product = products[0];
    const total_price = product.price * quantity;

    // Create order
    const [result] = await conn.execute(
      'INSERT INTO orders (customer_email, product_id, quantity, total_price) VALUES (?, ?, ?, ?)',
      [customer_email, product_id, quantity, total_price]
    );

    // Reduce stock
    await conn.execute(
      'UPDATE products SET stock = stock - ? WHERE id = ?',
      [quantity, product_id]
    );

    await conn.commit();
    res.status(201).json({
      success: true,
      order_id: result.insertId,
      total_price,
      message: 'Order placed successfully'
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
});

// GET all orders
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT o.*, p.name as product_name 
      FROM orders o JOIN products p ON o.product_id = p.id
      ORDER BY o.created_at DESC LIMIT 50
    `);
    res.json({ success: true, orders: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;