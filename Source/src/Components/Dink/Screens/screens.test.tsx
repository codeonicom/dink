import { fireEvent, render, screen } from '@testing-library/react';

import type { MatchRecord } from '../../../Types/Game';
import { Toggle } from '../UiKit';
import { CompleteScreen } from './Complete';
import { HistoryScreen } from './History';
import { MatchRow } from './MatchRow';

const match: MatchRecord = {
  id: 'm1',
  mode: 'singles',
  names: ['You', 'Ana'],
  score: [11, 7],
  winner: 0,
  target: 11,
  durationMs: 60000,
  date: Date.now(),
};
const noop = () => {};

describe('HistoryScreen', () => {
  it('asks before deleting, and deletes only on confirm', () => {
    const onClear = vi.fn();
    render(
      <HistoryScreen history={[match, { ...match, id: 'm2' }]} onBack={noop} onClear={onClear} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('dialog', { name: 'Delete all 2 matches?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClear).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});

describe('MatchRow', () => {
  it('shows both sides with their scores, and is a button only when it leads somewhere', () => {
    const { container, rerender } = render(<MatchRow rec={match} />);
    expect(container).toHaveTextContent('Winner: You11Ana7');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<MatchRow rec={match} onClick={noop} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});

describe('CompleteScreen', () => {
  it('words the winner correctly and offers to undo the last point', () => {
    const onUndoLast = vi.fn();
    render(
      <CompleteScreen
        rec={match}
        scoreType={{ font: 'serif', weight: 400 }}
        onRematch={noop}
        onNew={noop}
        onHome={noop}
        onUndoLast={onUndoLast}
      />
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('You take the game');
    fireEvent.click(screen.getByRole('button', { name: 'Not right? Undo last point' }));
    expect(onUndoLast).toHaveBeenCalledOnce();
  });
});

describe('Toggle', () => {
  it('is a named switch that reports its state', () => {
    const onChange = vi.fn();
    render(
      <>
        <span id="name">Win by 2</span>
        <Toggle on onChange={onChange} labelledBy="name" />
      </>
    );
    const toggle = screen.getByRole('switch', { name: 'Win by 2' });

    expect(toggle).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
