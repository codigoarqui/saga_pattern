## Estructura

```
video24_saga_pattern/
├── orders-service/       # Puerto 3001
├── payment-service/      # Puerto 3002
├── inventory-service/    # Puerto 3003
└── README.md
```

## Servicios

Cada servicio es independiente y tiene su propia base de datos SQLite.

### 1. Orders Service (Puerto 3001)

Maneja pedidos y órdenes.

```bash
cd orders-service
npm install
npm run dev
```

**Endpoints:**
- `POST /orders` - Crear orden
```bash
  curl --location 'http://localhost:3001/orders' \
  --header 'Content-Type: application/json' \
  --data '{
      "customer_id": 1,
      "items":[
          {
              "product_id": "product-1",
              "quantity": 10,
              "price": 1000
          }
      ],
      "total": 10000
  }'
```
- `GET /orders` - Obtener ordenes
```bash
  curl --location 'http://localhost:3001/orders'
```

### 2. Payment Service (Puerto 3002)

Maneja pagos y reembolsos.

```bash
cd payment-service
npm install
npm run dev
```

**Endpoints:**
- `POST /payments` - Procesar pago
- `POST /payments/refund` - Endpoint de compensación para reembolsar pago
- `GET /payments` - Obtener pago
```bash
  curl --location 'http://localhost:3002/payments'
```

### 3. Inventory Service (Puerto 3003)

Maneja inventario y reservas.

```bash
cd inventory-service
npm install
npm run dev
```

**Endpoints:**
- `POST /inventory/reserve` - Reservar inventario
- `POST /inventory/release` - Endpoint de compensación para liberar inventario
- `GET /inventories` - Obtener productos e inventarios
```bash
  curl --location 'http://localhost:3003/inventories'
```

**Productos precargados:**
- product-1: Laptop (stock: 100)
- product-2: Mouse (stock: 200)
- product-3: Keyboard (stock: 150)