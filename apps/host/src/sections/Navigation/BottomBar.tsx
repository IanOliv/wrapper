import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Circle, DotsThree } from '@phosphor-icons/react';

import { NavGroup } from '@/routes/types';
import { isRouteActive, useRoutesInGroup } from '@/routes/utils';

import ActiveRule from './ActiveRule';
import MoreSheet from './MoreSheet';
import { BottomBarItem, BottomBarSurface } from './styled';

// The three primary modules + "More". Further modules, Labs and the account
// menu live behind More as a bottom sheet — four slots stay legible at 360px.
const PRIMARY_SLOTS = 3;

function BottomBar() {
  const { pathname } = useLocation();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const allModules = useRoutesInGroup(NavGroup.Modules);
  const modules = allModules.slice(0, PRIMARY_SLOTS);
  const overflow = allModules.slice(PRIMARY_SLOTS);
  const behindMore = [
    ...overflow,
    ...useRoutesInGroup(NavGroup.Labs),
    ...useRoutesInGroup(NavGroup.Account),
  ];
  const isMoreActive = behindMore.some((route) => isRouteActive(route, pathname));

  return (
    <>
      <BottomBarSurface component="nav" aria-label="Modules">
        {modules.map((route) => {
          const Icon = route.icon ?? Circle;
          const active = isRouteActive(route, pathname);

          return (
            <BottomBarItem
              key={route.path}
              component={Link}
              to={route.path}
              active={active}
              aria-current={active ? 'page' : undefined}
            >
              {active && <ActiveRule orientation="horizontal" layoutId="bottom-active-rule" />}
              <span className="nav-pill">
                <Icon size={22} weight={active ? 'fill' : 'regular'} />
              </span>
              <span>{route.title}</span>
            </BottomBarItem>
          );
        })}

        <BottomBarItem
          active={isMoreActive}
          onClick={() => setIsMoreOpen(true)}
          aria-label="More modules and account"
          aria-haspopup="dialog"
        >
          {isMoreActive && <ActiveRule orientation="horizontal" layoutId="bottom-active-rule" />}
          <span className="nav-pill">
            <DotsThree size={22} weight={isMoreActive ? 'fill' : 'regular'} />
          </span>
          <span>More</span>
        </BottomBarItem>
      </BottomBarSurface>

      <MoreSheet open={isMoreOpen} overflow={overflow} onClose={() => setIsMoreOpen(false)} />
    </>
  );
}

export default BottomBar;
