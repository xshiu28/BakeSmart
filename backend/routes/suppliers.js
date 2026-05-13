import express from 'express'
import { supabase } from '../supabaseClient.js'

const router = express.Router()

// GET all purchase orders
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET single order
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*')
    .eq('id', req.params.id)
    .single()
  if (error) return res.status(404).json({ error: 'Order not found' })
  res.json(data)
})

// POST create purchase order
router.post('/', async (req, res) => {
  const { supplier_name, contact_person, contact_number, ingredient, quantity, unit, status } = req.body
  if (!supplier_name || !ingredient || !quantity) {
    return res.status(400).json({ error: 'supplier_name, ingredient, and quantity are required' })
  }
  const { data, error } = await supabase
    .from('purchase_orders')
    .insert([{ supplier_name, contact_person, contact_number, ingredient, quantity, unit: unit || 'kg', status: status || 'pending' }])
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// PUT update order
router.put('/:id', async (req, res) => {
  const { supplier_name, contact_person, contact_number, ingredient, quantity, unit, status } = req.body
  const { data, error } = await supabase
    .from('purchase_orders')
    .update({ supplier_name, contact_person, contact_number, ingredient, quantity, unit, status })
    .eq('id', req.params.id)
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// PATCH confirm delivery — marks delivered and updates inventory
router.patch('/:id/confirm-delivery', async (req, res) => {
  const { data: order, error: orderErr } = await supabase
    .from('purchase_orders')
    .select('*')
    .eq('id', req.params.id)
    .single()
  if (orderErr || !order) return res.status(404).json({ error: 'Order not found' })
  if (order.status === 'delivered') return res.status(400).json({ error: 'Already delivered' })

  // Mark as delivered
  await supabase
    .from('purchase_orders')
    .update({ status: 'delivered' })
    .eq('id', req.params.id)

  // Upsert inventory
  const { data: existing } = await supabase
    .from('inventory')
    .select('*')
    .eq('ingredient_name', order.ingredient)
    .single()

  if (existing) {
    await supabase
      .from('inventory')
      .update({ quantity: Number(existing.quantity) + Number(order.quantity) })
      .eq('id', existing.id)
  } else {
    await supabase.from('inventory').insert([{
      ingredient_name: order.ingredient,
      quantity: order.quantity,
      unit: order.unit,
      reorder_level: 5,
      supplier_name: order.supplier_name
    }])
  }

  res.json({ message: 'Delivery confirmed and inventory updated.' })
})

// DELETE order
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('purchase_orders').delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ message: 'Order deleted' })
})

export default router