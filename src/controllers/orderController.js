const db = require('../models/db');

exports.placeOrder = async (req, res, next) => {
  try {
    const { customer_email, product_id, quantity } = req.body;
    if (!customer_email || !product_id || !quantity) {
      return res.status(400).json({ success: false, message: 'Missing fields' });
    }
    res.status(201).json({ success: true, message: 'Order received' });
  } catch (err) {
    next(err);
  }
};