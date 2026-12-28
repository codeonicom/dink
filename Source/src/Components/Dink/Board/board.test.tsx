/* board.test.tsx — how the court behaves under taps, keys and dialogs. */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useMatchStore, useMatchView } from '../../../Stores/useMatchStore';
import type { Pair } from '../../../Types/Game';
import { TAP_REPEAT_MS } from '../anim';
import { Scoreboard } from '../Scoreboard';
import { SKINS } from '../skins';
import { RESULT_ARM_MS } from './BoardFooter';

const onFinish = vi.fn();

function Board() {
  const m = useMatchView();

  return m ? (
    <Scoreboard
      m={m}
      skin={SKINS.court}
      onExit={vi.fn()}
      onNewMatch={vi.fn()}
      onFinish={onFinish}
    />
  ) : null;
}

const half = (name: string) => screen.getByRole('button', { name: `Rally won by ${name}` });
const score = () => useMatchStore.getState().state!.score;
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const spokenText = () => document.querySelector('[aria-live="polite"]')!.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
  onFinish.mockClear();
  useMatchStore.setState({ state: null, past: [], createdAt: 0, finishedAt: null });
  useMatchStore.getState().start({
    mode: 'singles',
    names: ['You', 'Riley'] as Pair,
    target: 11,
    winByTwo: true,
  });
});

describe('court', () => {
  it('ignores a repeat tap on the same half, but not on the other', () => {
    render(<Board />);
    fireEvent.click(half('You'));
    wait(60);
    fireEvent.click(half('You'));
    expect(score()).toEqual([1, 0]);
    fireEvent.click(half('Riley'));
    expect(useMatchStore.getState().state!.server).toBe(1);
    wait(TAP_REPEAT_MS);
    fireEvent.click(half('Riley'));
    expect(score()).toEqual([1, 1]);
  });

  it('has no control inside another', () => {
    const { container } = render(<Board />);
    expect(container.querySelector('button button, button input, button a')).toBeNull();
  });

  it('says each rally, and an undo as an undo', () => {
    render(<Board />);
    fireEvent.click(half('Riley'));
    expect(spokenText()).toBe('Side out. Riley serves. Riley 0, You 0.');
    fireEvent.click(screen.getByRole('button', { name: /Undo/ }));
    expect(spokenText()).toBe('Undone. You serve. You 0, Riley 0.');
    expect(screen.getByText('Undone')).toBeTruthy();
  });

  it('holds "See result" back for a moment after the winning point', () => {
    for (let i = 0; i < 10; i++) useMatchStore.getState().award(0);
    render(<Board />);
    fireEvent.click(half('You'));
    const result = screen.getByRole('button', { name: /See result/ });
    fireEvent.click(result);
    expect(onFinish).not.toHaveBeenCalled();
    wait(RESULT_ARM_MS);
    fireEvent.click(result);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe('dialogs', () => {
  it('takes focus, closes on Escape and gives focus back', () => {
    useMatchStore.getState().award(0);
    render(<Board />);
    const home = screen.getByRole('button', { name: 'Home' });
    home.focus();
    fireEvent.click(home);
    const dialog = screen.getByRole('dialog', { name: 'Leave this match?' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(home);
  });

  it('keeps the previous name when a field is left empty', () => {
    render(<Board />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit player names' }));
    fireEvent.change(screen.getByLabelText('Bottom of court'), { target: { value: ' ' } });
    fireEvent.change(screen.getByLabelText('Top of court'), { target: { value: 'Mara' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save names' }));
    expect(useMatchStore.getState().state!.names).toEqual(['You', 'Mara']);
    expect(score()).toEqual([0, 0]);
  });

  it('opens the rules on the format being played', () => {
    useMatchStore.getState().start({
      mode: 'doubles',
      names: [
        ['You', 'Sam'],
        ['Theo', 'Mara'],
      ],
      target: 11,
      winByTwo: true,
    });
    render(<Board />);
    fireEvent.click(screen.getByRole('button', { name: 'How to play' }));
    expect(screen.getByText('Both partners serve')).toBeTruthy();
  });
});
