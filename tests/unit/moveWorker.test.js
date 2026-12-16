import {describe, expect, it} from 'vitest';
import moveWorker from '../../workers/move/worker';

describe('move.hekswerk.com redirect Worker', () => {
  it('301-redirects English root and subpaths to www.hekswerk.com/relocation while preserving query strings', async () => {
    const rootResponse = await moveWorker.fetch(new Request('https://move.hekswerk.com/?utm_source=card'));
    expect(rootResponse.status).toBe(301);
    expect(rootResponse.headers.get('Location')).toBe('https://www.hekswerk.com/relocation?utm_source=card');

    const pathResponse = await moveWorker.fetch(new Request('https://move.hekswerk.com/pilot'));
    expect(pathResponse.status).toBe(301);
    expect(pathResponse.headers.get('Location')).toBe('https://www.hekswerk.com/relocation');
  });

  it('301-redirects Dutch /nl and /nl/* paths to www.hekswerk.com/nl/relocation while preserving query strings', async () => {
    const nlResponse = await moveWorker.fetch(new Request('https://move.hekswerk.com/nl?utm_source=card'));
    expect(nlResponse.status).toBe(301);
    expect(nlResponse.headers.get('Location')).toBe('https://www.hekswerk.com/nl/relocation?utm_source=card');

    const nlSlashResponse = await moveWorker.fetch(new Request('https://move.hekswerk.com/nl/pilot'));
    expect(nlSlashResponse.status).toBe(301);
    expect(nlSlashResponse.headers.get('Location')).toBe('https://www.hekswerk.com/nl/relocation');
  });
});
