import { describe, expect, it } from 'vitest';

import { sentence, subjectName, verbFor } from './wording';

describe('wording', () => {
  it.each([
    ['You', 'serve', 'You serve'],
    ['You', 'win', 'You win'],
    ['Sam', 'serve', 'Sam serves'],
    ['Riley', 'win', 'Riley wins'],
    [['Sam', 'Theo'], 'serve', 'Sam & Theo serve'],
    [['Riley', 'Mara'], 'win', 'Riley & Mara win'],
    [['You', 'Sam'], 'take', 'You & Sam take'],
    [['Riley'], 'take', 'Riley takes'],
  ] as const)('%s + %s', (who, verb, expected) => {
    expect(sentence(who, verb)).toBe(expected);
  });

  it('gives the name and the verb separately for split layouts', () => {
    expect(subjectName(['Sam', 'Theo'])).toBe('Sam & Theo');
    expect(verbFor(['Sam', 'Theo'], 'win')).toBe('win');
    expect(verbFor('you', 'win')).toBe('win');
    expect(verbFor('Mara', 'take')).toBe('takes');
  });
});
