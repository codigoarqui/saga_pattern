import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';

const app = express();
const PORT = 3002;

const db = new Database('data/payments.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS payments (
    order_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    amount REAL NOT NULL,
    transaction_id TEXT,
    created_at TEXT NOT NULL
  )
`);

app.use(cors());
app.use(express.json());

app.post('/payments', (req, res) => {
  const { order_id, customer_id, amount } = req.body;
  
  const transactionId = `txn_${Date.now()}`;
  
  const stmt = db.prepare(
    'INSERT INTO payments (order_id, customer_id, amount, transaction_id, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  
  stmt.run(order_id, customer_id, amount, transactionId, new Date().toISOString());
  
  res.json({ success: true, transaction_id: transactionId });
});

app.post('/payment/refund', (req, res) => {
  const { order_id } = req.body;
  
  const stmt = db.prepare(
    'DELETE FROM payments WHERE order_id = ?'
  );
  
  stmt.run(order_id);
  
  res.json({ success: true });
});

app.get('/payments', (req, res) => {
  const payments = db.prepare('SELECT * FROM payments').all();
  
  res.json(payments);
});

app.listen(PORT, () => {
  console.log(`Payment service running on port ${PORT}`);
});
