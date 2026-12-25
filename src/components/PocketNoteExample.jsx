import {useId, useState} from 'react';
import {translate} from '../data/language';
import {attempts, firstVersion, fixedVersion, keepsThePromise, longestNote} from '../data/pocketNote';

const exampleNote = 'Surprise party on Friday. Don’t tell Sam.';

function Message({title, message, words, t}) {
  const kept = keepsThePromise(message, words);
  return (
    <section className={`pocket-message pocket-message--${kept ? 'kept' : 'broken'}`}>
      <h3>{t(title)}</h3>
      <dl>
        <div>
          <dt>{t('Place')}</dt>
          <dd>{t(message.place)}</dd>
        </div>
        <div>
          <dt>{t('What you do')}</dt>
          <dd>{t(message.attempt)}</dd>
        </div>
        {message.things.map((thing) => (
          <div key={thing.name}>
            <dt>{t(thing.name)}</dt>
            <dd>
              {thing.looks && t(thing.looks)}
              {thing.written && <mark>{thing.written}</mark>}
              {!thing.looks && !thing.written && t('nothing about it')}
            </dd>
          </div>
        ))}
      </dl>
      <p className="pocket-message__verdict" role="status">
        {t(
          kept
            ? 'Promise kept. The words on the note aren’t in here.'
            : 'Promise broken. The words on the note are in here.',
        )}
      </p>
    </section>
  );
}

export default function PocketNoteExample({locale = 'en'}) {
  const t = (text) => translate(text, locale);
  const [words, setWords] = useState(() => t(exampleNote));
  const [attemptId, setAttemptId] = useState(attempts[0].id);
  const attempt = attempts.find(({id}) => id === attemptId);
  const group = useId();

  return (
    <div className="pocket-example">
      <div className="pocket-example__inputs">
        <label>
          {t('Write something on the note')}
          <input value={words} maxLength={longestNote} onChange={(event) => setWords(event.target.value)} />
        </label>
        <fieldset>
          <legend>{t('Then do something')}</legend>
          {attempts.map(({id, words: action}) => (
            <label key={id}>
              <input
                type="radio"
                name={group}
                value={id}
                checked={id === attemptId}
                onChange={() => setAttemptId(id)}
              />
              <span>{t(action)}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <p className="pocket-example__label">{t('What the other company would get:')}</p>
      <div className="pocket-example__messages">
        <Message title="The first version" message={firstVersion(words, attempt)} words={words} t={t} />
        <Message title="After the fix" message={fixedVersion(words, attempt)} words={words} t={t} />
      </div>
      <noscript>
        <p>{t('Changing the note needs JavaScript. The example above still shows the difference.')}</p>
      </noscript>
    </div>
  );
}
