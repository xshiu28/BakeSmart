import express from 'express'
import { supabase } from '../supabaseClient.js'

const router = express.Router()

// GET all sales
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET today's sales summary
router.get('/summary/today', async (req, res) => {
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('sales')
    .select('total_amount, quantity')
    .gte('created_at', today)
  if (error) return res.status(500).json({ error: error.message })

  const totalRevenue = data.reduce((sum, s) => sum + Number(s.total_amount), 0)
  const totalOrders = data.length
  const totalItems = data.reduce((sum, s) => sum + Number(s.quantity), 0)

  res.json({ totalRevenue, totalOrders, totalItems, date: today })
})

// POST create a sale (also deducts product stock)
router.post('/', async (req, res) => {
  const { product_id, product_name, quantity, unit_price, total_amount, payment_method, cashier_name } = req.body

  if (!product_id || !quantity || !total_amount) {
    return res.status(400).json({ error: 'product_id, quantity, and total_amount are required' })
  }

  // Check product stock
  const { data: product, error: prodErr } = await supabase
    .from('products')
    .select('stock, name')
    .eq('id', product_id)
    .single()

  if (prodErr || !product) return res.status(404).json({ error: 'Product not found' })
  if (product.stock < quantity) {
    return res.status(400).json({ error: `Insufficient stock. Only ${product.stock} available.` })
  }

  // Insert sale
  const { data: sale, error: saleErr } = await supabase
    .from('sales')
    .insert([{
      product_id,
      product_name: product_name || product.name,
      quantity,
      unit_price,
      total_amount,
      payment_method: payment_method || 'cash',
      cashier_name: cashier_name || 'Staff'
    }])
    .select()
    .single()

  if (saleErr) return res.status(500).json({ error: saleErr.message })

  // Deduct stock
  await supabase
    .from('products')
    .update({ stock: product.stock - quantity })
    .eq('id', product_id)

  res.status(201).json(sale)
})

// DELETE sale
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('sales').delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ message: 'Sale deleted' })
})

export default router