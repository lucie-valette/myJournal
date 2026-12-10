import { EmptyState } from '../components/EmptyState';

export function DayPage() {
  return (
    <section>
      <h1 className="page-title">Aujourd'hui</h1>
      <EmptyState title="Ta page du jour arrive très vite." mood="content">
        Tu pourras y écrire, choisir ton humeur et cocher tes petites habitudes.
      </EmptyState>
    </section>
  );
}
