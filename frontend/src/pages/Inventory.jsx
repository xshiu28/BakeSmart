import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, AlertTriangle } from 'lucide-react'
import Navbar from '../components/Navbar'
import { supabase } from '../api/supabaseClient'

const empty = { ingredient_name: '', quantity: '', unit: 'kg', reorder_level: '', supplier_name: '' }

export default function Inventory() {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetch = async () => {
    const { data } = await supabase.from('inventory').select('*').order('ingredient_name')
    setItems(data || [])
  }

  useEffect(() => { fetch() }, [])

  const openAdd = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (item) => { setForm(item); setEditId(item.id); setModal(true) }

  const handleSave = async () => {
    setLoading(true)
    if (editId) {
      await supabase.from('inventory').update(form).eq('id', editId)
    } else {
      await supabase.from('inventory').insert([form])
    }
    setLoading(false); setModal(false); fetch()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this ingredient?')) return
    await supabase.from('inventory').delete().eq('id', id)
    fetch()
  }

  const filtered = items.filter(i =>
    i.ingredient_name?.toLowerCase().includes(search.toLowerCase()) ||
    i.supplier_name?.toLowerCase().includes(search.toLowerCase())
  )

  const lowCount = items.filter(i => i.quantity <= i.reorder_level).length

  const getStatus = (i) => {
    if (i.quantity <= 0) return { label: 'Out of Stock', cls: 'badge-red' }
    if (i.quantity <= i.reorder_level) return { label: 'Low Stock', cls: 'badge-yellow' }
    return { label: 'Adequate', cls: 'badge-green' }
  }

  return (
    <div>
      <Navbar title="Inventory" />

      {lowCount > 0 && (
        <div className="alert alert-red" style={{ marginBottom: 16 }}>
          <AlertTriangle size={16} />
          <strong>{lowCount} ingredient{lowCount > 1 ? 's' : ''} running low or out of stock.</strong> Please reorder soon.
        </div>
      )}

      <div className="toolbar">
        <div className="search-bar">
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search ingredients..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Ingredient</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Reorder At</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No ingredients found.</td></tr>
                : filtered.map(i => {
                  const s = getStatus(i)
                  return (
                    <tr key={i.id}>
                      <td><strong>{i.ingredient_name}</strong></td>
                      <td style={{ color: i.quantity <= i.reorder_level ? 'var(--red)' : undefined }}>
                        <strong>{i.quantity}</strong>
                      </td>
                      <td>{i.unit}</td>
                      <td>{i.reorder_level}</td>
                      <td>{i.supplier_name || '—'}</td>
                      <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(i)}><Pencil size={14} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(i.id)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editId ? 'Edit Ingredient' : 'Add Ingredient'}</h2>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setModal(false)}><X size={20} /></button>
            </div>
            <div className="form-grid">
              <div className="form-group full">
                <label>Ingredient Name</label>
                <input value={form.ingredient_name || ''} onChange={e => setForm({ ...form, ingredient_name: e.target.value })} placeholder="e.g. All-purpose flour" />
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
                <label>Reorder Level</label>
                <input type="number" value={form.reorder_level || ''} onChange={e => setForm({ ...form, reorder_level: e.target.value })} placeholder="Alert when below..." />
              </div>
              <div className="form-group">
                <label>Supplier Name</label>
                <input value={form.supplier_name || ''} onChange={e => setForm({ ...form, supplier_name: e.target.value })} placeholder="Optional" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save Ingredient'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}