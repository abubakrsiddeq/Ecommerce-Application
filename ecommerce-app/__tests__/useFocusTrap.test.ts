/**
 * Unit tests for useFocusTrap hook
 *
 * Tests:
 * - Tab wrapping from last to first focusable element
 * - Shift+Tab wrapping from first to last focusable element
 * - Escape key calls onClose and restores focus to the trigger element
 *
 * Requirements: 2.5, 15.6
 */

import { renderHook } from '@testing-library/react';
import { useRef } from 'react';
import useFocusTrap from '@/hooks/useFocusTrap';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Creates a container div with N focusable buttons appended to document.body.
 * Returns the container and the button elements.
 */
function createFocusableContainer(buttonCount: number): {
  container: HTMLDivElement;
  buttons: HTMLButtonElement[];
} {
  const container = document.createElement('div');
  const buttons: HTMLButtonElement[] = [];

  for (let i = 0; i < buttonCount; i++) {
    const btn = document.createElement('button');
    btn.textContent = `Button ${i + 1}`;
    container.appendChild(btn);
    buttons.push(btn);
  }

  document.body.appendChild(container);
  return { container, buttons };
}

/** Fires a keydown event on document. */
function fireKeyDown(key: string, shiftKey = false): void {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
  document.dispatchEvent(event);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useFocusTrap', () => {
  afterEach(() => {
    // Clean up any containers added to the body
    document.body.innerHTML = '';
  });

  // -------------------------------------------------------------------------
  // Tab wrapping: last → first
  // -------------------------------------------------------------------------

  it('wraps Tab from the last focusable element to the first', () => {
    const { container, buttons } = createFocusableContainer(3);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    // Focus the last button
    buttons[2].focus();
    expect(document.activeElement).toBe(buttons[2]);

    // Press Tab — should wrap to first
    fireKeyDown('Tab');
    expect(document.activeElement).toBe(buttons[0]);

    unmount();
  });

  it('does NOT wrap Tab when focus is on a middle element', () => {
    const { container, buttons } = createFocusableContainer(3);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    // Focus the middle button
    buttons[1].focus();
    expect(document.activeElement).toBe(buttons[1]);

    // Press Tab — focus should NOT be moved by the trap (browser handles it)
    fireKeyDown('Tab');
    // The trap only intercepts when on the last element; middle element is untouched
    expect(document.activeElement).toBe(buttons[1]);

    unmount();
  });

  // -------------------------------------------------------------------------
  // Shift+Tab wrapping: first → last
  // -------------------------------------------------------------------------

  it('wraps Shift+Tab from the first focusable element to the last', () => {
    const { container, buttons } = createFocusableContainer(3);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    // Focus the first button (hook auto-focuses it on activation)
    buttons[0].focus();
    expect(document.activeElement).toBe(buttons[0]);

    // Press Shift+Tab — should wrap to last
    fireKeyDown('Tab', true);
    expect(document.activeElement).toBe(buttons[2]);

    unmount();
  });

  it('does NOT wrap Shift+Tab when focus is on a middle element', () => {
    const { container, buttons } = createFocusableContainer(3);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    // Focus the middle button
    buttons[1].focus();
    expect(document.activeElement).toBe(buttons[1]);

    // Press Shift+Tab — trap only intercepts on the first element
    fireKeyDown('Tab', true);
    expect(document.activeElement).toBe(buttons[1]);

    unmount();
  });

  // -------------------------------------------------------------------------
  // Escape key: calls onClose and restores focus
  // -------------------------------------------------------------------------

  it('calls onClose when Escape is pressed', () => {
    const { container } = createFocusableContainer(2);
    const onClose = vi.fn();

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true, onClose);
    });

    fireKeyDown('Escape');
    expect(onClose).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('restores focus to the trigger element when the trap deactivates', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Trigger';
    document.body.appendChild(trigger);

    const { container } = createFocusableContainer(2);

    // Focus the trigger before activating the trap
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    // Trap is active — focus should have moved into the container
    expect(container.contains(document.activeElement)).toBe(true);

    // Deactivate the trap by unmounting
    unmount();

    // Focus should be restored to the trigger
    expect(document.activeElement).toBe(trigger);
  });

  it('restores focus to the trigger element when isActive changes to false', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Trigger';
    document.body.appendChild(trigger);

    const { container } = createFocusableContainer(2);

    trigger.focus();

    const { rerender, unmount } = renderHook(
      ({ active }: { active: boolean }) => {
        const ref = useRef<HTMLElement | null>(container);
        useFocusTrap(ref, active);
      },
      { initialProps: { active: true } }
    );

    // Trap active — focus inside container
    expect(container.contains(document.activeElement)).toBe(true);

    // Deactivate
    rerender({ active: false });

    // Focus restored to trigger
    expect(document.activeElement).toBe(trigger);

    unmount();
  });

  // -------------------------------------------------------------------------
  // Inactive trap: no interference
  // -------------------------------------------------------------------------

  it('does not intercept keyboard events when isActive is false', () => {
    const { container, buttons } = createFocusableContainer(3);
    const onClose = vi.fn();

    renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, false, onClose);
    });

    buttons[2].focus();
    fireKeyDown('Tab');
    // Focus should remain on the last button — trap is inactive
    expect(document.activeElement).toBe(buttons[2]);

    fireKeyDown('Escape');
    expect(onClose).not.toHaveBeenCalled();
  });

  // -------------------------------------------------------------------------
  // Single focusable element: Tab wraps to itself
  // -------------------------------------------------------------------------

  it('wraps Tab back to the only focusable element when there is just one', () => {
    const { container, buttons } = createFocusableContainer(1);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    buttons[0].focus();
    fireKeyDown('Tab');
    expect(document.activeElement).toBe(buttons[0]);

    unmount();
  });

  it('wraps Shift+Tab back to the only focusable element when there is just one', () => {
    const { container, buttons } = createFocusableContainer(1);

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    buttons[0].focus();
    fireKeyDown('Tab', true);
    expect(document.activeElement).toBe(buttons[0]);

    unmount();
  });

  // -------------------------------------------------------------------------
  // Focus moves into container on activation
  // -------------------------------------------------------------------------

  it('moves focus to the first focusable element when the trap activates', () => {
    const { container, buttons } = createFocusableContainer(3);

    renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      useFocusTrap(ref, true);
    });

    expect(document.activeElement).toBe(buttons[0]);
  });
});
