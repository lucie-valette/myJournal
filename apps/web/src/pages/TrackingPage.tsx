import { EmptyState } from '../components/EmptyState';

export function TrackingPage() {
  return (
    <section>
      <h1 className="page-title">Suivi</h1>
      <EmptyState title="Ici pousseront les grilles de tes habitudes." mood="dodo" />
    </section>
  );
}
