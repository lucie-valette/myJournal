import { EmptyState } from '../components/EmptyState';

export function CalendarPage() {
  return (
    <section>
      <h1 className="page-title">Calendrier</h1>
      <EmptyState title="Bientôt, tes humeurs du mois en un coup d'œil." />
    </section>
  );
}
