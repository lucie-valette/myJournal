import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Section } from '../lib/api';
import { DayChecklist } from './DayChecklist';

const sections: Section[] = [
  {
    id: 1,
    name: 'Sport',
    color: '#8ee3c8',
    emoji: '🏃',
    position: 0,
    habits: [
      { id: 1, sectionId: 1, label: 'Courir', position: 0 },
      { id: 2, sectionId: 1, label: 'Étirements', position: 1 },
    ],
  },
  { id: 2, name: 'Vide', color: '#ffe07a', emoji: '', position: 1, habits: [] },
];

describe('DayChecklist', () => {
  it('affiche les cases par section, sans les sections vides', () => {
    render(<DayChecklist sections={sections} checked={new Set([2])} onToggle={vi.fn()} />);

    expect(screen.getByRole('group', { name: /Sport/ })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Vide/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Courir')).not.toBeChecked();
    expect(screen.getByLabelText('Étirements')).toBeChecked();
  });

  it('prévient quand une case est cochée', async () => {
    const onToggle = vi.fn();
    render(<DayChecklist sections={sections} checked={new Set()} onToggle={onToggle} />);

    await userEvent.click(screen.getByLabelText('Courir'));

    expect(onToggle).toHaveBeenCalledWith(1);
  });

  it('invite à créer des cases quand il n’y en a aucune', () => {
    render(
      <MemoryRouter>
        <DayChecklist sections={[]} checked={new Set()} onToggle={vi.fn()} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Créer mes cases' })).toHaveAttribute('href', '/cases');
  });
});
