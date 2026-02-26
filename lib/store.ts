import type { Candidate } from './types';

// Use a global to survive Next.js hot reloads in development.
// In production, this persists for the lifetime of the server process.
declare global {
  // eslint-disable-next-line no-var
  var __candidateStore: Candidate[] | undefined;
}

if (!global.__candidateStore) {
  global.__candidateStore = [];
}

export function getStore(): Candidate[] {
  return global.__candidateStore!;
}
