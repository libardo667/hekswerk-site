// A small copy of a real mistake, made for /pocket-note. The original code is private.
//
// The promise: the outside AI model is only sent what anybody in the street could see.
// `firstVersion` breaks it the way the original did. `fixedVersion` does what the first fix did for a note
// somebody has been carrying around, with its words in the usual place. That fix also sent the state a thing was in,
// and for some notes the words were in there. The page tells about that, and lists what the second fix doesn't cover.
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

// Would the other company get the same message if the note were blank? Then nothing on it got out.
// Looking for the typed words in the message would not do: "tram" is in there without any note.
export function keepsThePromise(version, words, attempt) {
  return JSON.stringify(version(words, attempt)) === JSON.stringify(version('', attempt));
}
