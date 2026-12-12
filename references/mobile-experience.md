# Mobile interaction contract

Apply relevant features to the requested guide, not a fixed copy of another trip. The standalone starter includes a subset; implement Sites account features only when requested.

## Home and calendar state

Put countdown/status above the daily card. Before departure show '距出发还有 N 天' and label D1 as a departure-day preview. During travel show '旅程第 N 天' with the matching date's record; after return show completion, not D1. A manual day preview must not pretend to change today's date.

Use explicit calendar-date arithmetic, not elapsed milliseconds divided by 24 hours across DST. Default to device-local date unless the user requests a fixed trip timezone; document that choice. Refresh after local midnight, resume/focus and visibility changes without losing form edits or scroll. Test before/start/middle/end/after, month/year boundaries and DST. Flight times remain airport-local and separate from the home date policy.

Keep the field-use home to today's city, three actions, next transfer and next hard deadline. Lower down add a compact phase-grouped overview with dates, cities, main activity and overnight/transfer markers. Shareable screenshots/export must omit private tickets, prices, names and booking references even for signed-in users.

## Navigation and density

- Use recognizable consistent icons with labels: home, calendar, map pin, guidebook, tools, person. Do not use arbitrary text glyphs as icons.
- A reasonable primary navigation is Home / Itinerary / Map / Guides / Tools / My. Adapt to scope. Public guide content remains available without login; My owns login and private ticket/packing/stay/member functions when enabled.
- Every day detail ends with matching Previous/Next buttons; endpoints are visibly disabled. Put shared button styles in global CSS, not a lazily loaded page stylesheet.
- Editor back links go to the actual parent route with validated same-origin return targets. Preserve filters/scroll or the selected member. Avoid a universal 'Back to Tools' on every depth.
- Provide a labeled back-to-top control on long pages, clear of the bottom bar and safe area; hide during text entry and near the top. Respect reduced motion.
- Tools can use navigation tiles for independent tasks, with native details or accessible accordions inside each task. Choose by content depth, not a fixed button count. Keep summaries, typography and expand icons consistent; preserve checklist state. Printing must include intended collapsed content without duplicate hidden copies. See [interaction-architecture.md](interaction-architecture.md).
- Treat day selectors and multi-panel section selectors as compact sticky sub-navigation in portrait. Keep them below the shared safe-area offset. The selected control must correspond to the actually rendered panel; test direct entry, refresh and all tab transitions so a nested control cannot fall through to Home.
- In landscape, remove excessive decorative top/side whitespace and recompose operational content. A side primary navigation and two-column panels are often more usable than a stretched portrait stack, but keep reading-heavy text at a reasonable line length.

## Consistent typography and safe areas

For a recurring top-edge or landscape issue, follow [the viewport and rotation checks](viewport-and-rotation.md). Compare the built page with its source and repeat rotations while scrolled. Distinguish the physical status area from the sticky control and the moving text behind it.

Use one semantic viewport-background source on all routes. Do not require a separate header/safe-area mask; preserve an existing intentional glass design and distinguish system tint from webpage gradients. Apply top inset once; check that standalone padding is not doubled by body, header and page. Account for bottom inset and keep keyboard focus visible.

Treat light/dark mode as a semantic system, not a page-level filter. Define tokens for headings, selected backgrounds/text/borders, inputs, floating controls, disabled states, warnings, and map overlays. Every selected control needs a visible shape/boundary as well as a color change. Fixed controls over light map tiles may intentionally use a light surface in dark mode, but their text and borders must stay readable.

Use system fonts. Font preferences small/medium/large apply through global tokens to cards, controls, summaries, map-app picker and nav, not only paragraphs. Form inputs/selects/textareas must compute to at least 16 CSS px on iOS, including the small setting, to avoid focus zoom. Do not disable user pinch zoom. Set box-sizing, width/max-width, min-width:0 and grid minmax(0,1fr) so date controls and long labels do not overflow. Date inputs need the same padding/height as other fields, checked on WebKit rather than assumed from desktop Chrome.

## Maps and guide filters

Derive city, date and type filters from actual records; omit categories with no content. For conflicting combined filters, show a useful empty state and clear action. City and date can occupy two compact horizontal rows.

After filtering, update both features and viewport: multiple points fitBounds with padding; one point gets a bounded zoom; zero points does not fit invalid bounds. Preserve a usable offline list. Pair day-number filters with their dates consistently across map and deep-guide pages. Route lines indicate order only unless a real routing service supplied road geometry.

Keep map legends and locate controls inside the map boundary. Give the map an isolated stacking context so Leaflet/provider panes cannot cover global fixed navigation. A control may align with the bottom edge of the map even when the page navigation overlaps later in document flow; do not solve that by lifting map controls into the page-navigation layer.

Put orientation, legend and locate actions in one map-owned control row with matching height, typography, surface and focus treatment. In portrait, keep a deliberate fixed map height rather than stretching the map to match the entire list. In landscape, map and scrollable list may share an equal-height workspace. Point-list actions should use stable positions such as locate, day, navigate and optional guide; preserve an inert fourth slot when consistency is more valuable than stretching three actions.

Never use a CSS rotation transform on a live map to implement manual landscape. It rotates pixels without rotating the map library's pointer coordinate system, so dragging and tapping become non-linear. Prefer Fullscreen and Screen Orientation APIs where supported; otherwise use a focus layout without claiming physical rotation. Invalidate the map size after the new layout has settled and after orientation/fullscreen changes.

Run fullscreen and orientation-lock attempts independently: one rejected API must not skip the other. On iOS or another platform that cannot override the system orientation lock, label the fallback as a focus/fullscreen map and explain that physical rotation still requires the device setting.

Sticky day or section tabs should use one consistent transition contract. Distinguish top-level navigation, sibling day/tab selection and detail return; apply the user's chosen top/restoration policy for each. Never combine a global scroll reset with a component-level `scrollIntoView` for the same transition; repeated switching will drift.

Treat map tiles as a replaceable online provider. Keep provider attribution, offer a second provider where appropriate, and preserve the normalized point list when tiles fail. Do not claim that a globally sourced map is uniformly reachable in every region or that tiles are offline unless that exact cache is licensed, bounded and tested.

Order guide entries by earliest itinerary appearance, then by explicit within-day sequence; do not rely on source-file order or alphabetical order. Keep sorting explanations out of the main view unless they help the traveler make a decision. Preserve search/filter state and the exact guide-card scroll position when returning from detail. A detail page should provide both return-to-list and next-guide controls so the user can browse continuously.

Use one map-link resolver for all 'view on map' links, including deep guides and booked stays. Apply the user's chosen provider and validated latitude/longitude order. Consult current official provider link documentation and test a real destination. Opening 2GIS or another app alone does not prove that a pin/navigation target was passed. Prefer a documented app-opening link (scheme or universal link as the provider supports), with a usable fallback; expose copy address/coordinates when app links or regional coverage fail. A place-view action should not silently force driving directions. Resolve the actual place/address rather than an activity title such as “hotel check-in”; omit location actions when no destination is identified. Shared pickers must respect the user's chosen providers/order and any country-specific preference across all entry points. Do not claim offline turn-by-turn navigation from cached website content.

## Checklists and planning deadlines

Separate packing and preparation, each with categories, editable custom items and its own clean print view. Use stable item IDs, local persistence for guests and member-scoped sync only when authorized. Keep named personal gear out of generic defaults.

When requested, model reverse-planning tasks with a due date or offset from departure, editable deadlines, completion and reminder offset. Calendar export uses stable UIDs, proper escaping/folding, timezone-aware timed events or correct all-day dates, and explicit alarms if requested. Test import/update in the target calendar; exporting an ICS does not guarantee notifications or automatic subscription updates. Keep private calendar exports opt-in and out of public bundles.

Printing must be a direct consequence of the user's click. Give itinerary, preparation checklist and packing checklist distinct print targets. In print media, explicitly set the page and every target surface/text/table cell to white and black; hiding screen elements alone is insufficient because dark theme backgrounds may still paint.

Prefer same-page printing on iOS: synchronously set the print target, call `window.print()` in the click handler, and clear the target on `afterprint`. Do not open a new page and automatically print it, and do not remove the print target on a short timeout; either can break the user-gesture chain or leave iOS with a blank preview.

For scroll/animation and foreground-specific cases read [mobile-state-and-resume.md](mobile-state-and-resume.md). For requested weather and shared packing advice read [weather-and-clothing.md](weather-and-clothing.md).

## Test boundaries

Use unit tests for date/state/filter logic and permission tests for private data. Follow official Sites restrictions on browser QA and obtain missing user authorization if needed. Responsive emulation cannot prove physical iPhone keyboard zoom, standalone cold-start, safe-area, cache retention or installed map-app links. State untested device behavior clearly.
