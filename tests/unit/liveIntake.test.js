import {afterEach, expect, it, vi} from 'vitest';
import {unknownTopics} from '../../scripts/check-live-intake.mjs';
import worker from '../../workers/intake/worker';

afterEach(() => vi.unstubAllGlobals());

const live = (url, options) => worker.fetch(new Request(url, options), {resend_api_key: 'withheld-test-value'});
const olderWorker = (url, options) =>
  JSON.parse(options.body).form_type === 'review' ? new Response('{}', {status: 400}) : live(url, options);

it('passes when the Worker knows every topic, without sending an email', async () => {
  const delivery = vi.fn();
  vi.stubGlobal('fetch', delivery);
  expect(await unknownTopics(live)).toEqual([]);
  expect(delivery).not.toHaveBeenCalled();
});

it('names the topic an older Worker would refuse', async () => {
  expect(await unknownTopics(olderWorker)).toEqual(['review (HTTP 400)']);
});
