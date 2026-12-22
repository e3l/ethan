# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal website on Next.js 16 (Turbopack), deployed on Vercel. `npm run dev` / `build` / `start` / `lint`; no tests.

Uses the **Pages Router** (`pages/`), not the App Router.

`next build` does not lint. `npm run lint` runs the ESLint CLI as its own step and has to be invoked explicitly.

Turbopack matches loaders on the literal file extension, so image files need lowercase extensions.

After adding a photo under `components/gallery`, run `npm run photos`; the build fails until you do.

## Mobile

Every page has to fit a 320px-wide phone; anything wider gets cut off. Start new pages from the phone layout and widen at `48rem`, the only breakpoint. Use `svh` over `vh`, make tap targets at least 44px tall, and scroll the page through `util/scroll.js`.
