import { Suspense, useMemo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Link, useLocation, useParams } from 'react-router-dom';

import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';

import { Cards, LockKey, SignIn } from '@phosphor-icons/react';

import ErrorScreen from '@/components/ErrorScreen';
import Loading from '@/components/Loading';
import Meta from '@/components/Meta';
import RemoteModuleErrorFallback from '@/error-handling/fallbacks/RemoteModule';
import { loadRemoteModule } from '@/remotes/registry';
import routes from '@/routes';
import { Pages } from '@/routes/types';
import useDisabledIngredientUrls from '@/store/ingredients';
import useRemoteManifest from '@/store/remotes';
import { hasPermission, useWrapperSessionState } from '@/store/session';

// The wrapper-api auth worker has no tenant concept, only role-like `profiles`
// (e.g. "Admin", "User") — tenantName has nothing real to come from, so it
// stays a placeholder until the backend models one.
const FALLBACK_ROLE = 'guest';
const FALLBACK_TENANT_NAME = 'Acme Plant 4';

// The one route every manifest entry resolves to (see src/remotes/toRoute.ts)
// — :remoteId picks the entry, its own Suspense/ErrorBoundary keep one dead
// remote from taking down the rest of the shell.
function DynamicModule() {
  const { remoteId = '' } = useParams<{ remoteId: string }>();
  const { pathname } = useLocation();
  const { status, entries } = useRemoteManifest();
  const theme = useTheme();
  const [session] = useWrapperSessionState();
  const [, onIngredientsChange] = useDisabledIngredientUrls();

  const entry = entries.find((candidate) => candidate.id === remoteId);
  const RemoteComponent = useMemo(
    () => (entry ? loadRemoteModule(entry.name, entry.module) : null),
    [entry],
  );

  if (status === 'loading') return <Loading />;

  if (status === 'error' || !entry || !RemoteComponent) {
    return <RemoteModuleErrorFallback error={new Error(`Unknown module: "${remoteId}"`)} />;
  }

  // Gated entry, reached by URL (the nav already hides it): say why and offer
  // the way in, instead of mounting a remote that renders nothing without a token.
  const required = entry.nav.requiredPermission;
  if (required && !hasPermission(session, required)) {
    const signedIn = Boolean(session.token);

    return (
      <>
        <Meta title={entry.nav.title} />
        <ErrorScreen
          icon={LockKey}
          severity="info"
          title={
            signedIn
              ? `${entry.nav.title} isn't enabled for your account.`
              : `Sign in to use ${entry.nav.title}.`
          }
          body={
            signedIn
              ? 'Ask an admin to grant you access, then reload.'
              : 'This module works on your behalf, so it needs to know who you are.'
          }
          code={`${signedIn ? 'missing-permission' : 'signed-out'} · ${required}`}
          actions={
            <>
              {!signedIn && (
                <Button
                  color="primary"
                  startIcon={<SignIn size={16} />}
                  component={Link}
                  to={routes[Pages.Login].path}
                  state={{ from: pathname }}
                >
                  Sign in
                </Button>
              )}
              <Button
                color="inherit"
                startIcon={<Cards size={16} />}
                component={Link}
                to={routes[Pages.Card].path}
              >
                Back to Cards
              </Button>
            </>
          }
        />
      </>
    );
  }

  const role = session.profiles?.[0]?.name ?? FALLBACK_ROLE;

  return (
    <>
      <Meta title={entry.nav.title} />
      <ErrorBoundary FallbackComponent={RemoteModuleErrorFallback} resetKeys={[entry.id]}>
        <Suspense fallback={<Loading />}>
          <RemoteComponent
            theme={theme}
            userProfile={{ role, tenantName: FALLBACK_TENANT_NAME }}
            token={session.token}
            onIngredientsChange={onIngredientsChange}
          />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

export default DynamicModule;
