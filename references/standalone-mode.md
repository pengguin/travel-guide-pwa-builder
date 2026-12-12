# Standalone generation mode

Read this reference for local/portable static generation without a server. A design sample is not required. For hosted or multi-user work, route through `sites-workflow.md` instead; this starter does not provide server authentication, private uploads or cloud sync.

## Initialize

Run the bundled initializer from the skill directory:

```bash
python3 scripts/create_project.py \
  --output /path/to/new-guide \
  --title "Trip title" \
  --short-title "Short title" \
  --start-date YYYY-MM-DD \
  --end-date YYYY-MM-DD \
  --origin "Origin" \
  --destinations "Stop A" "Stop B" "Stop C" \
  --theme auto
```

The output is a dependency-free static PWA with five hash-routed views: overview, itinerary, route map, practical guides, and tools. It includes a visible local launch shell, offline app shell, install manifest, schematic route visualization, expandable daily cards, phase filtering, budget totals, a device-local checklist, print styles, and calendar export. `--theme auto` uses conservative destination-name hints; choose `heritage`, `desert`, `mountain`, `coast`, `forest`, `tropical`, `polar`, or `urban` explicitly when research or representative imagery indicates a better fit. Read [destination-theming.md](destination-theming.md) before making that choice final.

## Complete the content

The starter also includes a device-date countdown/current-day card, shareable public day list, matching previous/next day buttons, collapsed tool modules, recoverable checklist storage, back-to-top control and print expansion. `trip-state.js` is tested separately. The route view is a schematic, not a geographic map engine. Advanced map-provider links, member management, font settings and reverse-planning tasks are implementation contracts in the references, not prebuilt features of this minimal starter.

Edit `data/trip-data.js` using the final user brief and current research. Remove the final-itinerary scaffold marker only after all scaffold content has been replaced.

Complete these fields:

- trip title, subtitle, dates, party size, route text, summary, and verification date;
- phases, rhythm labels, core highlights, and 3–5 critical risks;
- ordered route points with verified coordinates;
- every travel day, including schedule, transport, intensity, hotel change, stay, food, notes, and recheck state;
- practical guides appropriate to the destination;
- budget items with scope and evidence basis;
- final checklist of no more than eight decisive actions;
- sources supporting dynamic or high-risk claims.

Replace the neutral SVG app icon and theme colors when destination-specific branding materially helps. The starter contains no external photos; add only relevant, locally packaged, credited images if the content benefits from them.

Before a production iPhone release, replace the neutral SVG-only install icon with local PNG `apple-touch-icon`, 192px, 512px, and maskable variants. Keep the SVG only as an optional browser favicon. Read [pwa-offline.md](pwa-offline.md) for the cold-start and offline acceptance test.

## Preview and package

### Refresh a generated starter

The 2.7 starter reserves a solid header, one scrolling reader and five navigation links in a grid. In landscape the links occupy a side rail. The schematic and ordered list form columns only when the reader has room. Use [viewport and rotation](viewport-and-rotation.md) for regression checks.

Keep the worker's `APP_SHELL` as a JSON list of reviewed, relative, public file paths. Include new public images, icons and styles explicitly. Keep path components free of spaces, query strings and fragments. Never add APIs, personal files or the worker itself. Keep the generated marker, `RELEASE_ID` and `SHELL_DIGESTS` lines intact.

After editing the guide, run these commands from the skill folder.

```sh
python3 scripts/refresh_starter.py /path/to/new-guide
python3 scripts/refresh_starter.py /path/to/new-guide --check
python3 scripts/audit_travel_guide.py /path/to/new-guide --release
```

The first command updates only the generated worker. The second is read-only. An unchanged public shell keeps the same identifier. The audit checks the identifier and digests and still rejects an unfinished scaffold. A successful audit cannot tell whether the supplied itinerary is true or whether an unlisted file is safe to publish. Review the whole deploy directory.

Earlier starters and third-party workers keep their own release process. To migrate an old portable guide, compare it with a freshly generated guide in a separate folder. Preserve its trip identifier and local checklist keys. Port content, branding, features and public asset paths explicitly. Run the checks on the generated copy before replacing a working guide. Keep mature build systems in place.

### Preview the finished output

The generated source is already the portable deploy directory. Preview it with a local static server, test it according to `qa-and-release.md`, then ZIP its contents at archive root when requested. For Sites static publishing, follow `sites-workflow.md` and the official hosting skill; use a supported public output directory and its archive helper, not a provider-specific uploader.

## Completion condition

The standalone guide is not complete while the scaffold marker remains, any placeholder budget is presented as final, route coordinates are generic, sources are missing for dynamic claims, or browser/PWA checks have not been performed.
