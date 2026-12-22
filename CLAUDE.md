# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal website on Next.js 16 (Turbopack), deployed on Vercel. `npm run dev` / `build` / `start` / `lint`; no tests.

Uses the **Pages Router** (`pages/`), not the App Router.

`next build` does not lint. `npm run lint` runs the ESLint CLI as its own step and has to be invoked explicitly.

Turbopack matches loaders on the literal file extension, so image files need lowercase extensions.

After adding a photo under `components/gallery`, run `npm run photos`; the build fails until you do.

## Mobile

Every page has to work on a phone. Work still to do is in `docs/mobile.md`.

- New pages: write the phone layout first, then add wider layouts in `@media (width > 48rem)`. Existing files use the reverse, `@media (max-width: 48rem)`; follow the file you're in.
- `48rem` is the only breakpoint.
- Nothing may be wider than the screen at 320px. Too-wide content is cut off, not scrollable.
- Use `%` instead of `100vw`, `svh` instead of `vh`, and never size text by screen height.
- Tap targets are at least 44px tall. Don't rely on hover to show anything.
- Scroll the page through `util/scroll.js`, not `window` or `document.body`.
