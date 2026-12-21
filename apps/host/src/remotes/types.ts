import type { ComponentType } from 'react';

import type { Theme } from '@mui/material/styles';

// `nav.group` is a raw string here, not `NavGroup` — this is untrusted JSON,
// not something the compiler ever checked. src/remotes/toRoute.ts narrows it
// to a real `NavGroup`, falling back for anything unrecognized.
type RemoteManifestEntry = {
  id: string;
  name: string;
  type: 'module';
  entry: string;
  module: string;
  nav: {
    title: string;
    icon?: string;
    group: string;
    description?: string;
    aliases?: string[];
    // "resource:action", checked against the signed-in user's session
    // permissions (see store/session's hasPermission) — a remote requiring
    // one stays out of the nav entirely for a user who doesn't have it,
    // signed-out included. Absent entirely means no gate.
    requiredPermission?: string;
    // the remote takes the shell's gutter, like a native fullBleed route
    fullBleed?: boolean;
  };
};

type RemoteManifest = {
  version: number;
  remotes: RemoteManifestEntry[];
};

// The one contract every federated remote is expected to honor. Verified at
// runtime by whoever renders the component (see src/pages/DynamicModule), not
// by the compiler — there is no per-remote ambient type anymore now that
// remotes are discovered from a manifest instead of declared in vite.config.ts.
type HostRemoteProps = {
  theme?: Theme;
  userProfile?: { role: string; tenantName: string };
  // The signed-in user's session token, so a remote can call its own backend
  // on their behalf (e.g. chat_remote calling wrapper-api's ai worker for
  // sessions/messages). Same rule as theme/userProfile: crosses the
  // federation boundary as a plain prop, never through a shared store.
  token?: string;
  // Called by a remote after it changed an ingredient on the backend, so the
  // shell nav reflects it without a reload. Plain callback prop, same rule.
  onIngredientsChange?: (change: { url: string; isEnabled: boolean }) => void;
};
type HostRemoteComponentType = ComponentType<HostRemoteProps>;
type HostRemoteModule = { default: HostRemoteComponentType };

export type {
  RemoteManifest,
  RemoteManifestEntry,
  HostRemoteProps,
  HostRemoteComponentType,
  HostRemoteModule,
};
