import { NavLink, Outlet } from 'react-router-dom'
import './Navbar.css'

export function Navbar() {
  const publicLinks = [
    { to: '/', label: 'Accueil' },
    // { to: '/comment-ca-marche', label: 'Comment ça marche' }, // ← idem
    // { to: '/comment-ca-marche', label: 'Comment ça marche' }, // ← idem
    // { to: '/comment-ca-marche', label: 'Comment ça marche' }, // ← idem
  ]

  return (
      <>
        <header className="navbar">
          <div className="container navbar__inner">
            {/* Logo / Marque */}
            <div className="navbar__brand">
            <span className="navbar__brand-text">
              Talent<span className="navbar__brand-accent">AI</span>
            </span>
            </div>

            {/* Navigation principale */}
            <nav className="navbar__tabs">
              {publicLinks.map((link) => (
                  <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) =>
                          isActive ? 'navbar__tab active' : 'navbar__tab'
                      }
                  >
                    {link.label}
                  </NavLink>
              ))}
            </nav>

            {/* Boutons de connexion / inscription */}
            <div className="navbar__guest">
              <NavLink to="/inscription" className="navbar__signup">
                S'inscrire
              </NavLink>
              <NavLink to="/connexion" className="navbar__login-btn">
                Se connecter
              </NavLink>
            </div>
          </div>
        </header>

        {/* Indispensable : rend la route enfant (LoginPage, RegisterPage, etc.) */}
      </>
  )
}