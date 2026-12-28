/* rulesContent.tsx — the text of "How to play". */

import type { ReactNode } from 'react';

export interface Rule {
  title: string;
  body: ReactNode;
}

export const UNIVERSAL: Rule[] = [
  {
    title: 'The basics',
    body: (
      <>
        Games go to <b>11</b> (sometimes <b>15</b> or <b>21</b>) and you must <b>win by 2</b> —
        there&apos;s no cap, so 10–10 plays on until a side leads by two. Only the side that&apos;s
        serving can score: win a rally on the return and you take the serve, not a point.
      </>
    ),
  },
  {
    title: 'The court',
    body: (
      <>
        The court is <b>44 × 20 ft</b>. The 7-foot strip on each side of the net is the{' '}
        <b>kitchen</b> (the non-volley zone); behind it a centre line splits each side into two{' '}
        <b>service boxes</b>.
      </>
    ),
  },
  {
    title: 'Serving',
    body: (
      <>
        Serve <b>underhand</b>, striking the ball below your waist. The serve travels diagonally and
        must land past the kitchen in the service box across from you.
      </>
    ),
  },
  {
    title: 'Net serves & the line',
    body: (
      <>
        A serve that <b>clips the net</b> and still lands in the correct service box is <b>good</b>{' '}
        — play on, there&apos;s no replay. But the serve must clear the kitchen: landing in the
        non-volley zone <b>or on the kitchen line</b> is a fault. That kitchen line is the only
        service-box line that doesn&apos;t count — landing on any other line (sideline, baseline or
        centre) is in.
      </>
    ),
  },
  {
    title: 'The two-bounce rule',
    body: (
      <>
        Right after the serve the ball must bounce <b>once on each side</b> before it can be hit in
        the air: serve bounces, return bounces, then volleys are allowed.
      </>
    ),
  },
  {
    title: 'The kitchen',
    body: (
      <>
        The 7-foot zone at the net is the <b>non-volley zone</b>. You can&apos;t volley while
        standing in it or on its line — and it&apos;s still a fault if your <b>momentum</b> from a
        volley carries you (or anything you&apos;re wearing or holding) into the kitchen or onto the
        line, even after the ball is gone. Step in only to play a ball that has already bounced.
      </>
    ),
  },
  {
    title: 'Faults',
    body: (
      <>
        A rally ends on a fault: the ball is hit <b>out</b> or <b>into the net</b> (a ball that
        nicks the net but still lands in is good — play on), it&apos;s{' '}
        <b>volleyed from the kitchen</b>, or it breaks the two-bounce rule.
      </>
    ),
  },
];

export const SINGLES: Rule[] = [
  {
    title: 'One server',
    body: (
      <>
        There&apos;s a single server per side. Keep serving — and scoring — as long as you keep
        winning rallies.
      </>
    ),
  },
  {
    title: 'Side-out',
    body: (
      <>
        Lose a rally and the serve passes to your opponent. They don&apos;t get a point — only the
        server can score.
      </>
    ),
  },
  {
    title: 'Reading the score',
    body: (
      <>
        It&apos;s called as two numbers — <b>your score, then theirs</b>. Your score also sets your
        serve side: right when even, left when odd.
      </>
    ),
  },
];

export const DOUBLES: Rule[] = [
  {
    title: 'Both partners serve',
    body: (
      <>
        Each player on a team serves before the serve passes over — except the very first service of
        the game, when the starting team gets just <b>one</b> server.
      </>
    ),
  },
  {
    title: 'Three-number score',
    body: (
      <>
        The score is called as <b>your score – their score – server number</b> (1 or 2). Every game
        begins at <b>0–0–2</b>.
      </>
    ),
  },
  {
    title: 'Win, swap & repeat',
    body: (
      <>
        Win a rally on serve and the two partners <b>swap sides</b>; the same player serves again.
        Lose it and your partner serves next (server 2) — <b>from the other side</b>, since you
        don&apos;t swap on a service change. Lose again — side-out.
      </>
    ),
  },
  {
    title: 'Who serves first',
    body: (
      <>
        When your team wins back the serve,{' '}
        <b>server 1 is whoever is standing in the right service court</b>. Partners only swap sides
        when they score, so the score tells you who that is. Server 2 is then the partner, serving
        from the other side.
      </>
    ),
  },
];
