import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';

const app = express();
const PORT = 3003;

const db = new Database('data/inventory.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    stock INTEGER NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )
`);

const insertProduct = db.prepare(
  'INSERT OR IGNORE INTO products (id, name, stock) VALUES (?, ?, ?)'
);
insertProduct.run('product-1', 'Laptop', 100);
insertProduct.run('product-2', 'Mouse', 200);
insertProduct.run('product-3', 'Keyboard', 150);

app.use(cors());
app.use(express.json());

app.post('/inventory/reserve', (req, res) => {
  const { order_id, items } = req.body;
  const reservationId = `res_${Date.now()}`;
  
  for (const item of items) {
    const checkStock = db.prepare(
      'SELECT stock FROM products WHERE id = ?'
    );
    const product = checkStock.get(item.product_id) as { stock: number } | undefined;
    
    if (!product || product.stock < item.quantity) {
      return res.json({ success: false, error: 'Insufficient stock' });
    }
  }
  
  const reserveStmt = db.prepare(
    'INSERT INTO reservations (id, order_id, product_id, quantity, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  
  for (const item of items) {
    reserveStmt.run(reservationId, order_id, item.product_id, item.quantity, new Date().toISOString());
    
    const updateStock = db.prepare(
      'UPDATE products SET stock = stock - ? WHERE id = ?'
    );
    updateStock.run(item.quantity, item.product_id);
  }
  
  res.json({ success: true, reservation_id: reservationId });
});

app.post('/inventory/release', (req, res) => {
  const { order_id } = req.body;
  
  const getReservations = db.prepare(
    'SELECT * FROM reservations WHERE order_id = ?'
  );
  const reservations = getReservations.all(order_id) as Array<{ product_id: string; quantity: number }>;
  
  for (const reservation of reservations) {
    const updateStock = db.prepare(
      'UPDATE products SET stock = stock + ? WHERE id = ?'
    );
    updateStock.run(reservation.quantity, reservation.product_id);
    
    const updateStatus = db.prepare(
      'DELETE FROM reservations WHERE order_id = ? AND product_id = ?'
    );
    updateStatus.run(order_id, reservation.product_id);
  }
  
  res.json({ success: true });
});

app.get('/inventories', (req, res) => {
  const inventories = db.prepare('SELECT * FROM reservations').all();
  const products = db.prepare('SELECT * FROM products').all();
  
  res.json({inventories, products});
});

app.listen(PORT, () => {
  console.log(`Inventory service running on port ${PORT}`);
});
