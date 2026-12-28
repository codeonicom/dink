/* Rules.tsx — "How to play" for Dink.
 *
 * Theme-aware: reads the shared T tokens + accent (which DinkApp re-points per
 * Court Style), so the standalone screen matches the app shell and the in-game
 * sheet matches the active court style.
 *
 * Exports: RulesScreen (full screen, from Home) and RulesSheet (in-game overlay). */

import type { ReactNode } from 'react';
import { useId, useState } from 'react';

import { useModal } from '../../Hooks/useModal';
import type { Mode } from '../../Types/Game';
import { DOUBLES, type Rule, SINGLES, UNIVERSAL } from './rulesContent';
import { ServeDiagram } from './ServeDiagram';
import { accent, accentInk, T } from './theme';
import { Card, Screen, Segmented, TopBar } from './UiKit';

/** Rules with their own jump chip, by title. */
const CHIP_RULES: Record<string, string> = {
  'The basics': 'Basics',
  'The kitchen': 'Kitchen',
  Faults: 'Faults',
};

/** Heading levels: the screen's title is h1, the sheet's is h2. */
type Level = 'h2' | 'h3' | 'h4';

function RuleItem({ n, rule, as, id }: { n: number; rule: Rule; as: Level; id?: string }) {
  const Title = as;

  return (
    <div style={{ display: 'flex', gap: 13, alignItems: 'flex-start' }}>
      <div
        aria-hidden="true"
        style={{
          width: 28,
          height: 28,
          borderRadius: 9,
          flexShrink: 0,
          background: accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
          fontFamily: T.display,
          fontWeight: 800,
          fontSize: 14,
          color: accentInk,
        }}
      >
        {n}
      </div>
      <div>
        <Title
          id={id}
          tabIndex={id ? -1 : undefined}
          style={{
            fontFamily: T.display,
            fontWeight: 800,
            fontSize: 15.5,
            color: T.ink,
            margin: '0 0 3px',
          }}
        >
          {rule.title}
        </Title>
        <div
          style={{
            fontFamily: T.body,
            fontSize: 13.5,
            color: T.muted,
            lineHeight: 1.5,
            fontWeight: 500,
            textWrap: 'pretty',
          }}
        >
          {rule.body}
        </div>
      </div>
    </div>
  );
}

function RulesLabel({ children, as, id }: { children: ReactNode; as: Level; id: string }) {
  const Title = as;

  return (
    <Title
      id={id}
      tabIndex={-1}
      style={{
        fontFamily: T.display,
        fontWeight: 800,
        fontSize: 12,
        letterSpacing: '.12em',
        textTransform: 'uppercase',
        color: T.muted,
        margin: '0 0 12px',
      }}
    >
      {children}
    </Title>
  );
}

interface SectionProps {
  id: string;
  as: Level;
  item: Level;
}

function FormatRules({ id, as, item, initial }: SectionProps & { initial: Mode }) {
  const [fmt, setFmt] = useState<Mode>(initial);
  const list = fmt === 'singles' ? SINGLES : DOUBLES;

  return (
    <section>
      <RulesLabel as={as} id={`${id}-format`}>
        Scoring and serving
      </RulesLabel>
      <Segmented
        labelledBy={`${id}-format`}
        value={fmt}
        onChange={setFmt}
        options={[
          { value: 'singles', label: 'Singles' },
          { value: 'doubles', label: 'Doubles' },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 18 }}>
        {list.map((r, i) => (
          <RuleItem key={fmt + i} n={i + 1} rule={r} as={item} />
        ))}
      </div>
    </section>
  );
}

function DiagramCard({ id }: { id: string }) {
  return (
    <div id={`${id}-serve`} tabIndex={-1}>
      <Card style={{ padding: 16 }}>
        <ServeDiagram />
      </Card>
    </div>
  );
}

function SharedRules({ id, as, item }: SectionProps) {
  return (
    <section>
      <RulesLabel as={as} id={`${id}-shared`}>
        The rules, either way
      </RulesLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {UNIVERSAL.map((r, i) => (
          <RuleItem
            key={r.title}
            n={i + 1}
            rule={r}
            as={item}
            id={CHIP_RULES[r.title] && `${id}-${CHIP_RULES[r.title]}`}
          />
        ))}
      </div>
    </section>
  );
}

/** Scroll the list the element is in, and nothing outside it. */
function scrollToInList(el: HTMLElement) {
  let box = el.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
  if (box) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top;
  el.focus({ preventScroll: true });
}

function JumpChips({ id, chips }: { id: string; chips: [string, string][] }) {
  const jump = (to: string) => {
    const el = document.getElementById(`${id}-${to}`);
    if (el) scrollToInList(el);
  };

  return (
    <nav aria-label="Jump to" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {chips.map(([to, label]) => (
        <button
          key={to}
          onClick={() => jump(to)}
          style={{
            minHeight: 44,
            padding: '0 14px',
            borderRadius: 999,
            border: `1px solid ${T.line}`,
            background: T.soft,
            color: T.ink,
            cursor: 'pointer',
            fontFamily: T.display,
            fontWeight: 800,
            fontSize: 14,
          }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

interface RulesBodyProps {
  initialMode?: Mode;
  /** Opened during a match: scoring and serving come first. */
  inPlay?: boolean;
}

/** The scrollable body, shared by the full screen and the in-game sheet. */
export function RulesBody({ initialMode = 'singles', inPlay = false }: RulesBodyProps) {
  const id = useId();
  const as: Level = inPlay ? 'h3' : 'h2';
  const item: Level = inPlay ? 'h4' : 'h3';
  const format = <FormatRules key="f" id={id} as={as} item={item} initial={initialMode} />;
  const diagram = <DiagramCard key="d" id={id} />;
  const shared = <SharedRules key="s" id={id} as={as} item={item} />;
  const formatChip: [string, string] = ['format', 'Scoring and serving'];
  const serveChip: [string, string] = ['serve', 'Serve direction'];
  const ruleChips = Object.values(CHIP_RULES).map((label): [string, string] => [label, label]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <JumpChips
        id={id}
        chips={
          inPlay ? [formatChip, serveChip, ...ruleChips] : [serveChip, ...ruleChips, formatChip]
        }
      />
      {inPlay ? [format, diagram, shared] : [diagram, shared, format]}
      <div
        style={{
          fontFamily: T.body,
          fontSize: 12,
          color: T.muted,
          textAlign: 'center',
          fontWeight: 500,
          paddingTop: 2,
        }}
      >
        Tip: in Dink, just tap the half of the court that won the rally.
      </div>
    </div>
  );
}

/** Standalone screen (Home → How to play). */
export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <Screen>
      <TopBar title="How to play" onBack={onBack} />
      <RulesBody />
    </Screen>
  );
}

/** In-game sheet (scoreboard ? button). Inherits the active theme via T. */
export function RulesSheet({ mode, onClose }: { mode?: Mode; onClose: () => void }) {
  const { titleId, dialogProps } = useModal(onClose);

  return (
    <div
      className="dink-modal"
      onClick={onClose}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        background: 'rgba(8,10,12,.5)',
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
      }}
    >
      <div
        {...dialogProps}
        className="dink-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          background: T.card,
          backdropFilter: 'var(--app-card-blur, none)',
          WebkitBackdropFilter: 'var(--app-card-blur, none)',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          borderTop: `1px solid ${T.line}`,
          maxHeight: '88%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -16px 50px rgba(0,0,0,.4)',
          animation: 'screenIn .3s cubic-bezier(.25,1,.4,1) both',
        }}
      >
        <SheetHead titleId={titleId} onClose={onClose} />
        <div
          style={{
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            padding: '6px 20px 26px',
          }}
        >
          <RulesBody initialMode={mode} inPlay />
        </div>
      </div>
    </div>
  );
}

function SheetHead({ titleId, onClose }: { titleId: string; onClose: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 14px 8px 20px',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 38,
          height: 4,
          borderRadius: 999,
          background: T.line,
          position: 'absolute',
          left: '50%',
          top: 8,
          transform: 'translateX(-50%)',
        }}
      />
      <h2
        id={titleId}
        style={{
          margin: 0,
          fontFamily: T.display,
          fontWeight: 900,
          fontSize: 19,
          color: T.ink,
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}
      >
        How to play
      </h2>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          border: 0,
          cursor: 'pointer',
          background: T.soft,
          color: T.ink,
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ×
      </button>
    </div>
  );
}
