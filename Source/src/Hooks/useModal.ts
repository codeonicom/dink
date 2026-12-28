/* useModal.ts — the behaviour every dialog shares: focus moves in when it opens,
 * stays in while it is open, Escape closes it, and focus returns to the control
 * that opened it. Mount the dialog only while it is open. */

import { useEffect, useId, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keep Tab and Shift+Tab inside `node`, wrapping at either end. */
function trapTab(e: KeyboardEvent, node: HTMLElement): void {
  const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const first = items[0];
  const last = items[items.length - 1];
  const at = document.activeElement;
  const outside = !node.contains(at) || at === node;
  let target: HTMLElement | undefined;
  if (!items.length) target = node;
  else if (e.shiftKey && (at === first || outside)) target = last;
  else if (!e.shiftKey && (at === last || outside)) target = first;
  if (!target) return;
  e.preventDefault();
  target.focus();
}

/** Spread `dialogProps` on the dialog panel and give its heading `id={titleId}`. */
export function useModal<T extends HTMLElement = HTMLDivElement>(onClose: () => void) {
  const ref = useRef<T>(null);
  const titleId = useId();
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const opener = document.activeElement as HTMLElement | null;
    (node.querySelector<HTMLElement>(FOCUSABLE) ?? node).focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') trapTab(e, node);
      if (e.key !== 'Escape') return;
      e.preventDefault();
      close.current();
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  return {
    titleId,
    dialogProps: {
      ref,
      role: 'dialog' as const,
      'aria-modal': true,
      'aria-labelledby': titleId,
      tabIndex: -1,
    },
  };
}
