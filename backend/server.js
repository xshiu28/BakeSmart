import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import productRoutes   from './routes/products.js'
import salesRoutes     from './routes/sales.js'
import inventoryRoutes from './routes/inventory.js'
import supplierRoutes  from './routes/suppliers.js'
import dashboardRoutes from './routes/dashboard.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // Vite frontend
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json())

// Health check
app.get('/', (req, res) => {
  res.json({ message: '🍞 BakeSmart API is running!', version: '1.0.0' })
})

// Routes
app.use('/api/products',   productRoutes)
app.use('/api/sales',      salesRoutes)
app.use('/api/inventory',  inventoryRoutes)
app.use('/api/suppliers',  supplierRoutes)
app.use('/api/dashboard',  dashboardRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`✅ BakeSmart backend running on http://localhost:${PORT}`)
})