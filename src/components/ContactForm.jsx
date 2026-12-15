import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {defaultTopic, payloadFromForm, topicFromSearch, topicOptions} from '../data/contactForm';
import {sendMetric} from '../data/metrics';
import {contactEmail} from '../data/site';
import Link from './Link';
import {localizedPath, translate} from '../data/language';
import {translateTree, useLanguage} from './Language';

const endpoint = 'https://hekswerk-intake.levi-020.workers.dev/';

function AutomationFields() {
  const locale = useLanguage();
  return translateTree(
    <fieldset className="conditional-fields">
      <legend>About the workflow</legend>
      <p className="field-note">
        Plain language is useful. Describe the work as it happens now rather than trying to design the solution.
      </p>
      <label>
        Organization <span className="field-optional">Optional</span>
        <input name="organization" autoComplete="organization" />
      </label>
      <label>
        What process repeats?
        <textarea name="repeating_process" rows="4" required />
      </label>
      <label>
        What tools or systems are involved? <span className="field-optional">Optional</span>
        <input name="systems_involved" placeholder="For example: email, forms, spreadsheets, a CRM, or documents" />
      </label>
      <label>
        What currently takes too long, gets missed, or fails? <span className="field-optional">Optional</span>
        <textarea name="current_problem" rows="3" />
      </label>
      <div className="field-grid">
        <label>
          Approximate frequency <span className="field-optional">Optional</span>
          <select name="approximate_frequency" defaultValue="">
            <option value="">Choose one</option>
            <option value="Several times a day">Several times a day</option>
            <option value="Daily">Daily</option>
            <option value="Several times a week">Several times a week</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Less often or irregular">Less often or irregular</option>
            <option value="Not sure">Not sure</option>
          </select>
        </label>
        <label>
          Desired timing <span className="field-optional">Optional</span>
          <select name="desired_timing" defaultValue="">
            <option value="">Choose one</option>
            <option value="As soon as practical">As soon as practical</option>
            <option value="Within one month">Within one month</option>
            <option value="Within three months">Within three months</option>
            <option value="Later this year">Later this year</option>
            <option value="Exploring for now">Exploring for now</option>
          </select>
        </label>
      </div>
      <label>
        Does this workflow involve sensitive or regulated information?
        <select name="sensitive_or_regulated" defaultValue="" required>
          <option value="" disabled>
            Choose one
          </option>
          <option value="No">No</option>
          <option value="Yes">Yes</option>
          <option value="Unsure">Unsure</option>
        </select>
        <span className="field-note">
          Answer at a high level. Do not identify people or include records, credentials, or protected data here.
        </span>
      </label>
    </fieldset>,
    locale,
  );
}

function RelocationFields() {
  const locale = useLanguage();
  return translateTree(
    <fieldset className="conditional-fields">
      <legend>About the move</legend>
      <p className="field-note">
        Keep this high-level. A city or country and approximate timing are enough if they matter. Do not include an
        address, identity number, immigration file, medical detail, legal document, or financial record.
      </p>
      <label>
        What would you like help with?
        <textarea name="message" rows="5" required />
      </label>
    </fieldset>,
    locale,
  );
}

function MessageField({topic}) {
  const locale = useLanguage();
  const prompt =
    topic === 'research' ? 'What would you like to explore or discuss?' : 'What would you like to ask or tell me?';
  return translateTree(
    <label>
      {prompt}
      <textarea name="message" rows="6" required />
    </label>,
    locale,
  );
}

export default function ContactForm() {
  const locale = useLanguage();
  const queryTopic = useSyncExternalStore(
    () => () => {},
    () => topicFromSearch(window.location.search),
    () => defaultTopic,
  );
  const [selectedTopic, setSelectedTopic] = useState(null);
  const topic = selectedTopic ?? queryTopic;
  const [status, setStatus] = useState({kind: '', message: ''});
  const automationStartRecorded = useRef(false);

  useEffect(() => {
    const currentLocation = window.location;
    if (currentLocation.pathname.endsWith('/contact.html')) {
      window.location.replace(`${localizedPath('/contact', locale)}${currentLocation.search}${currentLocation.hash}`);
    }
  }, [locale]);

  useEffect(() => {
    if (topic === 'automation' && !automationStartRecorded.current) {
      automationStartRecorded.current = true;
      sendMetric('automation_form_started', {topic: 'automation'});
    }
  }, [topic]);

  async function submit(event) {
    event.preventDefault();
    setStatus({kind: 'working', message: translate('Sending your inquiry...', locale)});

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = payloadFromForm(form, topic);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || 'The form could not be sent.');
      }
      if (topic === 'automation' && !payload.website) {
        sendMetric('automation_form_submitted', {topic: 'automation'});
      }
      formElement.reset();
      setSelectedTopic(defaultTopic);
      setStatus({kind: 'success', message: translate('Thank you. Your inquiry has been sent.', locale)});
    } catch (error) {
      setStatus({
        kind: 'error',
        message:
          locale === 'nl'
            ? `Het formulier kon niet worden verstuurd. Je kunt ook mailen naar ${contactEmail}.`
            : `${error.message} You can also email ${contactEmail}.`,
      });
    }
  }

  return translateTree(
    <form
      className="contact-form"
      onSubmit={submit}
      onInvalidCapture={(event) => {
        if (locale !== 'nl') return;
        const field = event.target;
        if (field.validity.valueMissing)
          field.setCustomValidity(
            field.type === 'checkbox' ? 'Bevestig dat je de privacyverklaring hebt gelezen.' : 'Vul dit veld in.',
          );
        else if (field.validity.typeMismatch) field.setCustomValidity('Vul een geldig e-mailadres in.');
      }}
      onInputCapture={(event) => {
        if (locale === 'nl' && typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
      }}
    >
      <div className="field-grid">
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>

      <label>
        What is this about?
        <select name="topic" value={topic} onChange={(event) => setSelectedTopic(event.target.value)}>
          {topicOptions.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {topic === 'automation' && <AutomationFields />}
      {topic === 'relocation' && <RelocationFields />}
      {(topic === 'research' || topic === 'general') && <MessageField topic={topic} />}

      <p className="form-boundary-note">
        Sending an inquiry does not establish a client relationship. Work begins only after scope and terms are agreed
        in writing.
      </p>

      <label className="honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex="-1" autoComplete="off" />
      </label>

      <label className="privacy-check">
        <input name="privacy_acknowledged" type="checkbox" required />
        <span>
          I have read the <Link to="/privacy">privacy and data-handling note</Link>.
        </span>
      </label>

      <div className="form-footer">
        <button className="button button--primary button--lg" type="submit" disabled={status.kind === 'working'}>
          {status.kind === 'working' ? 'Sending...' : 'Send inquiry'}
        </button>
        <p
          className={`form-status${status.kind ? ` form-status--${status.kind}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {status.message}
        </p>
      </div>
      <noscript>
        <p className="form-status">
          This form needs JavaScript. You can email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> instead.
        </p>
      </noscript>
    </form>,
    locale,
  );
}
