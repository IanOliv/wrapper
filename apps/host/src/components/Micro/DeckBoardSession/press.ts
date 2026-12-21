import type { KeyboardEvent, MouseEvent } from 'react';

/**
 * Button semantics for the board's positioned boxes (cards, enemies, slots),
 * which hold block content a real <button> should not. The element type never
 * changes with state, so the FLIP animation keeps its node; only `tabIndex` and
 * `aria-disabled` follow whether the box can act right now.
 *
 * Enter/Space stop here: on the root they would confirm the focused slot or end
 * the turn. A mouse press does not take focus: it goes to the board root, so the
 * shortcuts (Space ends the turn) keep working after a click.
 */
function pressable(label: string, onPress?: (() => void) | null) {
  return {
    role: 'button',
    'aria-label': label,
    'aria-disabled': onPress ? undefined : true,
    tabIndex: onPress ? 0 : -1,
    onMouseDown: (event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      event.currentTarget.closest<HTMLElement>('[data-board-root]')?.focus({ preventScroll: true });
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (!onPress || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      event.stopPropagation();
      onPress();
    },
  } as const;
}

export { pressable };
