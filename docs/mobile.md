# Mobile plan

Goal: every page works on a phone, and new pages start out that way.

Update this file in each PR below. Delete it when the last one merges; the
lasting rules live in `CLAUDE.md`.

## Where things stand (21 Dec 2026)

Measured in Chrome with phone emulation at 320, 390 and 768 px wide, and at
844 x 390 (a phone on its side).

| Page | 320 | 390 | 768 | On its side |
| --- | --- | --- | --- | --- |
| Header, every page | cut off | cut off | fits | fits |
| `/` | fits | fits | fits | fits |
| `/portfolio` | fits | fits | fits | fits |
| `/credits` | cut off, both sides | cut off, both sides | fits | fits |
| `/palette` | 7px too wide | fits | fits | fits |

Content that is too wide gets cut off, not scrolled to, so the Credits link is
partly off screen on a phone.

Also on every page:

- Links and buttons are 15 to 27px tall in most places. Aim for 44px.
- Hover colors stay on after a tap.
- The page scrolls inside OverlayScrollbars rather than the document, so a
  phone's address bar can't shrink as you scroll.
- Sizes in `vh` don't account for that address bar.

## Decisions

Fill in the answer when it's made.

| # | Question | Options | Suggested | Answer |
| --- | --- | --- | --- | --- |
| 1 | Header on phones | A: links stay in the bar, without `[under construction]`. B: menu button. C: two rows. | A | open |
| 2 | Credits on phones | A: one column, label left of the center line and names right. B: two columns, labels on top. C: one column, labels on top. | A | open |
| 3 | Picture at the end of the credits | A: whole picture, small. B: fill the screen, centered on the comet. C: fill the screen, centered on the figure. | B | open |
| 4 | Scrolling | A: OverlayScrollbars everywhere. B: native on touch screens, OverlayScrollbars with a mouse. C: native everywhere. | B | open |

Notes:

- 1: A has room for about one more short link at 390px. Past that, switch to B.
- 2: at the current speed the credits last about 85 seconds today. A and C
  take about 130, B about 70.

## PRs

One at a time, each small enough to review in one sitting. Desktop should look
the same after every one.

- [ ] **1. This plan**, plus the rules in `CLAUDE.md`.
- [ ] **2. `npm run check:mobile`.** Opens every page at the sizes above and
      fails if anything is cut off. It finds pages by itself, so new ones are
      covered. The failures in the table are expected until PRs 3 to 5 land.
- [ ] **3. Header** (decision 1). Also `100vw` to `100%`, one
      `--navbarheight` that shrinks on phones, and `initial-scale=1` in the
      viewport tag. That tag goes in `_app.js`, not `_document.js`.
- [ ] **4. Touch.** Hover styles only where there is a mouse, 44px tap areas,
      visible keyboard focus, footer wrapping, `/palette` at 320px.
- [ ] **5. Credits** (decisions 2 and 3). Also `vh` to `svh`.
- [ ] **6. Scrolling** (decision 4). Start after #53, which edits the same
      files.
- [ ] **7. Try it on a real iPhone and Android phone**, fix what turns up, and
      delete this file.

### Notes for PR 6

- `pageScroller()` in `util/scroll.js` already falls back to the document.
  `util/usecrawl.js` and the scroll reset in `_app.js` still call
  OverlayScrollbars directly; move them to `pageScroller()`.
- `_app.js` sets up OverlayScrollbars twice: on `body`, and again with
  `OverlayScrollbarsComponent`. The inner one is always as tall as its content,
  so it never scrolls. Try removing it.
- Once the document scrolls, Next's `Link` will probably jump the old page to
  the top before it fades out. Use `scroll={false}` and keep the reset in
  `onExitComplete`. Check the back button too.
- The home page turns off `overflow-anchor` on `.os-viewport`; `html` needs the
  same on that page.
- Test on a production build. `next dev` sometimes reloads and hides scroll bugs.

## Left out on purpose

- A shared side-margin variable: pages already use `min(94%, ...)`.
- Stylelint: too much setup for a handful of CSS files.
- Rewriting existing CSS phone-first: no visible gain.
