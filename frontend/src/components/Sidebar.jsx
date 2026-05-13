import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package,
  Warehouse, Truck, ChefHat
} from 'lucide-react'

const links = [
  { to: '/',          label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/sales',     label: 'Sales',      icon: ShoppingCart },
  { to: '/products',  label: 'Products',   icon: Package },
  { to: '/inventory', label: 'Inventory',  icon: Warehouse },
  { to: '/suppliers', label: 'Suppliers',  icon: Truck },
]

export default function Sidebar() {
  return (
    <aside style={{
      width: 'var(--sidebar-w)',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      background: 'var(--text)',
      display: 'flex',
      flexDirection: 'column',
      padding: '0',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        padding: '24px 20px 20px',
        borderBottom: '1px solid rgba(255,255,255,.1)',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'var(--accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <ChefHat size={20} color="#fff" />
        </div>
        <div>
          <div style={{ color: '#fff', fontFamily: 'Playfair Display, serif', fontSize: 17, fontWeight: 700 }}>
            BakeSmart
          </div>
          <div style={{ color: 'rgba(255,255,255,.45)', fontSize: 11 }}>Bakery System</div>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', fontWeight: 600, letterSpacing: 1, marginBottom: 10, paddingLeft: 8 }}>
          MENU
        </div>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 8,
              marginBottom: 4,
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 500,
              background: isActive ? 'var(--accent)' : 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,.6)',
              transition: 'all .15s',
            })}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,.08)', fontSize: 12, color: 'rgba(255,255,255,.3)' }}>
        BakeSmart v1.0
      </div>
    </aside>
  )
}