# Changelog

## 0.2.8

### Patch Changes

- [#6](https://github.com/atom63/resume/pull/6) [`dcb1111`](https://github.com/atom63/resume/commit/dcb1111d7283be8742025ab3673d5d5ded796f45) Thanks [@atom63](https://github.com/atom63)! - The viewer and the editor draw their scrollbars without a track, so Windows no longer shows a pale strip beside the page. The document, its pagination and the PDF are unchanged, and a host that styles its own scrollbars keeps them.

## 0.2.7

### Patch Changes

- [#1](https://github.com/atom63/resume/pull/1) [`f67d5fe`](https://github.com/atom63/resume/commit/f67d5feda274e3f33aca85f7eaa3aad6368b6b33) Thanks [@atom63](https://github.com/atom63)! - Bump minor and patch dependencies (lint and format, build, testing and React groups).

- [#1](https://github.com/atom63/resume/pull/1) [`f67d5fe`](https://github.com/atom63/resume/commit/f67d5feda274e3f33aca85f7eaa3aad6368b6b33) Thanks [@atom63](https://github.com/atom63)! - Depend on `lucide-react@^1.88.0`, the version the Atom63 design system packages use, so an
  install resolves a single copy of `lucide-react`.

## 0.2.6

### Patch Changes

- [#458](https://github.com/atom63/atom63-vite/pull/458) [`edbeaa3`](https://github.com/atom63/atom63-vite/commit/edbeaa33b9c73483b776a995b5a6b0d6571589d2) Thanks [@atom63](https://github.com/atom63)! - Accept Vite 8 in the optional `vite` peer range (`^5 || ^6 || ^7 || ^8`). Projects on Vite 8 no longer get an
  unmet-peer warning when they install these packages.

## 0.2.5

### Patch Changes

- [#308](https://github.com/atom63/atom63-vite/pull/308) [`b0f4a28`](https://github.com/atom63/atom63-vite/commit/b0f4a285854a92799673d0518799e49998d36fa0) Thanks [@atom63](https://github.com/atom63)! - Align Select and other control geometry with the shared environment axes, and key Resume pan/pinch behavior to pointer modality instead of viewport width.

All notable changes to `@atom63/resume`. Versions are `0.x` — the API may shift before `1.0`.

## 0.2.4

- **Fix: resumes that should span multiple pages collapsed onto one overflowing
  page at any zoom below 100%.** The hidden measure layer renders inside the
  viewer's `transform: scale(...)` fit-to-width wrapper, and block heights were
  read with `getBoundingClientRect().height`, which returns _scaled_ pixels. The
  packer compares those heights against the unscaled page geometry, so at
  fit-to-width (e.g. 0.7×) every block measured ~30% short and a two-page resume
  packed into a single clipped page. Heights are now read with `offsetHeight`
  (layout height, unaffected by ancestor transforms), so pagination is correct
  at every zoom level.

## 0.2.3

- **Fix: printed PDFs no longer add a trailing blank page.** The print clone
  stacked the page frames inside nested flex containers, and Chromium
  mis-fragmented the forced `break-after: page` breaks and appended one blank
  sheet (an N-page resume printed N+1). The print stylesheet now stacks the
  frames as block boxes, which fragment cleanly (and drops the screen-only
  inter-frame gap).
- **Fix: list bullets align tighter.** The disc marker sat in a wide, rem-based
  hanging indent that floated it off to the left. Bullets now use a custom
  marker flush with the section's left edge, with a tight even gap and wrapped
  lines hanging under the text; the indent is em-based so it tracks the
  document type size.

## 0.2.2

- **Fix: final oversized blocks no longer create a trailing blank page.**
- **Fix: custom MDX components now merge over the defaults.** Consumers can pass
  `components={{ SkillBar }}` without spreading the built-in resume components.
- **Fix: dev write-back always restores the file watcher** and returns JSON for
  write failures instead of leaving the watcher unregistered.

## 0.2.1

Standalone-rendering fixes. If you saw oversized, off-center pages or loose
spacing in a non-OS63 app, this release corrects it. **The fixes change how the
document renders — re-check your layout after upgrading.**

- **Fix: pages rendered too wide / off-center.** The page frames assumed a global
  `box-sizing: border-box` reset; the package now ships its own (scoped to the
  document), so pages are the correct paper size and stay centered.
- **Fix: loose vertical spacing.** User-agent margins on headings/paragraphs/lists
  were adding to the layout's flex gaps. The package now resets them (scoped).
- **Fix: token overrides could be ignored.** Components self-imported the CSS,
  re-injecting it after a consumer's overrides. Styles now ship only via the
  `@atom63/resume/styles` entry — **import it once in your app** — so your
  `--doc-*` overrides reliably win.
- **Fix: phantom horizontal scrollbar.** The hidden measuring layer was pushed
  far off-screen, inflating the scroll area; it's now clipped to 0×0.
- **Font follows the host app** by default (`font-family: var(--doc-font, inherit)`)
  instead of the browser default. Set `--doc-font` to choose a specific stack; the
  `create-resume` scaffold sets a clean sans stack in its `index.css`.
- Viewer chrome polish (primary Save-to-PDF, segmented zoom controls).

## 0.2.0

- **`pageSize` prop** (`'letter' | 'a4'`, default `'letter'`) on `ResumeViewer`
  and via `ResumePageSizeContext`. Drives pagination, the on-screen page, and the
  `@page` print size. New exports: `getPageGeometry`, `PageSize`, `PageGeometry`.
- Removed the unwired `--paper-*` tokens (page size is the prop now; `--doc-*`
  remains the styling vocabulary).

## 0.1.0

- Initial release: paginated MDX resume/CV engine, `ResumeViewer`, the MDX
  primitives, `packIntoPages`, the `--doc-*` token system, and the optional
  `./editor` and `./vite` subexports.
