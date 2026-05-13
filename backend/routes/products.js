import express from 'express'
import { supabase } from '../supabaseClient.js'

const router = express.Router()

// GET all products
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET single product
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .single()
  if (error) return res.status(404).json({ error: 'Product not found' })
  res.json(data)
})

// POST create product
router.post('/', async (req, res) => {
  const { name, category, price, stock, description } = req.body
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'name and price are required' })
  }
  const { data, error } = await supabase
    .from('products')
    .insert([{ name, category, price, stock: stock || 0, description }])
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// PUT update product
router.put('/:id', async (req, res) => {
  const { name, category, price, stock, description } = req.body
  const { data, error } = await supabase
    .from('products')
    .update({ name, category, price, stock, description })
    .eq('id', req.params.id)
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// DELETE product
router.delete('/:id', async (req, res) => {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ message: 'Product deleted successfully' })
})

export default router