import { useEffect, useRef } from 'react';
export default function useDialogFocus(root, active, close) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!active || !root.current) return;
    const opener = document.activeElement, element = root.current;
    const overflow = document.body.style.overflow, changed = [];
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement?.children || []) {
        if (sibling !== node) { changed.push([sibling, sibling.inert]); sibling.inert = true; }
      }
    }
    document.body.style.overflow = 'hidden';
    const focusable = () => [...element.querySelectorAll('button:not(:disabled),a[href],input,select,[tabindex="0"]')].filter(node => node.getClientRects().length);
    (focusable()[0] || element).focus();
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const items = focusable(), first = items[0], last = items[items.length - 1];
      if (!items.length) { event.preventDefault(); element.focus(); }
      else if (event.shiftKey && (document.activeElement === first || !element.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !element.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown, true);
    return () => {
      document.removeEventListener('keydown', keydown, true);
      for (const [node, previous] of changed) node.inert = previous;
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [active, root]);
}
