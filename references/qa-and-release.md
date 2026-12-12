# QA and release gate

Use this checklist for every deployable handoff.

## Content reconciliation

- Compare the rendered day count, dates, route order, hotel nights, and fixed tickets with the final user brief.
- Search the complete source tree for retired dates, destinations, flight numbers, budgets, names, and headings.
- Confirm optional items, assumptions, and dynamic facts carry the correct labels.
- Confirm sources directly support the claims attached to them.

## Asset checks

- Resolve every local image, icon, manifest icon, and social preview asset.
- Hash raster assets and inspect duplicates. Repetition is acceptable only for intentional brand assets.
- Check image subject, crop, alt text, dimensions, compression, and credit record.
- Test maskable icons at square, circular, and rounded-square crops.

## Build and browser checks

For viewport work, follow [viewport and rotation](viewport-and-rotation.md). Test both direct entry and a round trip from portrait through landscape with no scripted recentering between measurements. Add a negative case where the reader deliberately returns to the page header. Confirm short-panel height, selected dates, wrapped map attribution and the hit areas of the visible navigation.

The optional starter integration suite in `tests/browser-viewport.mjs` generates two synthetic releases, serves them on loopback and also attempts to install a mixed release. Check the worker as the source of reopened pages after the server stops answering. Record browser offline emulation separately from origin unavailability and physical airplane mode.

Always run applicable automated checks. For Sites, perform browser UI QA only when explicitly requested, following the official Sites skill; otherwise include the items below as an untested checklist, not claimed results.

- Run the production build with a clean exit.
- Serve the production output locally.
- Test at least one narrow phone viewport and one desktop viewport.
- Test portrait and landscape separately. In landscape confirm compact page gutters, intentional multi-column layout where useful, side/bottom navigation proportions, map drag/tap coordinate fidelity and no hidden control leaving an empty layout track.
- Open every primary route and representative detail page.
- Reload nested routes; verify routing survives static hosting.
- Exercise expandable cards, filters, map layers, navigation, calculators, and calendar export.
- Inspect console errors, failed requests, broken images, and horizontal overflow.
- On a fresh origin, visit only the home route, wait for service-worker installation, then stop the local server or enable browser offline mode. Reload and open several previously unvisited lazy routes. This distinguishes true precache from runtime caching of pages already visited online.
- Include at least itinerary, tickets/transport, packing or tools, hotel/food, emergency information, and the map fallback in the offline route sample.
- Restore the server/network, reload, and confirm the current release replaces stale entry HTML and chunks without console errors.
- With an old release page still open on a lazy route, install a new release and navigate again before activating it. Confirm the old page does not show a missing CSS/JS chunk error. Then use the explicit version-update action or close all old clients and confirm the new worker activates cleanly.
- If the project uses lazy CSS/JS chunks, verify offline requests hit precache even when responses carry `Vary: Origin`; test the actual preview server rather than assuming URL equality is sufficient.
- Confirm page title, manifest name, theme color, icons, and service-worker cache version match the current guide.
- For iOS/Add to Home Screen, check `apple-mobile-web-app-capable`, status-bar style, touch icon, safe-area viewport, `display: standalone`, `start_url`, `scope`, and standalone navigation behavior.

## Cold-start evidence

- Inspect the raw entry HTML: it must contain a meaningful local launch/App Shell, not only an empty framework root.
- Confirm core rendering does not await remote fonts, map tiles, weather, or API data.
- Record whether the test was a desktop/browser simulation, a deployed-domain test, or a physical iPhone test. Never describe a local preview or stopped-server test as a physical Add-to-Home-Screen result.
- A short local launch shell is acceptable; a long blank screen followed by content is not.

## Release archive

The following flat ZIP rules apply to portable static output. Sites publication must instead use the official packaging helper with its current Worker/static contract, metadata and migrations. The included auditor detects static and Sites/Vinext layouts, but is not a Worker runtime or authorization audit. `--release` scans deployed public files, `--source` explicitly adds a source-tree scan, and `--public-dir` selects a nonstandard output. A source copy cannot satisfy a missing deployed asset.

- Build output should contain the entry HTML, manifest, icons, service worker, and versioned assets.
- ZIP the contents of the deploy directory at archive root; do not wrap them in an extra project folder unless the host explicitly requires it.
- List the archive and perform an integrity test.
- Record the archive path, size, checksum, build command, and preview command.

## Mobile and member regression matrix

- Clock: before departure, D1, D2, final day, completed trip, local midnight/resume, timezone and DST; preview is not presented as today.
- Navigation: every day has matching previous/next buttons, endpoints disabled; editor returns one level; sticky module tabs switch the intended panel without navigating Home; My routes gate private information only; back-to-top does not obscure inputs; guide details restore the originating list item or exact itinerary node and expose the next guide.
- Repeatedly switch sibling day/guide/profile tabs using real buttons and swipes, validating the selected top/restoration policy. Test short/long panels, interruptions and both directions. Use [mobile-state-and-resume.md](mobile-state-and-resume.md); do not treat experimental remembered offsets as confirmed stable.
- Tools: independent modules open their intended subpages and return to the hub; related detail accordions expand/collapse by keyboard/touch. Progress and data persist, and each checklist has its own printable scope.
- Print: each print button fires once from a direct user gesture; no helper page attempts an asynchronous automatic print; the print target remains present until `afterprint`; itinerary and checklist previews are white with black text in light and dark screen modes; no live fixed navigation, blank pages or dark trailing rows remain.
- Form settings: all font sizes affect selectors and controls; computed input text remains at least 16px; date controls fit phone width; safe-area color/inset is consistent on every route; function and appearance settings are compact, correctly labeled, and persist without login.
- Theme matrix: light and dark modes across every primary route; selected/unselected/disabled/focus states; map legend/locate controls; floating back-to-top; danger/warning badges; inputs; bottom navigation; destination palettes. Text, icons and essential control boundaries meet the intended contrast targets.
- Maps/guides: filters derive from real records; city/date combination updates bounds and list; date chips include day and date consistently; zero/one-point cases work; all navigation links respect selected provider and open the actual target where supported; map panes and controls remain under global navigation; manual landscape does not use CSS rotation; drag/tap coordinates remain aligned after orientation/fullscreen changes; an alternate tile provider and offline list fail independently.
- Deep-guide order: earliest itinerary day first, explicit within-day sequence second; no guide disappears unless an actual filter excludes it.
- Accounts: guest, owner, unrelated ChatGPT user, member A and member B; server rejects cross-user reads/writes and role changes; same-name users do not share records.
- Repeat login, renewal, rotation, expired/revoked code, dismissible expiry reminder and login-return immediate profile update; private cache/attachments never cross sessions.
- Member edit conflict and sync failure; ticket/stay provenance accurately distinguishes available structured data from absent attachments.
- Member collections: saved ticket/stay cards are summaries; Details opens only that record; Add reveals one draft; Save collapses; Cancel preserves server state; checkbox and Details hit areas do not trigger each other; member-scoped shared-ticket overrides retain stable IDs.
- Offline repair: remove one current-cache asset in DevTools, run Recheck, confirm it is fetched and the timestamp changes; repeat when the release ID is already current and when a waiting worker exists.
- Verify public source/build/GitHub payload contains no private records, seed data, screenshots, codes or account/deployment credentials. See `privacy-and-publishing.md`.
- Record the human version, unique build/release ID, service-worker cache name, commit and hosted version. Confirm a maintenance release is detectable even when the human version intentionally does not change, and preserve a tested rollback baseline before broad refactors.

## Interaction and offline identity regressions

Use the scenario tables in [interaction-architecture.md](interaction-architecture.md) and [offline-identity.md](offline-identity.md). Include downward pull at the document top, compact return headers, short/long panel switches, and every public packing entry. A normal positive-scroll test does not cover iOS overscroll. Mocked viewport events can exercise guards but cannot prove browser compositor behavior.

For personal mode, distinguish first login, valid offline restart, session-only expiry, local grant expiry, confirmed revocation, account switch and delayed responses after logout. Test each with synthetic identities. State whether authorization evidence uses a mock API, an isolated real server or the deployed backend.

Follow the hosting provider's current completion contract. When an additional deployed-asset audit is requested and permitted, read back the release manifest and check the complete public asset set when digests are supplied. If a transient error is retried, rerun the complete set before reporting a clean result. Update only root package version fields; never globally replace matching dependency version strings in lockfiles. Keep a rollback baseline, but do not roll back into a known privacy defect.

## Shared visual primitives

For separator repairs, expand representative nested modules, lists, definition lists and image details across their consumers; use the ownership cases in [interaction-architecture.md](interaction-architecture.md). Check first-row versus subsequent-row boundaries without removing card or form outlines. Test all supported palettes and modes. Record which routes and private-data fixtures were actually exercised instead of calling a partial route sample a whole-app acceptance.

For adjustable navigation material, compare live controls and previews across intermediate slider values, both directions and selected states, using the same backdrop for samples. Check same-frame computed styles as well as screenshots. Verify update feedback across entry, manual check, route changes and active download with the ownership cases in [pwa-offline.md](pwa-offline.md).

## Evidence standard

A passing static build proves compilation only. Do not report browser, PWA, offline, or deployment behavior as verified unless each was tested. State untested areas plainly.

Use [itinerary-updates.md](itinerary-updates.md) to verify fixed-ticket deltas, recovery, food/stay coverage and cross-reservation luggage storage. Release heuristics never establish that an operator product or a hotel service has been booked.
