import { SagaStep } from "../sagaStep";

export class PaymentStep implements SagaStep {
    name = 'Procesar Pago'
    orderData: any
    paymentUrl: string

    constructor(orderData: any, paymentUrl: string) {
        this.orderData = orderData
        this.paymentUrl = paymentUrl
    }

    async execute(): Promise<boolean> {
        const response = await fetch(`${this.paymentUrl}/payments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: `payment_${Date.now()}`,
                order_id: this.orderData.id,
                customer_id: this.orderData.customer_id,
                amount: this.orderData.total
            })
        });

        return response.ok
    }

    async compensate(): Promise<void> {
        await fetch(`${this.paymentUrl}/payment/refund`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({order_id: this.orderData.id})
        })

        console.log(`[Compensación] Pago de orden ${this.orderData.id} reembolsado`)
    }
}