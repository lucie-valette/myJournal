import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { todayIso } from './lib/dates';
import { CalendarPage } from './pages/CalendarPage';
import { DayPage } from './pages/DayPage';
import { HabitsPage } from './pages/HabitsPage';
import { TrackingPage } from './pages/TrackingPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to={`/jour/${todayIso()}`} replace />} />
        <Route path="/jour/:date?" element={<DayPage />} />
        <Route path="/calendrier" element={<CalendarPage />} />
        <Route path="/suivi" element={<TrackingPage />} />
        <Route path="/cases" element={<HabitsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
