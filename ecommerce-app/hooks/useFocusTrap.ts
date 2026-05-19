import { useEffect, useRef } from 'react';

/**
 * Focusable element selectors — matches all interactive elements that can
 * receive keyboard focus and are not disabled or hidden.
 */
const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'details > summary',
].join(', ');

/**
 * Returns all currently focusable elements within a container, in DOM order.
 */
function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)).filter(
    (el) => !el.closest('[hidden]') && !el.closest('[aria-hidden="true"]')
  );
}

/**
 * useFocusTrap
 *
 * Traps keyboard focus within `containerRef` when `isActive` is true.
 *
 * Behaviour:
 * - Tab wraps from the last focusable element back to the first.
 * - Shift+Tab wraps from the first focusable element back to the last.
 * - Escape key calls `onClose` (if provided) and restores focus to the
 *   element that was focused before the trap was activated.
 *
 * Requirements: 2.5, 6.2, 15.6
 *
 * @param containerRef  Ref to the element that should contain focus.
 * @param isActive      Whether the focus trap is currently active.
 * @param onClose       Optional callback invoked when Escape is pressed.
 */
function useFocusTrap(
  containerRef: React.RefObject<HTMLElement | null>,
  isActive: boolean,
  onClose?: () => void
): void {
  // Remember the element that had focus before the trap was activated so we
  // can restore it when the trap deactivates.
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const container = containerRef.current;
    if (!container) return;

    // Capture the currently focused element so we can restore it later.
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    // Move focus into the container on activation — focus the first focusable
    // element, or the container itself if none exist.
    const focusables = getFocusableElements(container);
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      container.focus();
    }

    function handleKeyDown(event: KeyboardEvent): void {
      const currentContainer = containerRef.current;
      if (!currentContainer) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const elements = getFocusableElements(currentContainer);
      if (elements.length === 0) return;

      const first = elements[0];
      const last = elements[elements.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        // Shift+Tab: if focus is on the first element, wrap to the last.
        if (active === first || !currentContainer.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else {
        // Tab: if focus is on the last element, wrap to the first.
        if (active === last || !currentContainer.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      // Restore focus to the element that was focused before the trap opened.
      const previous = previousFocusRef.current;
      if (previous && typeof previous.focus === 'function') {
        previous.focus();
      }
      previousFocusRef.current = null;
    };
  }, [isActive, containerRef, onClose]);
}

export default useFocusTrap;
