import express from 'express'
import { supabase } from '../supabaseClient.js'

const router = express.Router()

// GET full dashboard summary
router.get('/', async (req, res) => {
  const today = new Date().toISOString().slice(0, 10)

  const [
    { data: salesData },
    { data: products },
    { data: inventory },
    { data: todaySales },
  ] = await Promise.all([
    supabase.from('sales').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('products').select('id, name, stock'),
    supabase.from('inventory').select('*'),
    supabase.from('sales').select('total_amount, quantity').gte('created_at', today),
  ])

  const todayRevenue = (todaySales || []).reduce((s, r) => s + Number(r.total_amount), 0)
  const todayOrders = (todaySales || []).length
  const lowStock = (inventory || []).filter(i => Number(i.quantity) <= Number(i.reorder_level))

  res.json({
    todayRevenue,
    todayOrders,
    totalProducts: (products || []).length,
    lowStockCount: lowStock.length,
    lowStockItems: lowStock,
    recentSales: salesData || [],
  })
})

export default router