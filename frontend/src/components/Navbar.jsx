import { Bell, User } from 'lucide-react'

export default function Navbar({ title = 'Dashboard' }) {
  const now = new Date().toLocaleDateString('en-PH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 28,
      paddingBottom: 20,
      borderBottom: '1px solid var(--border)',
    }}>
      <div>
        <h1 style={{ fontSize: 26, fontFamily: 'Playfair Display, serif' }}>{title}</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{now}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '8px 10px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', color: 'var(--text-muted)'
        }}>
          <Bell size={18} />
        </button>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '6px 12px',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'var(--accent-light)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'var(--accent)'
          }}>
            <User size={16} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Admin</span>
        </div>
      </div>
    </header>
  )
}