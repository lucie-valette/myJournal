import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { Mochi } from './Mochi';

const links = [
  { to: '/jour', label: "Aujourd'hui", icon: '✏️' },
  { to: '/calendrier', label: 'Calendrier', icon: '📅' },
  { to: '/suivi', label: 'Suivi', icon: '🌱' },
  { to: '/cases', label: 'Mes cases', icon: '🧺' },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <header className="topbar">
        <Link to="/jour" className="brand" aria-label="myJournal, retour à aujourd'hui">
          <Mochi size={44} mood="content" />
          <span className="brand__name">myJournal</span>
        </Link>
        <nav className="nav" aria-label="Navigation principale">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="nav__link">
              <span className="nav__icon" aria-hidden="true">
                {link.icon}
              </span>
              <span className="nav__label">{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="contenu" className="content">
        {children}
      </main>
    </div>
  );
}
