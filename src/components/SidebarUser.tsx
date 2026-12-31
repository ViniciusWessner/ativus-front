type SidebarUserProps = {
  user?: {
    name: string
    email?: string
  }
}

export function SidebarUser({ user }: SidebarUserProps) {
  const name = user?.name || 'Usuário'
  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('')
    : 'U'

  return (
    <div className="sidebar-user">
      <span className="sidebar-user-avatar">{initials}</span>
      <span className="sidebar-user-info">
        <strong>{name}</strong>
        <small>{user?.email || 'Usuário não autenticado'}</small>
      </span>
    </div>
  )
}
