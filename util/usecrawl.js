import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import OverlayScrollbars from 'overlayscrollbars';
import { useIsPresent } from 'framer-motion';

const PIXELS_PER_SECOND = 150;

// These handle their own clicks, so clicking them doesn't play or pause.
const OWN_CLICKS = 'a, button, input, textarea, select, label, dialog, .os-scrollbar';

// Hidden tabs get no animation frames. Capping the gap between frames stops the
// credits from jumping ahead when you come back.
const MAX_FRAME_MS = 100;

// A click this soon after the window gets focus is you switching back to it.
const REFOCUS_MS = 100;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// The server can't see the motion setting, so it assumes motion is fine.
function useReducedMotion() {
    return useSyncExternalStore(
        (onChange) => {
            const query = window.matchMedia(REDUCED_MOTION);
            query.addEventListener('change', onChange);
            return () => query.removeEventListener('change', onChange);
        },
        () => window.matchMedia(REDUCED_MOTION).matches,
        () => false,
    );
}

// Selected whitespace is invisible, so it doesn't count.
function hasSelection() {
    const selection = document.getSelection();
    return selection !== null
        && !selection.isCollapsed
        && selection.toString().trim() !== '';
}

// Rolls the page like movie credits. Clicking the page plays or pauses.
// Scrolling down skips ahead; scrolling up pauses, so you can reread. Holding
// the mouse or a finger down, or selecting text, stops the credits only while
// it lasts.
//
// `showPlay` is whether to show the play button: when paused or text is
// selected, except at the bottom. `play()` also clears any selected text.
export default function useCrawl() {
    const reducedMotion = useReducedMotion();
    const [choice, setChoice] = useState(null);
    const playing = choice ?? !reducedMotion;
    const [textSelected, setTextSelected] = useState(false);
    const [atEnd, setAtEnd] = useState(false);

    // The effect below runs only once, so it reads `playing` from a ref.
    const playingRef = useRef(playing);
    useEffect(() => {
        playingRef.current = playing;
    }, [playing]);

    // False while the page fades out after you navigate away.
    const isPresent = useIsPresent();
    const presentRef = useRef(isPresent);
    useEffect(() => {
        presentRef.current = isPresent;
    }, [isPresent]);

    const play = useCallback(() => {
        document.getSelection()?.removeAllRanges();
        setChoice(true);
    }, []);

    useEffect(() => {
        let scroller;
        const getScroller = () => (scroller ??= OverlayScrollbars(document.body));
        const scrollY = () => getScroller()?.scroll().position.y;

        const holds = { mouse: false, touch: false, selection: false };
        const held = () => holds.mouse || holds.touch || holds.selection;

        // The latest mouse press, used to decide what its click means.
        let press = null;
        let focusedAt = -Infinity;

        // The page scrolls by whole pixels, so `carry` keeps the leftover fraction.
        let frameId;
        let lastFrame = null;
        let carry = 0;
        let wasAtEnd = false;
        let lastY = 0;
        function step(now) {
            frameId = requestAnimationFrame(step);
            const elapsed = lastFrame === null ? 0 : Math.min(now - lastFrame, MAX_FRAME_MS);
            lastFrame = now;

            const s = getScroller();
            if (s === undefined) return;

            const isAtEnd = s.scroll().ratio.y >= 1;
            if (isAtEnd !== wasAtEnd) {
                wasAtEnd = isAtEnd;
                setAtEnd(isAtEnd);
            }

            // The credits only ever move down, so moving up means you scrolled.
            const y = s.scroll().position.y;
            const movedUp = y < lastY;
            lastY = y;
            if (movedUp && presentRef.current) setChoice(false);

            if (movedUp || !playingRef.current || !presentRef.current || held()) {
                carry = 0;
                return;
            }
            carry += (elapsed / 1000) * PIXELS_PER_SECOND;
            const pixels = Math.floor(carry);
            if (pixels >= 1) {
                carry -= pixels;
                s.scroll({ y: `+=${pixels}` });
            }
        }

        function isPlayPauseClick(event) {
            // Not a left click, or the second click of a double-click.
            if (event.button !== 0 || event.detail > 1) return false;
            if (event.target instanceof Element && event.target.closest(OWN_CLICKS)) return false;
            if (press === null) return true;
            // The end of a scrollbar drag.
            if (press.scrolled) return false;
            // Selecting text, or clearing a selection.
            if (press.hadSelection || hasSelection()) return false;
            if (focusedAt > press.at - REFOCUS_MS) return false;
            return true;
        }

        function onMouseDown(event) {
            holds.mouse = true;
            // The selection updates after this runs, so this is its old state.
            press = { at: event.timeStamp, startY: scrollY(), hadSelection: holds.selection, scrolled: false };
        }
        function onMouseUp() {
            holds.mouse = false;
            if (press === null) return;
            // The page only moves while the mouse is down if you drag the scrollbar.
            press.scrolled = scrollY() !== press.startY;
        }
        function onContextMenu() {
            // On macOS and Linux, opening the menu hides the mouseup from the page.
            holds.mouse = false;
            press = null;
        }
        function onClick(event) {
            if (isPlayPauseClick(event)) setChoice(!playingRef.current);
        }
        function onTouch(event) {
            holds.touch = event.touches.length > 0;
        }
        function onSelectionChange() {
            holds.selection = hasSelection();
            setTextSelected(holds.selection);
        }
        function onFocus(event) {
            focusedAt = event.timeStamp;
        }

        const listeners = new AbortController();
        const { signal } = listeners;
        window.addEventListener('touchstart', onTouch, { signal, passive: true });
        window.addEventListener('touchend', onTouch, { signal });
        window.addEventListener('touchcancel', onTouch, { signal });
        // The scrollbar library hides clicks on the scrollbar from normal
        // listeners. `capture` lets these two run before it does.
        window.addEventListener('mousedown', onMouseDown, { signal, capture: true });
        window.addEventListener('mouseup', onMouseUp, { signal, capture: true });
        window.addEventListener('contextmenu', onContextMenu, { signal });
        window.addEventListener('click', onClick, { signal });
        window.addEventListener('focus', onFocus, { signal });
        document.addEventListener('selectionchange', onSelectionChange, { signal });

        frameId = requestAnimationFrame(step);

        return () => {
            cancelAnimationFrame(frameId);
            listeners.abort();
        };
    }, []);

    return { showPlay: (!playing || textSelected) && !atEnd, play };
}
