import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DoublesNames, MatchConfig, Pair } from '../Types/Game';
import { useMatchStore } from './useMatchStore';

const singles: MatchConfig = {
    mode: 'singles',
    names: ['You', 'Riley'] as Pair,
    target: 11,
    winByTwo: false,
};

const doubles: MatchConfig = {
    mode: 'doubles',
    names: [
        ['You', 'Sam'],
        ['Theo', 'Mara'],
    ] as DoublesNames,
    target: 11,
    winByTwo: true,
};

const store = () => useMatchStore.getState();

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    useMatchStore.setState({ state: null, past: [], createdAt: 0, finishedAt: null });
});

afterEach(() => {
    vi.useRealTimers();
});

describe('useMatchStore', () => {
    it('ignores scoring, undo and record before a match starts', () => {
        store().award(0);
        store().undo();
        expect(store().state).toBeNull();
        expect(store().record()).toBeNull();
    });

    it('starts a fresh match at 0-0 with nothing to undo', () => {
        store().start(singles);
        expect(store().state?.score).toEqual([0, 0]);
        expect(store().past).toEqual([]);
        expect(store().createdAt).toBe(1_000_000);
        expect(store().finishedAt).toBeNull();
    });

    it('scores a point for the serving player and snapshots the previous state', () => {
        store().start(singles);
        store().award(0);
        expect(store().state?.score).toEqual([1, 0]);
        expect(store().past).toHaveLength(1);
        expect(store().past[0].score).toEqual([0, 0]);
    });

    it('undoes every point back to the exact starting state', () => {
        store().start(doubles);
        const start = store().state;
        [0, 0, 1, 1, 0, 1].forEach((w) => store().award(w as 0 | 1));
        expect(store().past).toHaveLength(6);
        for (let i = 0; i < 6; i++) store().undo();
        expect(store().state).toEqual(start);
        expect(store().past).toEqual([]);
        store().undo();
        expect(store().state).toEqual(start);
    });

    it('finishes the match, stops scoring, and builds a history record', () => {
        store().start(singles);
        for (let i = 0; i < 10; i++) store().award(0);
        expect(store().finishedAt).toBeNull();
        expect(store().record()).toBeNull();
        vi.setSystemTime(1_000_000 + 90_000);
        store().award(0);
        expect(store().finishedAt).toBe(1_090_000);

        store().award(1); // ignored once the match is over
        expect(store().state?.score).toEqual([11, 0]);

        vi.setSystemTime(1_000_000 + 600_000);
        const rec = store().record();
        expect(rec).toMatchObject({
            mode: 'singles',
            names: ['You', 'Riley'],
            score: [11, 0],
            winner: 0,
            target: 11,
            durationMs: 90_000,
            date: 1_600_000,
        });
        expect(rec?.id).toMatch(/^m1600000-\d+$/);
    });

    it('gives each record its own id', () => {
        store().start({ ...singles, target: 11 });
        for (let i = 0; i < 11; i++) store().award(0);
        expect(store().record()?.id).not.toBe(store().record()?.id);
    });

    it('copies names into the record so later renames do not change it', () => {
        store().start(doubles);
        for (let i = 0; i < 11; i++) store().award(0);
        const rec = store().record()!;
        store().setName(0, 0, 'Changed');
        expect((rec.names as DoublesNames)[0][0]).toBe('You');
    });

    it('reopens play when the winning point is undone', () => {
        store().start(singles);
        for (let i = 0; i < 11; i++) store().award(0);
        store().undo();
        expect(store().finishedAt).toBeNull();
        expect(store().state?.score).toEqual([10, 0]);
        store().award(0);
        expect(store().state?.score).toEqual([11, 0]);
    });

    it('renames a singles player without touching the other', () => {
        store().start(singles);
        store().setName(1, 'Jo');
        expect(store().state?.names).toEqual(['You', 'Jo']);
    });

    it('renames one doubles player by team and slot', () => {
        store().start(doubles);
        store().setName(1, 0, 'Jo');
        expect(store().state?.names).toEqual([
            ['You', 'Sam'],
            ['Jo', 'Mara'],
        ]);
    });

    it('ignores renames when there is no match', () => {
        store().setName(0, 'Jo');
        expect(store().state).toBeNull();
    });

    it('restarts with the same setup on reset, including renamed players', () => {
        store().start(singles);
        store().setName(0, 'Ana');
        store().award(0);
        vi.setSystemTime(2_000_000);
        store().reset();
        expect(store().state).toMatchObject({
            mode: 'singles',
            names: ['Ana', 'Riley'],
            score: [0, 0],
            target: 11,
            winByTwo: false,
        });
        expect(store().past).toEqual([]);
        expect(store().createdAt).toBe(2_000_000);
    });
});
