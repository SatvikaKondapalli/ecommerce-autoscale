const db = require('../models/db');

exports.getAllProducts = async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT * FROM products WHERE stock > 0');
    res.json({ success: true, count: rows.length, products: rows });
  } catch (err) {
    next(err);
  }
};