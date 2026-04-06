import { SagaStep } from "../sagaStep";

export class InventoryStep implements SagaStep {
    name = 'Reservar Inventario'
    orderData: any
    inventoryUrl: string

    constructor(orderData: any, inventoryUrl: string) {
        this.orderData = orderData
        this.inventoryUrl = inventoryUrl
    }

    async execute(): Promise<boolean> {
        const response = await fetch(`${this.inventoryUrl}/inventory/reserve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                order_id: this.orderData.id,
                items: this.orderData.items
            })
        });

        return response.ok
    }

    async compensate(): Promise<void> {
        await fetch(`${this.inventoryUrl}/inventory/release`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({order_id : this.orderData.id})
        })

        console.log('[Compensación] Inventario liberado')
    }
}