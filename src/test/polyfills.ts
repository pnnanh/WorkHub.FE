/**
 * Polyfills injected before setupTests.ts so that Node.js globals are
 * available when MSW loads. Guards against environments where BroadcastChannel
 * is not available as a global (older Node.js / non-standard runtimes).
 */
import { BroadcastChannel as NodeBroadcastChannel } from 'node:worker_threads';

if (typeof globalThis.BroadcastChannel === 'undefined') {
  Object.defineProperty(globalThis, 'BroadcastChannel', {
    value: NodeBroadcastChannel,
    writable: true,
    configurable: true,
  });
}
