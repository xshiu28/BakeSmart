import { useEffect, useState } from 'react'
import { Plus, Search, Printer, X, ShoppingBag } from 'lucide-react'
import Navbar from '../components/Navbar'
import { supabase } from '../api/supabaseClient'

const emptyForm = { product_id: '', product_name: '', quantity: 1, unit_price: 0, total_amount: 0, payment_method: 'cash', cashier_name: 'Staff' }

export default function Sales() {
  const [sales, setSales] = useState([])
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [receipt, setReceipt] = useState(null)

  const fetchSales = async () => {
    const { data } = await supabase.from('sales').select('*').order('created_at', { ascending: false })
    setSales(data || [])
  }

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').gt('stock', 0)
    setProducts(data || [])
  }

  useEffect(() => { fetchSales(); fetchProducts() }, [])

  const selectProduct = (e) => {
    const prod = products.find(p => p.id === e.target.value)
    if (!prod) return
    setForm(f => ({
      ...f,
      product_id: prod.id,
      product_name: prod.name,
      unit_price: prod.price,
      total_amount: prod.price * f.quantity
    }))
  }

  const handleQty = (e) => {
    const qty = parseInt(e.target.value) || 1
    setForm(f => ({ ...f, quantity: qty, total_amount: f.unit_price * qty }))
  }

  const handleSave = async () => {
    if (!form.product_id) return alert('Please select a product.')
    setLoading(true)
    const { data, error } = await supabase.from('sales').insert([form]).select()
    if (!error) {
      // Deduct stock
      const prod = products.find(p => p.id === form.product_id)
      await supabase.from('products').update({ stock: prod.stock - form.quantity }).eq('id', form.product_id)
      setReceipt({ ...form, created_at: new Date().toLocaleString('en-PH') })
      setModal(false)
      fetchSales(); fetchProducts()
    }
    setLoading(false)
  }

  const printReceipt = () => window.print()

  const filtered = sales.filter(s =>
    s.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.payment_method?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <Navbar title="Sales" />

      {receipt && (
        <div className="alert alert-green" style={{ marginBottom: 16, justifyContent: 'space-between' }}>
          <span>✅ Sale recorded for <strong>{receipt.product_name}</strong> — ₱{receipt.total_amount} ({receipt.payment_method})</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={printReceipt}><Printer size={14} /> Print Receipt</button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setReceipt(null)}><X size={16} /></button>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="search-bar">
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search sales..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setModal(true) }}>
          <Plus size={16} /> New Sale
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Cashier</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No sales recorded yet.</td></tr>
                : filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.product_name}</strong></td>
                    <td>{s.quantity}</td>
                    <td>₱{Number(s.unit_price).toLocaleString()}</td>
                    <td><strong>₱{Number(s.total_amount).toLocaleString()}</strong></td>
                    <td>
                      <span className={`badge ${s.payment_method === 'cash' ? 'badge-green' : 'badge-orange'}`}>
                        {s.payment_method}
                      </span>
                    </td>
                    <td>{s.cashier_name}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {new Date(s.created_at).toLocaleDateString('en-PH')}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Process Sale</h2>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setModal(false)}><X size={20} /></button>
            </div>
            <div className="form-grid">
              <div className="form-group full">
                <label>Select Product</label>
                <select value={form.product_id} onChange={selectProduct}>
                  <option value="">-- Choose a product --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} — ₱{p.price} (stock: {p.stock})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" min={1} value={form.quantity} onChange={handleQty} />
              </div>
              <div className="form-group">
                <label>Unit Price</label>
                <input type="number" readOnly value={form.unit_price} style={{ background: 'var(--bg)' }} />
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })}>
                  <option value="cash">Cash</option>
                  <option value="gcash">GCash</option>
                  <option value="card">Card</option>
                  <option value="maya">Maya</option>
                </select>
              </div>
              <div className="form-group">
                <label>Cashier</label>
                <input value={form.cashier_name} onChange={e => setForm({ ...form, cashier_name: e.target.value })} />
              </div>
            </div>

            {/* Total display */}
            <div style={{
              background: 'var(--accent-light)', borderRadius: 8, padding: '14px 16px',
              marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <span style={{ fontWeight: 600 }}>Total Amount</span>
              <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'var(--accent)' }}>
                ₱{Number(form.total_amount).toLocaleString()}
              </span>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                <ShoppingBag size={15} /> {loading ? 'Processing...' : 'Confirm Sale'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}