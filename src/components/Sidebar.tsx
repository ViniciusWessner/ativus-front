import { NavLink } from 'react-router-dom'
import { SidebarUser } from './SidebarUser'

const links = [
  { label: 'Dashboard', to: '/' },
  { label: 'Patrimônios', to: '/patrimonios' },
]

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">
          <img src="/ativus.png" alt="Ativus" />
        </span>
        <span className="brand-name">Ativus</span>
      </div>
      <nav className="nav" aria-label="Navegação principal">
        {links.map((link) => (
          <NavLink
            key={link.to}
            className={({ isActive }) =>
              `nav-link${isActive ? ' active' : ''}`
            }
            to={link.to}
          >
            <span className="nav-link-text">{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <SidebarUser />
    </aside>
  )
}
