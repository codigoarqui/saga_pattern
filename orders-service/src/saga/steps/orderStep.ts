import { SagaStep } from "../sagaStep";

export class OrderStep implements SagaStep {
    name = 'Crear Orden';
    orderData: any
    db: any

    constructor(orderData: any, db: any) {
        this.orderData = orderData
        this.db = db
    }

    async execute(): Promise<boolean> {
        const orderId = `order_${Date.now()}`;
        this.orderData.id = orderId

        const stmt = this.db.prepare(
            'INSERT INTO orders (id, customer_id, total, created_at) VALUES (?, ?, ?, ?)'
        );

        stmt.run(orderId, this.orderData.customer_id, this.orderData.total, new Date().toISOString());

        const itemStmt = this.db.prepare(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
        );

        for (const item of this.orderData.items) {
            itemStmt.run(orderId, item.product_id, item.quantity, item.price);
        }

        return true
    }

    async compensate(): Promise<void> {
        this.db.prepare('DELETE FROM order_items WHERE order_id = ?').run(this.orderData.id)
        this.db.prepare('DELETE FROM orders WHERE id = ?').run(this.orderData.id)

        console.log(`[Compensación] Orden ${this.orderData.id} y sus items eliminados`)
    }
}