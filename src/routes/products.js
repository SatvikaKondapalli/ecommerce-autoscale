const express = require('express');
const router = express.Router();
const db = require('../models/db');

// GET all products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM products WHERE stock > 0');
    res.json({ success: true, count: rows.length, products: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST search products
router.get('/search/:query', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM products WHERE name LIKE ? OR category LIKE ?',
      [`%${req.params.query}%`, `%${req.params.query}%`]
    );
    res.json({ success: true, products: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;