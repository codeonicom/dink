/* graphemes.ts — cut names by what the reader sees as one character, so an emoji
 * is never split in half. */

/** The user-perceived characters of a string; by code point where the browser
 * has no `Intl.Segmenter`, which still keeps simple emoji whole. */
export function graphemes(text: string): string[] {
  if (typeof Intl.Segmenter !== 'function') return Array.from(text);

  return Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);
}

/** At most `max` characters of the text. */
export function clipText(text: string, max: number): string {
  return graphemes(text).slice(0, max).join('');
}

/** The avatar letter for a name. */
export function initialOf(name: string): string {
  return (graphemes(name.trim())[0] ?? '·').toUpperCase();
}
