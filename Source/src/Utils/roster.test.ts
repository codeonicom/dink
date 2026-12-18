import { describe, expect, it } from 'vitest';

import type { DoublesNames, Pair, RosterEntry } from '../Types/Game';
import { flattenNames, foldRoster, rosterSuggestions } from './roster';

describe('flattenNames', () => {
    it('returns singles names as they are', () => {
        expect(flattenNames(['You', 'Riley'] as Pair)).toEqual(['You', 'Riley']);
    });

    it('flattens doubles teams in order', () => {
        const names: DoublesNames = [
            ['You', 'Sam'],
            ['Theo', 'Mara'],
        ];
        expect(flattenNames(names)).toEqual(['You', 'Sam', 'Theo', 'Mara']);
    });
});

describe('foldRoster', () => {
    it('adds new names with one play and the given time', () => {
        expect(foldRoster([], ['Ana', 'Ben'], 100)).toEqual([
            { name: 'Ana', n: 1, at: 100 },
            { name: 'Ben', n: 1, at: 100 },
        ]);
    });

    it('skips placeholder and blank names whatever their case', () => {
        const out = foldRoster(
            [],
            [
                ['Opponent', ' Player 1 '],
                ['PARTNER', '   '],
            ],
            1
        );
        expect(out).toEqual([]);
    });

    it('trims names and matches existing ones ignoring case, bumping count, time and spelling', () => {
        const roster: RosterEntry[] = [{ name: 'ana', n: 2, at: 50 }];
        expect(foldRoster(roster, [' ANA ', 'Ben'], 200)).toEqual([
            { name: 'ANA', n: 3, at: 200 },
            { name: 'Ben', n: 1, at: 200 },
        ]);
    });

    it('does not change the list it was given', () => {
        const roster: RosterEntry[] = [{ name: 'Ana', n: 1, at: 50 }];
        foldRoster(roster, ['Ana', 'Ben'], 200);
        expect(roster).toEqual([{ name: 'Ana', n: 1, at: 50 }]);
    });

    it('puts the most recent first and breaks ties by times played', () => {
        const roster: RosterEntry[] = [
            { name: 'Old', n: 9, at: 1 },
            { name: 'Mid', n: 1, at: 5 },
            { name: 'Often', n: 4, at: 5 },
        ];
        expect(foldRoster(roster, ['New', 'Zed'], 10).map((p) => p.name)).toEqual([
            'New',
            'Zed',
            'Often',
            'Mid',
            'Old',
        ]);
    });

    it('keeps at most 80 players, dropping the least recent', () => {
        const roster: RosterEntry[] = Array.from({ length: 80 }, (_, i) => ({
            name: `P${i}`,
            n: 1,
            at: i,
        }));
        const out = foldRoster(roster, ['Fresh', 'P0'], 1000);
        expect(out).toHaveLength(80);
        expect(out.map((p) => p.name)).toContain('Fresh');
        expect(out.map((p) => p.name)).toContain('P0');
        expect(out.map((p) => p.name)).not.toContain('P1');
    });
});

describe('rosterSuggestions', () => {
    const roster: RosterEntry[] = [
        { name: 'Marcus', n: 1, at: 1 },
        { name: 'Amara', n: 5, at: 9 },
        { name: 'Mara', n: 2, at: 3 },
        { name: 'Sam', n: 1, at: 2 },
    ];

    it('lists everyone, most recent first, when nothing is typed', () => {
        expect(rosterSuggestions(roster, '')).toEqual(['Amara', 'Mara', 'Sam', 'Marcus']);
    });

    it('ranks prefix matches above substring matches', () => {
        expect(rosterSuggestions(roster, 'mar')).toEqual(['Mara', 'Marcus', 'Amara']);
    });

    it('leaves out the exact text already typed and names chosen elsewhere', () => {
        expect(rosterSuggestions(roster, 'mara', ['AMARA'])).toEqual([]);
        expect(rosterSuggestions(roster, 'mar', ['  mara '])).toEqual(['Marcus', 'Amara']);
    });

    it('respects the limit', () => {
        expect(rosterSuggestions(roster, '', [], 2)).toEqual(['Amara', 'Mara']);
    });
});
