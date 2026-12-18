import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useMatchStore, useMatchView } from '../Stores/useMatchStore';
import type { DoublesNames, MatchConfig, Pair, TeamIdx } from '../Types/Game';
import {
    announceFromEvent,
    calloutLong,
    calloutString,
    doublesServeCell,
    singlesCallout,
    singlesCalloutLong,
    singlesP0OnRight,
    singlesPOnRight,
    singlesServeCell,
    teamRow,
} from './courtView';

const singles: MatchConfig = {
    mode: 'singles',
    names: ['You', 'Riley'] as Pair,
    target: 11,
    winByTwo: true,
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

/** Start a match, play the given rally winners, and return the live court view. */
function play(config: MatchConfig, winners: TeamIdx[] = []) {
    useMatchStore.getState().start(config);
    winners.forEach((w) => useMatchStore.getState().award(w));
    const { result } = renderHook(() => useMatchView());

    return result.current!;
}

beforeEach(() => {
    useMatchStore.setState({ state: null, past: [], createdAt: 0, finishedAt: null });
});

describe('singles court placement', () => {
    it('puts the server on the right at an even score and the receiver diagonally opposite', () => {
        const m = play(singles);
        expect(singlesCallout(m)).toBe('0–0');
        expect(singlesCalloutLong(m)).toBe('0–0 · You serving · right court');
        expect(singlesP0OnRight(m)).toBe(true);
        expect(singlesPOnRight(m, 0)).toBe(true);
        expect(singlesPOnRight(m, 1)).toBe(false);
        expect(singlesServeCell(m)).toEqual({ team: 0, cellRight: true });
    });

    it('moves the server to the left court at an odd score', () => {
        const m = play(singles, [0]);
        expect(singlesCallout(m)).toBe('1–0');
        expect(m.servingSide).toBe('left');
        expect(singlesPOnRight(m, 0)).toBe(false);
        expect(singlesPOnRight(m, 1)).toBe(true);
    });

    it('hands the serve to the other player on a side-out, from the court their own score gives', () => {
        // You score twice (2-0), then Riley wins the rally: side-out, Riley serves at 0.
        const m = play(singles, [0, 0, 1]);
        expect(m.server).toBe(1);
        expect(singlesCallout(m)).toBe('0–2');
        expect(singlesCalloutLong(m)).toBe('0–2 · Riley serving · right court');
        // Riley is team 1, so their right court is the screen left; You mirrors to the screen right.
        expect(singlesServeCell(m)).toEqual({ team: 1, cellRight: false });
        expect(singlesPOnRight(m, 0)).toBe(true);
    });

    it('keeps the receiver in the diagonal court after the new server scores', () => {
        const m = play(singles, [0, 1, 1]);
        expect(singlesCallout(m)).toBe('1–1');
        expect(m.servingSide).toBe('left');
        expect(singlesServeCell(m)).toEqual({ team: 1, cellRight: true });
        expect(singlesPOnRight(m, 0)).toBe(false);
    });
});

describe('doubles court placement', () => {
    it('starts with the first team at 0-0-2 and the first player on the right', () => {
        const m = play(doubles);
        expect(calloutString(m)).toBe('0–0–2');
        expect(calloutLong(m)).toBe('0–0–2 · You serving · right court');
        const [left, right] = teamRow(m, 0);
        expect(left).toEqual({ name: 'Sam', idx: 1, court: 'left', isServer: false });
        expect(right).toEqual({ name: 'You', idx: 0, court: 'right', isServer: true });
    });

    it('swaps the serving team partners after each point and moves the server to the left', () => {
        const m = play(doubles, [0]);
        expect(calloutString(m)).toBe('1–0–2');
        expect(m.servingSide).toBe('left');
        const [left, right] = teamRow(m, 0);
        expect(left).toMatchObject({ name: 'You', court: 'left', isServer: true });
        expect(right).toMatchObject({ name: 'Sam', court: 'right', isServer: false });
        expect(doublesServeCell(m)).toEqual({
            team: 0,
            cellRight: false,
            slot: left,
            align: 'left',
        });
    });

    it('does not move the receiving team when the other team scores', () => {
        const m = play(doubles, [0]);
        const [a, b] = teamRow(m, 1);
        // The top team is mirrored: its right-court player shows on the screen left.
        expect(a).toMatchObject({ name: 'Theo', court: 'right' });
        expect(b).toMatchObject({ name: 'Mara', court: 'left' });
        expect(teamRow(m, 1, false).map((s) => s.name)).toEqual(['Mara', 'Theo']);
    });

    it('gives the serve to the other team after the 0-0-2 first service is lost', () => {
        const m = play(doubles, [0, 1]);
        expect(m.serverD).toEqual({ team: 1, number: 1 });
        expect(calloutString(m)).toBe('0–1–1');
        expect(calloutLong(m)).toBe('0–1–1 · Theo serving · right court');
        const cell = doublesServeCell(m);
        expect(cell.team).toBe(1);
        expect(cell.slot).toMatchObject({ name: 'Theo', isServer: true });
    });

    it('passes to the partner as server 2, then side-outs after server 2 loses', () => {
        // Side-out to team 1 (Theo serves as server 1), Theo loses: Mara serves as server 2.
        let m = play(doubles, [1, 0]);
        expect(m.serverD).toEqual({ team: 1, number: 2 });
        expect(calloutString(m)).toBe('0–0–2');
        expect(m.servingPlayerName).toBe('Mara');
        expect(m.servingSide).toBe('left');
        expect(doublesServeCell(m).cellRight).toBe(true);
        // Mara loses too: back to team 0, whose first server stands in the court matching their score.
        m = play(doubles, [1, 0, 0]);
        expect(m.serverD).toEqual({ team: 0, number: 1 });
        expect(m.servingPlayerName).toBe('You');
        expect(calloutString(m)).toBe('0–0–1');
    });

    it('side-outs back to the first team with the partners swapped twice, so the right-court player serves', () => {
        // Team 0 scores twice, loses the first service; team 1 scores once, then loses twice.
        const m = play(doubles, [0, 0, 1, 1, 0, 0]);
        expect(m.serverD).toEqual({ team: 0, number: 1 });
        expect(m.score).toEqual([2, 1]);
        // Team 0 swapped twice (back to [0,1]) and the score is even, so the right-court player serves.
        expect(m.servingPlayerName).toBe('You');
        expect(m.servingSide).toBe('right');
    });
});

describe('announceFromEvent', () => {
    it('is null when there is no event, a plain point, or the game is over', () => {
        expect(announceFromEvent(null)).toBeNull();
        expect(
            announceFromEvent({ kind: 'point', name: 'You', team: 0, over: false, seq: 1 })
        ).toBeNull();
        expect(
            announceFromEvent({ kind: 'sideout', name: 'You', team: 0, over: true, seq: 1 })
        ).toBeNull();
    });

    it('describes a second serve', () => {
        expect(
            announceFromEvent({ kind: 'second', name: 'Mara', team: 1, over: false, seq: 2 })
        ).toEqual({
            title: 'Service change',
            body: 'Second serve · Mara',
            team: 1,
        });
    });

    it('describes a side-out', () => {
        expect(
            announceFromEvent({ kind: 'sideout', name: 'Theo', team: 1, over: false, seq: 3 })
        ).toEqual({
            title: 'Side out',
            body: 'Theo serves',
            team: 1,
        });
    });
});
