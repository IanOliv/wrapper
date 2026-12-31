import type { RemoteManifest, RemoteManifestEntry } from './types';

// Unset in dev: falls back to a local copy served by the host itself
// (apps/host/public/remotes.manifest.json), for offline/fast iteration. In the
// deploy it points at wrapper-api's per-user `GET /remotes/manifest`, which
// only lists the remotes the caller's token may see.
const MANIFEST_URL = import.meta.env.VITE_REMOTES_MANIFEST_URL ?? '/remotes.manifest.json';

// The session token only goes to our own API, never to a static manifest host.
const WRAPPER_API_URL = import.meta.env.VITE_WRAPPER_API_URL;
const SENDS_TOKEN = Boolean(WRAPPER_API_URL) && MANIFEST_URL.startsWith(WRAPPER_API_URL);

function isRemoteManifest(value: unknown): value is RemoteManifest {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.remotes);
}

async function fetchRemoteManifest(token?: string): Promise<RemoteManifestEntry[]> {
  const authorized = SENDS_TOKEN && Boolean(token);
  const response = await fetch(MANIFEST_URL, {
    cache: 'no-store',
    headers: authorized ? { Authorization: `Bearer ${token}` } : undefined,
  });
  // Expired or revoked token: fall back to the public list instead of an empty nav.
  if (authorized && response.status === 401) return fetchRemoteManifest();
  if (!response.ok) {
    throw new Error(`Failed to fetch remotes manifest (${response.status}): ${MANIFEST_URL}`);
  }

  const data: unknown = await response.json();
  if (!isRemoteManifest(data)) {
    throw new Error(`Malformed remotes manifest at ${MANIFEST_URL}`);
  }

  return data.remotes;
}

export { fetchRemoteManifest };
