/* Scoreboard.test.tsx — markup safety net for the scoreboard.
 *
 * Renders the board in representative match states and skins and compares the
 * serialized markup with a stored snapshot, so a refactor of the component
 * cannot change what is drawn. Nothing here is random. Fake timers hold the
 * banner and tap-effect timeouts, so a render never changes mid-assertion. */

import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useMatchStore, useMatchView } from '../../Stores/useMatchStore';
import type { DoublesNames, MatchConfig, Pair, SkinId, TeamIdx } from '../../Types/Game';
import { Scoreboard } from './Scoreboard';
import { SKINS } from './skins';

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

const repeat = (w: TeamIdx, n: number): TeamIdx[] => Array.from({ length: n }, () => w);

function Board({ skin }: { skin: SkinId }) {
    const m = useMatchView();

    return m ? (
        <Scoreboard
            m={m}
            skin={SKINS[skin]}
            onExit={vi.fn()}
            onNewMatch={vi.fn()}
            onFinish={vi.fn()}
        />
    ) : null;
}

function markup(config: MatchConfig, skin: SkinId, winners: TeamIdx[] = []): string {
    useMatchStore.getState().start(config);
    winners.forEach((w) => useMatchStore.getState().award(w));
    const { container, unmount } = render(<Board skin={skin} />);
    const html = container.innerHTML;
    unmount();

    return html;
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    useMatchStore.setState({ state: null, past: [], createdAt: 0, finishedAt: null });
});

describe('Scoreboard markup', () => {
    it('singles, start of match (court)', () => {
        expect(markup(singles, 'court')).toMatchSnapshot();
    });

    it('singles, mid-game after a side-out (broadcast)', () => {
        expect(markup(singles, 'broadcast', [0, 0, 1, 1, 1])).toMatchSnapshot();
    });

    it('singles, match point (paper)', () => {
        expect(markup(singles, 'paper', repeat(0, 10))).toMatchSnapshot();
    });

    it('doubles, start of match (glass)', () => {
        expect(markup(doubles, 'glass')).toMatchSnapshot();
    });

    it('doubles, mid-game after a side-out and a second serve (split)', () => {
        expect(markup(doubles, 'split', [0, 0, 1, 1, 0])).toMatchSnapshot();
    });

    it('doubles, match point (court)', () => {
        expect(markup(doubles, 'court', repeat(0, 10))).toMatchSnapshot();
    });

    it('doubles, game won (paper)', () => {
        expect(markup(doubles, 'paper', repeat(1, 11))).toMatchSnapshot();
    });
});
