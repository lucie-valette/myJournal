import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MoodPicker } from './MoodPicker';

describe('MoodPicker', () => {
  it('ajoute un emoji de la palette', async () => {
    const onChange = vi.fn();
    render(<MoodPicker value={['😊']} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Ajouter 🥰' }));

    expect(onChange).toHaveBeenCalledWith(['😊', '🥰']);
  });

  it('retire un emoji déjà choisi', async () => {
    const onChange = vi.fn();
    render(<MoodPicker value={['😊', '🥰']} onChange={onChange} />);

    const selected = screen.getByRole('button', { name: 'Retirer 😊' });
    expect(selected).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(selected);

    expect(onChange).toHaveBeenCalledWith(['🥰']);
  });

  it('bloque les ajouts une fois le maximum atteint', () => {
    render(<MoodPicker value={['😊', '🥰']} max={2} onChange={vi.fn()} />);

    expect(screen.getByText('2/2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajouter 🤩' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Retirer 😊' })).toBeEnabled();
  });

  it('accepte un emoji personnalisé', async () => {
    const onChange = vi.fn();
    render(<MoodPicker value={[]} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('Un autre emoji ?'), '🦄');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    expect(onChange).toHaveBeenCalledWith(['🦄']);
  });
});
