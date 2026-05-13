import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Truck, CheckCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import { supabase } from '../api/supabaseClient'

const empty = {
  supplier_name: '', contact_person: '', contact_number: '',
  ingredient: '', quantity: '', unit: 'kg', status: 'pending'
}

export default function Suppliers() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetch = async () => {
    const { data } = await supabase.from('purchase_orders').select('*').order('created_at', { ascending: false })
    setOrders(data || [])
  }

  useEffect(() => { fetch() }, [])

  const openAdd = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (o) => { setForm(o); setEditId(o.id); setModal(true) }

  const handleSave = async () => {
    setLoading(true)
    if (editId) {
      await supabase.from('purchase_orders').update(form).eq('id', editId)
    } else {
      await supabase.from('purchase_orders').insert([form])
    }
    setLoading(false); setModal(false); fetch()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this order?')) return
    await supabase.from('purchase_orders').delete().eq('id', id)
    fetch()
  }

  const confirmDelivery = async (order) => {
    // Mark as delivered and update inventory
    await supabase.from('purchase_orders').update({ status: 'delivered' }).eq('id', order.id)
    // Upsert to inventory
    const { data: existing } = await supabase.from('inventory')
      .select('*').eq('ingredient_name', order.ingredient).single()
    if (existing) {
      await supabase.from('inventory').update({ quantity: existing.quantity + Number(order.quantity) }).eq('id', existing.id)
    } else {
      await supabase.from('inventory').insert([{
        ingredient_name: order.ingredient,
        quantity: order.quantity,
        unit: order.unit,
        reorder_level: 5,
        supplier_name: order.supplier_name
      }])
    }
    fetch()
  }

  const filtered = orders.filter(o =>
    o.supplier_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.ingredient?.toLowerCase().includes(search.toLowerCase())
  )

  const statusCls = { pending: 'badge-yellow', delivered: 'badge-green', cancelled: 'badge-red' }

  return (
    <div>
      <Navbar title="Suppliers" />

      <div className="toolbar">
        <div className="search-bar">
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> New Purchase Order</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Contact</th>
                <th>Ingredient</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No purchase orders yet.</td></tr>
                : filtered.map(o => (
                  <tr key={o.id}>
                    <td><strong>{o.supplier_name}</strong></td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{o.contact_person}<br />{o.contact_number}</td>
                    <td>{o.ingredient}</td>
                    <td>{o.quantity}</td>
                    <td>{o.unit}</td>
                    <td><span className={`badge ${statusCls[o.status] || 'badge-orange'}`}>{o.status}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString('en-PH')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {o.status === 'pending' && (
                          <button
                            className="btn btn-sm"
                            style={{ background: 'var(--green-light)', color: 'var(--green)', border: 'none' }}
                            onClick={() => confirmDelivery(o)}
                            title="Confirm Delivery"
                          >
                            <CheckCircle size={14} />
                          </button>
                        )}
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(o)}><Pencil size={14} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}><Trash2 size={14} /></button>
                      </div>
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
              <h2 className="modal-title">{editId ? 'Edit Order' : 'New Purchase Order'}</h2>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setModal(false)}><X size={20} /></button>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label>Supplier Name</label>
                <input value={form.supplier_name || ''} onChange={e => setForm({ ...form, supplier_name: e.target.value })} placeholder="e.g. Goldilocks Supplies" />
              </div>
              <div className="form-group">
                <label>Contact Person</label>
                <input value={form.contact_person || ''} onChange={e => setForm({ ...form, contact_person: e.target.value })} placeholder="Name" />
              </div>
              <div className="form-group">
                <label>Contact Number</label>
                <input value={form.contact_number || ''} onChange={e => setForm({ ...form, contact_number: e.target.value })} placeholder="09xx-xxx-xxxx" />
              </div>
              <div className="form-group">
                <label>Ingredient</label>
                <input value={form.ingredient || ''} onChange={e => setForm({ ...form, ingredient: e.target.value })} placeholder="e.g. Bread flour" />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" value={form.quantity || ''} onChange={e => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Unit</label>
                <select value={form.unit || 'kg'} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="L">L</option>
                  <option value="mL">mL</option>
                  <option value="pcs">pcs</option>
                  <option value="bags">bags</option>
                  <option value="boxes">boxes</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status || 'pending'} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="pending">Pending</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                <Truck size={15} /> {loading ? 'Saving...' : 'Save Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}