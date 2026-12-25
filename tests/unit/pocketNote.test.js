import {describe, expect, it} from 'vitest';
import {attempts, firstVersion, fixedVersion, keepsThePromise, longestNote} from '../../src/data/pocketNote';

const notes = [
  'Surprise party on Friday.',
  'x',
  'note',
  'A folded',
  '  spaces around  ',
  '¿Qué? 🙂',
  'long '.repeat(40),
];
const [wave, unfold] = attempts;

describe('the pocket-note example', () => {
  it.each(notes)('shows the first version breaking the promise for %j, whatever is tried', (words) => {
    for (const attempt of attempts) expect(keepsThePromise(firstVersion, words, attempt)).toBe(false);
  });

  it.each(notes)('shows the fixed version keeping it for %j, also when the scenery uses the same words', (words) => {
    for (const attempt of attempts) expect(keepsThePromise(fixedVersion, words, attempt)).toBe(true);
  });

  it('never lets the fixed version depend on what is written, whatever is tried', () => {
    for (const attempt of attempts) {
      const messages = notes.map((words) => JSON.stringify(fixedVersion(words, attempt)));
      expect(new Set(messages).size).toBe(1);
    }
  });

  it('keeps an unmentioned note out altogether and names a mentioned one', () => {
    const names = (attempt) => fixedVersion('secret', attempt).things.map(({name}) => name);
    expect(names(wave)).toEqual(['A bench']);
    expect(names(unfold)).toEqual(['A bench', 'A folded note']);
  });

  it('notices the words wherever in the message they end up', () => {
    const leaksInPlace = (words, attempt) => ({...fixedVersion(words, attempt), place: `Near ${words}`});
    const leaksItsLength = (words, attempt) => ({...fixedVersion(words, attempt), size: words.length});
    for (const leak of [leaksInPlace, leaksItsLength]) expect(keepsThePromise(leak, 'secret', wave)).toBe(false);
  });

  it('sends no more than the original did', () => {
    const sent = firstVersion('y'.repeat(longestNote + 50), wave).things.at(-1).written;
    expect(sent).toHaveLength(longestNote);
  });
});
