# Mobile viewport and rotation

Use this module for a top tint, duplicate header, drifting tabs, blocked map controls, clipped pages, or stale dimensions after rotation.

## Identify the page that actually runs

Compare the remote branch and tag, installed skill, editable project and loaded browser release separately. Inspect tracked and untracked files, staged changes, the entry HTML, loaded styles, lazy chunks, controlling worker and current cache. A source file can be present without being imported. A historical screenshot or changelog describes an earlier build. Preserve local edits and distinguish a local candidate from a deployed revision.

| Project | Where to make the change | How to confirm it |
| --- | --- | --- |
| Established app | Its shell, theme tokens, router, component styles, map hooks and release builder | Inspect production CSS and run its existing cold and warm navigation tests |
| Generated standalone starter | Its own grid, reader, hash router and explicit public file list | Refresh the worker after edits, audit the output and test with a local server |
| Single HTML file | The actual inline styles, script and any assets loaded by that file | Open that file or its served equivalent and test the same transitions |

Do not regenerate a working app to adopt a template fix. A mature project may have accounts, asynchronous routes, user settings and a geographic map. Keep its data contracts and delivery workflow intact. Share measured behavior, neutral examples and tests across the two paths.

## Diagnose the top edge

1. Record the viewport and scroll owner rectangles, safe insets, current route, selected day, theme and scroll offset. Distinguish the system status area, the pinned bar, gaps between rows, and the scrolling content.
2. Inspect the winning computed styles in the built page, including pseudo-elements, glass backgrounds, masks, clipping, transforms, containment and stacking contexts. Follow matched rules to their component or shared stylesheet. Check lazy-route injection order after visiting another tab and returning. Remove superseded geometry from its former owner.
3. Keep a single opaque canvas behind the system area. A header can own the top inset, or a reader can start below it. Inner sticky bars use the reader's local origin. Reserve horizontal and bottom insets once for each exposed edge. Avoid covering the scrolling layer with a page-wide translucent strip or clipping the whole reader.
4. If glass is intentional, keep the transparency control working. Protect text and any seams between rows on the actual local component. Provide a solid fallback for unavailable blur, increased contrast and reduced transparency. Inspect both standard and WebKit declarations after CSS optimization. A computed blur value alone does not establish what was painted.
5. Test a dark and light patch beneath the same pinned frame. Compare status pixels, text and inter-row gaps in both screenshots. For intentionally translucent decorative areas test legibility and expected tint. Also switch themes, return from a detail, background and resume, and repeat with short content.

## Rotate the existing view

- Use a dynamic viewport with a fallback and a single vertical page scroller. Derive the side rail and reader width together. Keep five primary actions reachable with 44 CSS px touch targets. Permit local rail scrolling on very short screens.
- Use the available content width for columns. Verify long names and text scaling. Narrow map/list combinations should stack before their controls collide. Do not rotate the live canvas with a transform.
- Convert a target's window coordinate to reader coordinates once. A typical target is `reader.scrollTop + targetRect.top - readerRect.top - localStickyHeight`. Use a normal-flow anchor when a sticky item's rectangle has already been clamped. Give each navigation one scroll owner.
- Cancel swipe animations tied to the old width. Recompute short-panel height reservations when the reader or the bar changes. A resize must respect an intentional return to the top. Reveal the selected day horizontally without moving the page.
- Let layout size the map. Observe its rendered container and ask the map library to refresh projection or size once the box is nonzero. Count wrapping attribution in control clearance. Check real marker hit targets, list actions, expanded view, restore and offline behavior.
- If a standalone height correction is justified by device evidence, gate it by installed mode and both viewport dimensions. Reject split windows and keyboard-sized frames. Test delayed inset changes separately from window resize.

## Repeatable evidence

Start upright, scroll, switch a day, rotate both ways, then return upright without reloading. Repeat from direct entry in landscape. Try a compact landscape phone, a notched phone with asymmetric insets, a tablet, an ordinary tab and installed mode. Assert no document overflow, correctly aligned bars, readable labels, working hit targets and stable selected state. Exercise print separately with the document unlocked.

Run `node tests/browser-viewport.mjs` from the skill repository for the synthetic starter regression. It needs Playwright with Chromium and WebKit. Use `PLAYWRIGHT_MODULE` for an alternate module entry, `CHROME_CHANNEL=chrome` for installed Chrome, and `QA_OUTPUT` for optional local screenshots. It never opens a reference guide. Repeat relevant checks on the actual project's production bundle. Record device, build, reproduction steps, failures, fixes and remaining uncertainty. Simulated insets cannot establish iOS status-bar compositing, native bounce or Home Screen behavior.
