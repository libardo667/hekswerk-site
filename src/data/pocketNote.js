// A small copy of a real mistake, made for /pocket-note. The original code is private.
//
// The promise: the outside AI model is only sent what anybody in the street could see.
// `firstVersion` breaks it the way the original did. `fixedVersion` keeps it the way the fix does.
// Nothing here sends anything anywhere. Both functions only return what would have been sent.

export const longestNote = 90;

export const street = {place: 'A tram stop in the rain', things: [{name: 'A bench', looks: 'wet'}]};

export const attempts = [
  {id: 'wave', words: 'I wave at the tram'},
  {id: 'unfold', words: 'I unfold the note'},
];

const pocket = (words) => ({name: 'A folded note', calledBy: 'note', words, inPocket: true});

const whatIsAround = (words) => [...street.things, pocket(words)];

const speaksOf = (attempt, thing) => attempt.words.toLowerCase().includes(thing.calledBy);

// Everything around goes along, and a note is described by the words on it.
export function firstVersion(words, attempt) {
  return {
    place: street.place,
    attempt: attempt.words,
    things: whatIsAround(words).map((thing) =>
      thing.inPocket
        ? {name: thing.name, written: thing.words.slice(0, longestNote)}
        : {name: thing.name, looks: thing.looks},
    ),
  };
}

// What is in a pocket stays there unless it is mentioned. Even then only its name goes along.
export function fixedVersion(words, attempt) {
  return {
    place: street.place,
    attempt: attempt.words,
    things: whatIsAround(words)
      .filter((thing) => !thing.inPocket || speaksOf(attempt, thing))
      .map((thing) => (thing.inPocket ? {name: thing.name} : {name: thing.name, looks: thing.looks})),
  };
}

// Looks at the whole message, not at the one field where the words are expected.
export function keepsThePromise(message, words) {
  const secret = words.trim().slice(0, longestNote);
  if (!secret) return true;
  const values = (value) => (value && typeof value === 'object' ? Object.values(value).flatMap(values) : [value]);
  return !values(message).some((value) => String(value).includes(secret));
}
