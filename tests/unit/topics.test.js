import {describe, expect, it} from 'vitest';
import {payloadFromForm, topicOptions} from '../../src/data/contactForm';
import {englishRoutes} from '../../src/data/language';
import {metricEvents, metricPayload, normalizePage} from '../../src/data/metrics';
import {buildEmail, normalizeSubmission, validateSubmission} from '../../workers/intake/worker';
import {validMetric} from '../../workers/site/worker';

const filled = {
  name: 'Ada',
  email: 'ada@example.com',
  message: 'What the person wrote',
  repeating_process: 'What the person wrote',
  sensitive_or_regulated: 'No',
  privacy_acknowledged: 'on',
  website: '',
};
const form = {get: (name) => filled[name] ?? null};

// A topic lives in the form, the intake Worker, the browser metrics and the site Worker.
describe.each(topicOptions)('the $value topic in every layer', ({value}) => {
  it('is accepted by the intake Worker and reaches the email', () => {
    const {error, kind, submission} = normalizeSubmission(payloadFromForm(form, value));
    expect(error).toBeUndefined();
    expect(kind).toBe(value);
    expect(validateSubmission(kind, submission)).toBeNull();
    expect(buildEmail(kind, submission).text).toContain('What the person wrote');
  });

  it('can be counted', () => {
    const payload = metricPayload('inquiry_form_submitted', {page: '/contact', source: 'direct', topic: value});
    expect(payload).not.toBeNull();
    expect(validMetric(payload)).toBe(true);
  });
});

it('gives each topic its own email subject', () => {
  const subjects = topicOptions.map(({value}) => {
    const {kind, submission} = normalizeSubmission(payloadFromForm(form, value));
    return buildEmail(kind, submission).subject;
  });
  expect(new Set(subjects).size).toBe(topicOptions.length);
});

it.each(englishRoutes)('counts %s as itself in the browser and the site Worker', (route) => {
  expect(normalizePage(route)).toBe(route);
  expect(validMetric({event: 'contact_cta_click', page: route, source: 'direct', topic: 'review'})).toBe(true);
});

it.each([...metricEvents])('lets the site Worker count %s', (event) => {
  expect(validMetric({event, page: '/', source: 'direct', topic: 'none'})).toBe(true);
});
