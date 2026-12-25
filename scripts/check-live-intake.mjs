// Runs before the site is deployed. Asks the live intake Worker whether it knows every topic the form offers.
// The hidden spam field is filled in, so a known topic gets "ok" and no email is ever sent.
import {pathToFileURL} from 'node:url';
import {topicOptions} from '../src/data/contactForm.js';

export const intakeUrl = 'https://hekswerk-intake.levi-020.workers.dev/';

export async function unknownTopics(fetchImplementation = fetch) {
  const unknown = [];
  for (const {value} of topicOptions) {
    const response = await fetchImplementation(intakeUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Origin: 'https://www.hekswerk.com'},
      body: JSON.stringify({schema_version: 2, form_type: value, website: 'deploy-check'}),
    });
    if (!response.ok) unknown.push(`${value} (HTTP ${response.status})`);
  }
  return unknown;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const unknown = await unknownTopics();
  if (unknown.length > 0) {
    console.error(`The live intake Worker refuses: ${unknown.join(', ')}. Run "npm run worker:deploy" first.`);
    process.exitCode = 1;
  } else console.log('The live intake Worker knows every topic the form offers.');
}
