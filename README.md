# The Dryden Herald

Public newspaper: https://travis502.github.io/dryden-herald/

Repository: https://github.com/travis502/dryden-herald

## Publish the next edition

Replace **only `edition.json`** in the repository root and commit it to `main`. GitHub Pages must use **Deploy from a branch → main → / (root)**. Wait for the Pages deployment to complete, then reload the public site and check each section and its article sources. There is no build step. The application fetches `edition.json` at runtime with `cache: 'no-store'`; GitHub's deployment/CDN propagation can still take time.

Use valid UTF-8 JSON (double quotes; no comments or trailing commas). All story content is plain text, not HTML. Preserve the nine section names below. Do not edit `app.js`, `index.html`, or `style.css` for a new edition.

## Every edition.json field

| Field | Type | Meaning |
| --- | --- | --- |
| `edition` | string | Machine-readable edition identifier, e.g. `2026-12-07-evening`. Metadata, not displayed. |
| `automated` | boolean | Provenance flag indicating whether edition production was automated. Metadata only; does not enable scanning or publishing. |
| `date_line` | string | Exact masthead date text, e.g. `MONDAY, DECEMBER 7, 2026`. |
| `issue` | string | Exact issue label, e.g. `No. 001`. |
| `footer_date` | string | Exact date at the bottom of each left-hand newspaper page, e.g. `DECEMBER 7, 2026`. |
| `illustration_caption` | string | Exact caption beneath each lead illustration, e.g. `Editorial illustration · December 7 evening edition`. |
| `stories` | array of objects | The edition's articles, with fields documented below. Array order does not control placement. |
| `layout` | object | Maps section names to ordered arrays of story IDs. The first ID is that section's lead. Later IDs continue as smaller cards on the following fixed-size pages. An empty array omits that section from the paper and the section tabs. |

Required `layout` keys: `Front page`, `World`, `US`, `Canada`, `Alberta`, `Edmonton`, `Community`, `Sports`, `Business`. `Following` is browser-local and is not an editorial layout key. Every referenced ID must exist in `stories`. Do not repeat an ID within one section; a story may appear in its section and on the Front page. Place every story in at least one section so readers can open it. Keep lead and teaser lengths similar to issue No. 001 to preserve the layout.

### Every story field

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | Unique stable ID using lowercase letters, digits, and single hyphen separators, e.g. `edmonton-winter-day-spaces`. Keep it unchanged for the same developing story across editions. Never reuse it for an unrelated story. Used by layout and Following. |
| `section` | string | Home section (one of the section names other than Front page or Following); used when following the story. |
| `tag` | string | Exact eyebrow text above the headline, including separators such as `Canada · Developing results`. |
| `title` | string | Exact headline. |
| `deck` | string | Short summary shown under the headline and saved as initial Following notes. |
| `body` | string | Full original summary. The page shows a short preview; the article reader shows the full text, with blank lines kept as paragraph breaks. |
| `source` | string | Primary source name; fallback when `sources` is absent or empty. |
| `date` | string | Article's exact displayed date/provenance text. It can include a checked date or caveat. |
| `url` | string | Primary source HTTP(S) URL; fallback source link and initial Following URL. |
| `sources` | array of objects, optional | Source links displayed in the article reader. Each object has `name` (display name) and `url` (HTTP(S) link). If omitted or empty, `source` and `url` are used. Duplicate URLs are shown once; unsafe URLs are omitted. |
| `image` | string, optional | Photo URL (http or https) or a site path such as `images/example.jpg`. Shown on the story card and at the top of the article reader. When missing or blank, the card uses a section-colored placeholder. |
| `image_credit` | string, optional | Short credit line under the photo, e.g. `Photo: CBC News`. |

### Layout for issue No. 001

| Section | Story IDs in display order (lead first) |
| --- | --- |
| Front page | `edmonton-winter-day-spaces`, `canada-byelections`, `alberta-electoral-boundaries` |
| World | empty |
| US | empty |
| Canada | `canada-byelections`, `veterans-service-dogs-bill` |
| Alberta | `alberta-electoral-boundaries`, `alberta-child-id-cards`, `moraine-lake-visitor-cap` |
| Edmonton | `edmonton-budget-deliberations`, `edmonton-winter-day-spaces`, `atb-christmas-display` |
| Community | `windsor-park-rezoning`, `windermere-library-request` |
| Sports | empty |
| Business | empty |

## Files and preserved behavior

- `index.html`: newspaper shell and the theme switcher (The Gazette, 1940s Edition, Tabloid Extra, Financial Pink, Night Edition, Modernist).
- `style.css`: fixed page size plus the six themes. Themes change paint only; pagination stays the same.
- `app.js`: JSON loading, fixed-page section flow, reader, and navigation. The Following screen is not shown.
- `edition.json`: all current edition content, dates, issue label, and placement.
- `sources.html` and `source-audit.json`: preserved historical research/access report for the December 7 first issue, not a live audit for future editions. Publishing a new edition does not update or overwrite this historical evidence.

The Following tab, follow buttons, and per-section tracking space are not shown. Theme choice is saved in this browser under `ee-theme`. Pages are a fixed size: a section with more stories continues on later pages, and empty sections are skipped. The article reader holds the full text and the Sources list.

Run a local HTTP server from this folder to preview; do not open `index.html` as a `file://` URL because browsers restrict JSON fetches there. Example: `python -m http.server 8765`, then open http://localhost:8765/.

The original ChatGPT Sites version remains separate and must not be deleted or changed as part of publishing here. Publication rights for the Grok Bot team depend on their existing GitHub access; public visibility does not grant write access.
