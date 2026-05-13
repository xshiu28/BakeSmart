import express from 'express'
import { supabase } from '../supabaseClient.js'

const router = express.Router()

// GET all inventory
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('inventory')
    .select('*')
    .order('ingredient_name')
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET low stock alerts (quantity <= reorder_level)
router.get('/alerts/low-stock', async (req, res) => {
  const { data, error } = await supabase
    .from('inventory')
    .select('*')
    .order('ingredient_name')
  if (error) return res.status(500).json({ error: error.message })

  const lowStock = data.filter(item => Number(item.quantity) <= Number(item.reorder_level))
  res.json(lowStock)
})

// GET single ingredient
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('inventory')
    .select('*')
    .eq('id', req.params.id)
    .single()
  if (error) return res.status(404).json({ error: 'Ingredient not found' })
  res.json(data)
})

// POST add ingredient
router.post('/', async (req, res) => {
  const { ingredient_name, quantity, unit, reorder_level, supplier_name } = req.body
  if (!ingredient_name) return res.status(400).json({ error: 'ingredient_name is required' })

  const { data, error } = await supabase
    .from('inventory')
    .insert([{ ingredient_name, quantity: quantity || 0, unit: unit || 'kg', reorder_level: reorder_level || 5, supplier_name }])
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// PUT update ingredient
router.put('/:id', async (req, res) => {
  const { ingredient_name, quantity, unit, reorder_level, supplier_name } = req.body
  const { data, error } = await supabase
    .from('inventory')
    .update({ ingredient_name, quantity, unit, reorder_level, supplier_name })
    .eq('id', req.params.id)
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// DELETE ingredient
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('inventory').delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ message: 'Ingredient deleted' })
})

export default router