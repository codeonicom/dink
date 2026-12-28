/* radioKeys.ts — the attributes and arrow-key behaviour of one option in a
 * radio group built from buttons. */

import type { KeyboardEvent } from 'react';

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Props for the button of `option`. Only the selected one is in the tab order;
 * the arrow keys move the selection and the focus together, wrapping round. */
export function radioProps<V>(
  options: readonly V[],
  value: V,
  option: V,
  onChange: (next: V) => void
) {
  const checked = option === value;
  // With nothing selected the first option takes the tab stop.
  const tabStop = checked || (!options.includes(value) && option === options[0]);

  return {
    role: 'radio' as const,
    'aria-checked': checked,
    tabIndex: tabStop ? 0 : -1,
    onClick: () => onChange(option),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const step = STEPS[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (options.indexOf(option) + step + options.length) % options.length;
      onChange(options[next]);
      const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
      radios?.[next]?.focus();
    },
  };
}
