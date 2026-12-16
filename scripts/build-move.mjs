import {rm} from 'node:fs/promises';

// move.hekswerk.com is now a pure 301 redirect Worker (workers/move/worker.js)
// pointing to https://www.hekswerk.com/relocation (and /nl/relocation).
await rm(new URL('../build-move/', import.meta.url), {recursive: true, force: true});
