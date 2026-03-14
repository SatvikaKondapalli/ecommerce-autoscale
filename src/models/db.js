const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize tables
async function initDB() {
  const conn = await pool.getConnection();
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      stock INT DEFAULT 100,
      category VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_email VARCHAR(255) NOT NULL,
      product_id INT NOT NULL,
      quantity INT NOT NULL,
      total_price DECIMAL(10,2) NOT NULL,
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed sample products
  const [rows] = await conn.execute('SELECT COUNT(*) as count FROM products');
  if (rows[0].count === 0) {
    await conn.execute(`
      INSERT INTO products (name, price, stock, category) VALUES
      ('Laptop Pro 15', 999.99, 50, 'Electronics'),
      ('Wireless Headphones', 149.99, 200, 'Electronics'),
      ('Running Shoes', 89.99, 150, 'Sports'),
      ('Coffee Maker', 59.99, 100, 'Kitchen'),
      ('Yoga Mat', 29.99, 300, 'Sports')
    `);
  }
  conn.release();
  console.log('Database initialized successfully');
}

initDB().catch(console.error);

module.exports = pool;