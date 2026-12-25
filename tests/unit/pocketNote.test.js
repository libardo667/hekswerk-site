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
    for (const attempt of attempts) expect(keepsThePromise(firstVersion(words, attempt), words)).toBe(false);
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

  it('finds the words wherever in the message they end up', () => {
    const clean = fixedVersion('secret', wave);
    expect(keepsThePromise(clean, 'secret')).toBe(true);
    expect(keepsThePromise({...clean, place: 'Near a secret door'}, 'secret')).toBe(false);
    expect(keepsThePromise({...clean, things: [{name: 'A bench', looks: 'secret'}]}, 'secret')).toBe(false);
  });

  it('sends no more than the original did', () => {
    const sent = firstVersion('y'.repeat(longestNote + 50), wave).things.at(-1).written;
    expect(sent).toHaveLength(longestNote);
  });
});
