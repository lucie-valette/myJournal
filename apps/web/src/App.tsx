import { NavLink, Navigate, Route, Routes } from 'react-router';
import { CalendarPage } from './pages/CalendarPage';
import { DayPage } from './pages/DayPage';
import { HabitsPage } from './pages/HabitsPage';
import { TrackingPage } from './pages/TrackingPage';

const links = [
  { to: '/jour', label: "Aujourd'hui" },
  { to: '/calendrier', label: 'Calendrier' },
  { to: '/suivi', label: 'Suivi' },
  { to: '/cases', label: 'Mes cases' },
];

export function App() {
  return (
    <>
      <header>
        <h1>myJournal</h1>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/jour" replace />} />
          <Route path="/jour/:date?" element={<DayPage />} />
          <Route path="/calendrier" element={<CalendarPage />} />
          <Route path="/suivi" element={<TrackingPage />} />
          <Route path="/cases" element={<HabitsPage />} />
          <Route path="*" element={<Navigate to="/jour" replace />} />
        </Routes>
      </main>
    </>
  );
}
