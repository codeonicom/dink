/* wording.ts — sentences about players that stay grammatical for "You", one
 * name, or a pair: "You win", "Riley wins", "Riley & Mara win". */

/** A player's name, or the two names of a pair. */
export type Subject = string | readonly string[];

/** The regular verbs the app uses, in their base form. */
export type Verb = 'serve' | 'win' | 'take';

/** "Sam", or "Sam & Theo" for a pair. */
export function subjectName(who: Subject): string {
  return typeof who === 'string' ? who : who.join(' & ');
}

/** The verb form that agrees with the subject: "serve" or "serves". */
export function verbFor(who: Subject, verb: Verb): string {
  const plural =
    typeof who === 'string' || who.length === 1
      ? subjectName(who).trim().toLowerCase() === 'you'
      : true;

  return plural ? verb : `${verb}s`;
}

/** Subject and verb together: "You serve", "Sam serves". */
export function sentence(who: Subject, verb: Verb): string {
  return `${subjectName(who)} ${verbFor(who, verb)}`;
}
