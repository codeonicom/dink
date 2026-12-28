import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBackGuard, useScreenHistory } from './useScreenHistory';

type Name = 'home' | 'setup' | 'play' | 'settings';

const mount = (first: Name = 'home') =>
  renderHook(() => useScreenHistory<Name>('home', () => first));

const pressBack = () => act(() => window.history.back());

beforeEach(() => window.history.replaceState(null, ''));

describe('useScreenHistory', () => {
  it('moves back to Home from any screen', async () => {
    const { result } = mount();
    act(() => result.current.go('setup'));
    act(() => result.current.go('play'));
    pressBack();
    await waitFor(() => expect(result.current.screen).toBe('home'));
  });

  it('returns from a screen opened over another', async () => {
    const { result } = mount('play');
    act(() => result.current.open('settings'));
    act(() => result.current.back());
    await waitFor(() => expect(result.current.screen).toBe('play'));
  });

  it('gives the first screen the entry a reload landed on', () => {
    window.history.replaceState({ dink: { screen: 'settings', depth: 2 } }, '');
    const initial = vi.fn(() => 'settings' as Name);
    const { result } = renderHook(() => useScreenHistory<Name>('home', initial));
    expect(initial).toHaveBeenCalledWith({ screen: 'settings', depth: 2 });
    expect(result.current.screen).toBe('settings');
  });

  it('unwinds to the root when a reload ends up Home', async () => {
    window.history.replaceState({ dink: { screen: 'home', depth: 0 } }, '');
    window.history.pushState({ dink: { screen: 'play', depth: 1 } }, '');
    const { result } = mount('home');
    await waitFor(() => expect(window.history.state.dink).toEqual({ screen: 'home', depth: 0 }));
    expect(result.current.screen).toBe('home');
  });

  it('lets a guard hold the screen, but not the app’s own way out', async () => {
    const guard = vi.fn(() => true);
    const { result } = renderHook(() => {
      useBackGuard(guard);

      return useScreenHistory<Name>('home', () => 'play');
    });
    pressBack();
    await waitFor(() => expect(guard).toHaveBeenCalledTimes(1));
    expect(result.current.screen).toBe('play');
    expect(window.history.state.dink).toEqual({ screen: 'play', depth: 1 });
    act(() => result.current.go('home'));
    await waitFor(() => expect(window.history.state.dink.depth).toBe(0));
    expect(guard).toHaveBeenCalledTimes(1);
    expect(result.current.screen).toBe('home');
  });
});
