import { NavLink } from 'react-router'

function DesktopNavLinks() {
  const links = [
    {
      name: 'Feed',
      to: '/feed',
    },
    {
      name: 'Discover',
      to: '/discover',
    },
  ]

  return (
    <nav className="flex items-center gap-1 rounded-xl bg-muted/60 p-1">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `
            rounded-lg px-3 py-1.5 text-base font-medium transition-all
            ${
              isActive
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
            }
            `
          }
        >
          {link.name}
        </NavLink>
      ))}
    </nav>
  )
}

export default DesktopNavLinks