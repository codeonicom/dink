/* Icons.tsx — Dink's icons: simple, geometric, one stroke style. */

import type { ReactElement } from 'react';

/* ─── Icons (simple, geometric) ───────────────────────────────────────── */
interface IconProps {
  s?: number;
  c?: string;
}
export const Icon = {
  plus: ({ s = 20, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  ),
  chev: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path
        d="M9 6l6 6-6 6"
        stroke={c}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  clock: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.5" stroke={c} strokeWidth="1.8" />
      <path
        d="M12 7.5V12l3 2"
        stroke={c}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  list: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M5 7h14M5 12h14M5 17h9" stroke={c} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  ),
  home: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 11l8-6 8 6M6 10v8h12v-8"
        stroke={c}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  bolt: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M13 3L5 13h6l-1 8 8-10h-6l1-8z" fill={c} />
    </svg>
  ),
  help: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.8" />
      <path
        d="M9.3 9.3a2.7 2.7 0 1 1 3.4 2.6c-.7.2-1.1.7-1.1 1.4v.5"
        stroke={c}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11.6" cy="16.8" r="1.05" fill={c} />
    </svg>
  ),
  book: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 6.5C10.5 5.3 8.4 5 4.8 5v12c3.6 0 5.7.3 7.2 1.5M12 6.5C13.5 5.3 15.6 5 19.2 5v12c-3.6 0-5.7.3-7.2 1.5M12 6.5v12"
        stroke={c}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  check: ({ s = 18, c = 'currentColor' }: IconProps = {}): ReactElement => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke={c}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};
