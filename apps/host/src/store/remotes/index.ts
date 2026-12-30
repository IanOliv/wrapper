import { selectorFamily, useRecoilValueLoadable } from 'recoil';

import { fetchRemoteManifest } from '@/remotes/manifest';
import { registerManifestRemotes } from '@/remotes/registry';
import { useWrapperSessionState } from '@/store/session';

import type { RemoteManifestState } from './types';

// One fetch per token (Recoil caches by param), so login, logout and a user
// switch each get their own list without a reload. Registration with the
// federation runtime happens before the value resolves — nothing can ever read
// `status: 'ready'` while a remote is still unregistered.
const remoteManifestState = selectorFamily<RemoteManifestState, string | undefined>({
  key: 'remote-manifest-state',
  get: (token) => () =>
    fetchRemoteManifest(token)
      .then((entries): RemoteManifestState => {
        registerManifestRemotes(entries);
        return { status: 'ready', entries };
      })
      .catch((): RemoteManifestState => ({ status: 'error', entries: [] })),
});

// Read-only — nothing in the shell mutates the manifest, so there's no
// `[state, actions]` tuple here, unlike the other store slices.
function useRemoteManifest(): RemoteManifestState {
  const [session] = useWrapperSessionState();
  const loadable = useRecoilValueLoadable(remoteManifestState(session.token));

  return loadable.state === 'hasValue' ? loadable.contents : { status: 'loading', entries: [] };
}

export default useRemoteManifest;
