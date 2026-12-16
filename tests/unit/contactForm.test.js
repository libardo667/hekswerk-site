import {describe, expect, it} from 'vitest';
import {defaultTopic, payloadFromForm, topicFromSearch} from '../../src/data/contactForm';

function formData(values) {
  return {get: (name) => values[name] ?? null};
}

describe('contact topic selection', () => {
  it.each([
    ['', defaultTopic],
    ['?topic=tech-help', 'tech-help'],
    ['?topic=automation', 'automation'],
    ['?topic=research', 'research'],
    ['?topic=relocation', 'relocation'],
    ['?topic=unknown', defaultTopic],
  ])('maps %s safely', (search, expected) => {
    expect(topicFromSearch(search)).toBe(expected);
  });
});

describe('contact payloads', () => {
  it('builds a concise tech-help payload by default', () => {
    expect(
      payloadFromForm(
        formData({
          name: 'Ada',
          email: 'ada@example.com',
          business_or_area: 'Zeeheldenkwartier cafe',
          message: 'Receipt printer keeps dropping off Wi-Fi.',
          privacy_acknowledged: 'on',
          website: '',
        }),
        'tech-help',
      ),
    ).toEqual({
      schema_version: 2,
      form_type: 'tech-help',
      name: 'Ada',
      email: 'ada@example.com',
      topic: 'Local tech help (The Hague)',
      privacy_acknowledged: true,
      website: '',
      business_or_area: 'Zeeheldenkwartier cafe',
      message: 'Receipt printer keeps dropping off Wi-Fi.',
    });
  });

  it('builds the versioned automation payload with the honeypot', () => {
    expect(
      payloadFromForm(
        formData({
          name: 'Ada',
          email: 'ada@example.com',
          organization: 'Example practice',
          repeating_process: 'Intake arrives by email and gets copied into three systems.',
          systems_involved: 'Email, Sheets, and a CRM',
          sensitive_or_regulated: 'Unsure',
          privacy_acknowledged: 'on',
          website: 'leave-me-empty',
        }),
        'automation',
      ),
    ).toEqual({
      schema_version: 2,
      form_type: 'automation',
      name: 'Ada',
      email: 'ada@example.com',
      topic: 'Workflow automation',
      privacy_acknowledged: true,
      website: 'leave-me-empty',
      organization: 'Example practice',
      repeating_process: 'Intake arrives by email and gets copied into three systems.',
      systems_involved: 'Email, Sheets, and a CRM',
      current_problem: '',
      approximate_frequency: '',
      desired_timing: '',
      sensitive_or_regulated: 'Unsure',
    });
  });

  it('builds a relocation payload without automation fields', () => {
    expect(
      payloadFromForm(
        formData({
          name: 'Ada',
          email: 'ada@example.com',
          message: 'Housing',
          privacy_acknowledged: 'on',
          website: '',
        }),
        'relocation',
      ),
    ).toEqual({
      schema_version: 2,
      form_type: 'relocation',
      name: 'Ada',
      email: 'ada@example.com',
      topic: 'Relocation planning',
      privacy_acknowledged: true,
      website: '',
      hardest_part: 'Housing',
    });
  });

  it('builds a short research payload', () => {
    expect(
      payloadFromForm(
        formData({
          name: 'Ada',
          email: 'ada@example.com',
          message: 'A research question',
          privacy_acknowledged: 'on',
          website: '',
        }),
        'research',
      ),
    ).toEqual({
      schema_version: 2,
      form_type: 'research',
      name: 'Ada',
      email: 'ada@example.com',
      topic: 'Research collaboration',
      privacy_acknowledged: true,
      website: '',
      message: 'A research question',
    });
  });
});
