import { useMemo } from 'react';
import { matchPath, useLocation } from 'react-router-dom';

import { entryToRoute } from '@/remotes/toRoute';
import useDisabledIngredientUrls from '@/store/ingredients';
import useRemoteManifest from '@/store/remotes';
import { hasPermission, useWrapperSessionState } from '@/store/session';

import routes from '.';
import { NavGroup, PathRouteCustomProps } from './types';

type Route = PathRouteCustomProps;

const allRoutes = Object.values(routes) as Route[];

/** Routes that actually get mounted — dev-only ones stay out of production. */
function mountedRoutes(): Route[] {
  return allRoutes.filter((route) => !route.devOnly || import.meta.env.DEV);
}

/** Nav items for a group, in declaration order. Untitled routes are never nav items. */
function routesInGroup(group: NavGroup): Route[] {
  return mountedRoutes().filter((route) => route.group === group && route.title);
}

/**
 * Somewhere ⌘K can actually send you. `/card/:id` has a title so the header can
 * read it, but the literal path is not a destination — navigating to it would
 * put `:id` in the address bar.
 */
function isNavigable(route: Route): boolean {
  return Boolean(route.title) && route.path !== '*' && !route.path.includes(':');
}

/** `/card/:id` keeps "Cards" lit — a detail state is still the same room. */
function isRouteActive(route: Route, pathname: string): boolean {
  if (route.path === '*') return false;

  return Boolean(matchPath({ path: route.path, end: false }, pathname));
}

/**
 * Routes published by a federated remote's manifest — see src/remotes/. An
 * entry naming a `nav.requiredPermission` the session doesn't have is left
 * out entirely, not just hidden from nav — signed-out counts as lacking it.
 * wrapper-api's per-user manifest already filters by permission; this stays as
 * defense and for the static fallback manifest, which lists every remote.
 */
function useDynamicRoutes(): Route[] {
  const { entries } = useRemoteManifest();
  const [session] = useWrapperSessionState();

  return useMemo(
    () =>
      entries
        .filter(
          (entry) =>
            !entry.nav.requiredPermission || hasPermission(session, entry.nav.requiredPermission),
        )
        .map(entryToRoute),
    [entries, session],
  );
}

/**
 * Drops nav entries whose path matches a disabled ingredient. Nav only — the
 * route stays mounted, so a direct URL still works. Hidden/Account are never cut.
 */
function useWithoutDisabled(list: Route[]): Route[] {
  const [disabled] = useDisabledIngredientUrls();

  return list.filter(
    (route) =>
      route.group === NavGroup.Hidden ||
      route.group === NavGroup.Account ||
      !disabled.includes(route.path),
  );
}

/** `routesInGroup`, extended with whatever the remote manifest has published. */
function useRoutesInGroup(group: NavGroup): Route[] {
  const dynamic = useDynamicRoutes();

  return useWithoutDisabled([
    ...routesInGroup(group),
    ...dynamic.filter((route) => route.group === group),
  ]);
}

/** Every navigable route — static and manifest-sourced — for ⌘K and `useRecents`. */
function useNavigableRoutes(): Route[] {
  const dynamic = useDynamicRoutes();

  return useWithoutDisabled([
    ...mountedRoutes().filter(isNavigable),
    ...dynamic.filter(isNavigable),
  ]);
}

/** The route the shell is currently showing — the header's module name comes from here. */
function useActiveRoute(): Route | undefined {
  const { pathname } = useLocation();
  const dynamic = useDynamicRoutes();

  // dynamic first: the static /modules/:remoteId template would shadow each remote's own route
  return [...dynamic, ...mountedRoutes()].find(
    (route) => route.path !== '*' && matchPath({ path: route.path, end: true }, pathname),
  );
}

export type { Route };
export {
  allRoutes,
  mountedRoutes,
  routesInGroup,
  isNavigable,
  isRouteActive,
  useActiveRoute,
  useDynamicRoutes,
  useRoutesInGroup,
  useNavigableRoutes,
};
