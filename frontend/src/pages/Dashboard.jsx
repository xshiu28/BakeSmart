import { useEffect, useState } from 'react'
import { ShoppingCart, Package, AlertTriangle, DollarSign } from 'lucide-react'
import Navbar from '../components/Navbar'
import { supabase } from '../api/supabaseClient'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalProducts: 0,
    lowStock: 0,
    todaySales: 0,
  })
  const [recentSales, setRecentSales] = useState([])
  const [lowItems, setLowItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().slice(0, 10)

      const [
        { data: sales },
        { data: products },
        { data: inventory },
        { data: todaySalesData },
      ] = await Promise.all([
        supabase.from('sales').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('products').select('id'),
        supabase.from('inventory').select('*').lte('quantity', 'reorder_level'),
        supabase.from('sales').select('total_amount').gte('created_at', today),
      ])

      const todayTotal = (todaySalesData || []).reduce((s, r) => s + r.total_amount, 0)
      const low = (inventory || []).filter(i => i.quantity <= i.reorder_level)

      setStats({
        totalSales: (sales || []).length,
        totalProducts: (products || []).length,
        lowStock: low.length,
        todaySales: todayTotal,
      })
      setRecentSales(sales || [])
      setLowItems(low.slice(0, 5))
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      <Navbar title="Dashboard" />

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon orange"><DollarSign size={22} /></div>
          <div>
            <div className="stat-label">Today's Sales</div>
            <div className="stat-value">₱{stats.todaySales.toLocaleString()}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><ShoppingCart size={22} /></div>
          <div>
            <div className="stat-label">Recent Transactions</div>
            <div className="stat-value">{stats.totalSales}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow"><Package size={22} /></div>
          <div>
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{stats.totalProducts}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><AlertTriangle size={22} /></div>
          <div>
            <div className="stat-label">Low Stock Alerts</div>
            <div className="stat-value">{stats.lowStock}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Sales */}
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 16 }}>Recent Sales</h3>
          {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading...</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Amount</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.length === 0
                    ? <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No sales yet</td></tr>
                    : recentSales.map(s => (
                      <tr key={s.id}>
                        <td>{s.product_name}</td>
                        <td>{s.quantity}</td>
                        <td>₱{s.total_amount?.toLocaleString()}</td>
                        <td>
                          <span className={`badge ${s.payment_method === 'cash' ? 'badge-green' : 'badge-orange'}`}>
                            {s.payment_method}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 16 }}>⚠️ Low Ingredient Alerts</h3>
          {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading...</p> : (
            lowItems.length === 0
              ? <div className="alert alert-green">All ingredients are sufficiently stocked.</div>
              : lowItems.map(item => (
                <div key={item.id} className="alert alert-red" style={{ marginBottom: 10 }}>
                  <AlertTriangle size={16} />
                  <span><strong>{item.ingredient_name}</strong> — only {item.quantity} {item.unit} left (reorder at {item.reorder_level})</span>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  )
}