import { EmptyState } from '../components/EmptyState';
import { NewSectionForm } from '../components/NewSectionForm';
import { SectionCard } from '../components/SectionCard';
import { useSections } from '../hooks/useSections';

export function HabitsPage() {
  const { sections, error, run } = useSections();

  return (
    <section>
      <h1 className="page-title">Mes cases</h1>
      <p className="page-intro">
        Range tes petites habitudes par sections. Chaque section a sa couleur, que tu retrouveras
        dans ta page du jour et dans le suivi.
      </p>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <div className="habits-layout">
        <div className="section-list">
          {sections === null && !error && <p className="muted">Chargement…</p>}
          {sections?.length === 0 && (
            <EmptyState title="Aucune section pour l’instant.">
              Crée ta première section avec le formulaire, par exemple « Sport » ou « Sommeil ».
            </EmptyState>
          )}
          {sections?.map((section, index) => (
            <SectionCard
              key={`${section.id}-${section.name}-${section.color}-${section.emoji}`}
              section={section}
              isFirst={index === 0}
              isLast={index === sections.length - 1}
              run={run}
            />
          ))}
        </div>
        <NewSectionForm run={run} />
      </div>
    </section>
  );
}
