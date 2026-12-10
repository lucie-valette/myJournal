import { EmptyState } from '../components/EmptyState';

export function HabitsPage() {
  return (
    <section>
      <h1 className="page-title">Mes cases</h1>
      <EmptyState title="Tu pourras bientôt créer tes sections et tes cases à cocher." />
    </section>
  );
}
