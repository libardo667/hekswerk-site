export const defaultTopic = 'review';

export const topicOptions = [
  {label: 'Something you built with AI', value: 'review'},
  {label: 'Local tech help (The Hague)', value: 'tech-help'},
  {label: 'Workflow automation', value: 'automation'},
  {label: 'Relocation planning', value: 'relocation'},
  {label: 'Research collaboration', value: 'research'},
  {label: 'Something else', value: 'general'},
];

const topicLabels = Object.fromEntries(topicOptions.map(({label, value}) => [value, label]));

export function topicFromSearch(search) {
  const requestedTopic = new URLSearchParams(search).get('topic');
  return topicLabels[requestedTopic] ? requestedTopic : defaultTopic;
}

export function topicLabel(topic) {
  return topicLabels[topic] || topicLabels[defaultTopic];
}

function sharedPayload(form, topic) {
  return {
    schema_version: 2,
    form_type: topic,
    name: form.get('name'),
    email: form.get('email'),
    topic: topicLabel(topic),
    privacy_acknowledged: form.get('privacy_acknowledged') === 'on',
    website: form.get('website'),
  };
}

export function payloadFromForm(form, topic) {
  const shared = sharedPayload(form, topic);

  if (topic === 'tech-help') {
    return {
      ...shared,
      business_or_area: form.get('business_or_area') || '',
      message: form.get('message'),
    };
  }

  if (topic === 'automation') {
    return {
      ...shared,
      organization: form.get('organization') || '',
      repeating_process: form.get('repeating_process'),
      systems_involved: form.get('systems_involved') || '',
      current_problem: '',
      approximate_frequency: '',
      desired_timing: '',
      sensitive_or_regulated: form.get('sensitive_or_regulated'),
    };
  }

  if (topic === 'relocation') {
    return {
      ...shared,
      hardest_part: form.get('message'),
    };
  }

  return {
    ...shared,
    message: form.get('message'),
  };
}
