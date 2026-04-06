import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { OrderStep } from './saga/steps/orderStep';
import { PaymentStep } from './saga/steps/paymentStep';
import { InventoryStep } from './saga/steps/inventoryStep';
import { SagaOrchestrator } from './saga/sagaOrchestrator';

const app = express();
const PORT = 3001;

const PAYMENTS_URL = 'http://localhost:3002';
const INVENTORY_URL = 'http://localhost:3003';

const db = new Database('data/orders.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    total REAL NOT NULL,
    created_at TEXT NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id))
`);

app.use(cors());
app.use(express.json());

app.post('/orders', async (req, res) => {
  const { customer_id, items, total } = req.body;
  const orderData = {customer_id, items, total, id: '', amount: 0}
  const steps = [
    new OrderStep(orderData, db),
    new PaymentStep(orderData, PAYMENTS_URL),
    new InventoryStep(orderData, INVENTORY_URL)
  ]

  const orchestrator = new SagaOrchestrator(steps)
  try {
    await orchestrator.execute()
    res.json({ success: true, order_id: orderData.id });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/orders', (req, res) => {
  const orderStmt = db.prepare('SELECT * FROM orders').all() as any;
  const orders = []
  for (const order of orderStmt) {
    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const items = itemsStmt.all(order.id);
    orders.push({...order, items})
  }
  
  res.json(orders);
});

app.listen(PORT, () => {
  console.log(`Orders service running on port ${PORT}`);
});