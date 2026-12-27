import { useCallback } from 'react';
import { atom, selectorFamily, useRecoilState, useRecoilValueLoadable } from 'recoil';

import { useWrapperSessionState } from '@/store/session';
import { fetchDisabledIngredientUrls } from '@/utils/auth/api';

// One fetch per token (Recoil caches by param). Fail-open: signed out, no
// `ingredient:read` (403), network error — all mean "hide nothing".
const disabledIngredientUrlsState = selectorFamily<string[], string | undefined>({
  key: 'disabled-ingredient-urls-state',
  get: (token) => () => token ? fetchDisabledIngredientUrls(token).catch(() => [] as string[]) : [],
});

// url -> is_enabled, set by the remote after a successful PUT. Layered over the
// fetched list so the nav reacts at once; the fetch stays the baseline on reload.
const ingredientOverridesState = atom<Record<string, boolean>>({
  key: 'ingredient-overrides-state',
  default: {},
});

type IngredientChange = { url: string; isEnabled: boolean };

function useDisabledIngredientUrls(): [string[], (change: IngredientChange) => void] {
  const [session] = useWrapperSessionState();
  const loadable = useRecoilValueLoadable(disabledIngredientUrlsState(session.token));
  const [overrides, setOverrides] = useRecoilState(ingredientOverridesState);

  const onChange = useCallback(
    ({ url, isEnabled }: IngredientChange) =>
      setOverrides((prev) => ({ ...prev, [url]: isEnabled })),
    [setOverrides],
  );
  const base = loadable.state === 'hasValue' ? loadable.contents : [];
  const disabled = [
    ...base.filter((url) => overrides[url] !== true),
    ...Object.keys(overrides).filter((url) => overrides[url] === false && !base.includes(url)),
  ];

  return [disabled, onChange];
}

export type { IngredientChange };
export default useDisabledIngredientUrls;
