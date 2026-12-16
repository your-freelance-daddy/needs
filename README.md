# Groundwork

Free, no-login digital workspace for NGOs, volunteer teams and community groups that need to understand community needs before developing a project or writing an application.

**Created and designed by EKOLiTiKA, inspired by NUM.**

Core promise: *Less time starting from scratch. More time understanding the people your project is for.*

The tool supports research. It does not replace community participation, certify findings or automatically establish what a community needs.

---

## Design direction

Calm, content-first interface with restrained green accents drawn from the EKOLiTiKA identity. System font stack for speed and familiarity; Noto Sans bundled for PDF and Cyrillic support. Clear stage navigation, comfortable forms, visible progress, strong mobile layout, accessible contrast and focus states. Nature is present only as subtle product logic (reuse, respect for time, building on what exists)—not as decorative trees or forest themes.

---

## File structure

```
groundwork/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── config.js          # App name, paths, limits, credits
│   ├── i18n.js            # English + Macedonian UI strings
│   ├── content.js         # Methods, question library, guidance rules
│   ├── example.js         # Fictional example project
│   ├── storage.js         # Opt-in localStorage, JSON import/export
│   ├── pdf.js             # Client-side PDF (pdf-lib + fontkit)
│   ├── social.js          # Optional 1080×1350 PNG via canvas
│   └── app.js             # UI and workspace logic
├── assets/
│   ├── ekolitika-logo.png # Primary brand (creator)
│   └── num-logo.png       # Smaller acknowledgement (inspiration)
├── fonts/
│   ├── NotoSans-Regular.ttf
│   ├── NotoSans-Bold.ttf
│   └── OFL.txt
└── lib/
    ├── pdf-lib.min.js     # MIT licence
    ├── fontkit.umd.min.js # for custom font embedding
    └── LICENSE-pdf-lib.txt
```

---

## Run locally

No build step.

```bash
# From the groundwork folder
python3 -m http.server 8080
# or
npx serve .
```

Open `http://localhost:8080`.  
Because the PDF and social modules fetch local font/logo files, serve over HTTP rather than opening `index.html` as a `file://` URL.

---

## GitHub Pages

1. Push this folder to a repository (as root or `/docs`).
2. Enable GitHub Pages for that branch/folder.
3. Paths are relative, so project sites (`username.github.io/repo-name/`) work without changes.
4. If the site is in a subfolder, keep the same relative structure; do not add a leading `/` to asset paths.

---

## Logo replacement

Replace files in `assets/`:

- `ekolitika-logo.png` — primary; give it greater visual weight
- `num-logo.png` — secondary; always smaller

Preserve aspect ratios. Do not recolour or stretch. Update `js/config.js` only if filenames change.

**Note:** Supplied logos are relatively low resolution (≈150px). For print-quality PDF and large social images, replace with higher-resolution versions when available (transparent PNG preferred).

---

## Content and translations

- UI strings: `js/i18n.js` (`en` and `mk`).
- Macedonian copy is provided for **native editorial review**; treat it as a working draft.
- Switching interface language does not translate user-entered research content.
- Methods, question library and rule-based guidance: `js/content.js`.
- Working name and optional links: `js/config.js`.

---

## Guidance rules

Transparent, structured rules in `GW_CONTENT.getGuidance(project)`:

- Empty concern
- No evidence yet → prepare research, do not claim findings
- Only current participants listed → consider missing perspectives
- Sources with unknown dates → relevance check
- Themes resting on a single account → acknowledge value, suggest more perspectives
- Proposed solution without evidence → clarify the need
- Conflicting or alternative accounts → investigate, do not delete

Suggestions explain why they appear and can be dismissed. No keyword “understanding” of free text beyond simple tag counts and explicit fields.

---

## Privacy and storage

- All project content is processed in the browser.
- Local save is **opt-in** (`localStorage`). Shared-device risk is stated in the UI.
- If storage is disabled or denied, the app continues; users can download JSON.
- Exports (JSON, PDF, PNG) contain only what the user included.
- No analytics by default.
- User research content is never placed in URLs or sent to EKOLiTiKA/NUM by the application.
- Hosting providers may still see ordinary access logs (IP, user agent). The tool does not claim a “zero data trail.”

---

## PDF dependency and fonts

- Library: pdf-lib (`lib/pdf-lib.min.js`), MIT licence.
- Fontkit: `@pdf-lib/fontkit` UMD (`lib/fontkit.umd.min.js`) required for embedding custom TTF fonts.
- Fonts: Noto Sans Regular/Bold (SIL Open Font Licence) in `fonts/`, embedded into the PDF for Latin + Cyrillic (including Macedonian).
- Generation is fully client-side; selectable text; no screenshot pages.
- If you upgrade pdf-lib or fontkit, re-test Cyrillic rendering and logo embedding.

---

## Known limitations

- Logos in the supplied package are low resolution; higher-res assets improve PDF/PNG quality.
- Macedonian UI strings need native review.
- PDF layout is linear A4 text flow—not a full typesetting engine. Very long projects produce long PDFs; page breaks are best-effort.
- Canvas social image uses system fonts for the purpose line; complex scripts rely on the browser’s font fallback.
- No offline service worker by default.
- Import validates schema version and size; malicious HTML in imported text is shown as text (not executed).
- Drag-and-drop reordering is not implemented; button reordering is provided for questions.

---

## Maintenance notes

- Bump `projectSchemaVersion` in `config.js` when the JSON shape changes; keep import tolerant of older v1 files where possible.
- Keep guidance rules conservative and explainable.
- Prefer plain language in new UI strings; avoid marketing clichés.
- Software licence for the application code is a decision for the owner (see publication items). The voluntary acknowledgement request in the About section is separate from any software licence.

---

## Publication items requiring confirmation

- Optional organisation URL, contact email, repository URL (leave empty in `config.js` until confirmed).
- Any funding statement or EU emblem — **do not invent**; only add if supplied and confirmed.
- Final software licence choice (MIT, AGPL, etc.) — owner approval needed.
- Higher-resolution logo files for production exports.
- Native review of Macedonian strings.

---

## Fictional example

Load **Explore a fictional example** from the landing page. Content is clearly labelled and never mixed into a real project without an explicit user choice. Example theme: neighbourhood square seating/shade listening exercise in a Skopje-context composite setting.

---

## Manual testing checklist

- [ ] Start new project from each of the three entry points
- [ ] Complete Stage A and download a Community Listening Plan (no evidence)
- [ ] Add sources with “date unknown”; confirm guidance appears
- [ ] Add perspectives (including only “yes” participants); confirm guidance
- [ ] Select methods and questions; add own question; reorder with buttons
- [ ] Record several evidence notes with themes, alternatives and open questions
- [ ] Confirm conflicting accounts remain separate in UI and PDF
- [ ] Generate Needs Brief with evidence; generate draft Needs Brief without evidence
- [ ] Download JSON; clear site data; import JSON; continue editing
- [ ] Import invalid file — error shown, current work not destroyed
- [ ] Import file containing HTML-like text — displayed safely as text
- [ ] Switch language EN ↔ MK; user content preserved
- [ ] Macedonian characters visible in UI
- [ ] Generate PDF with Macedonian UI labels / mixed content; text selectable
- [ ] Generate social PNG; no research notes on image; logos present (EKOLiTiKA larger)
- [ ] Keyboard-only navigation through stages and forms; visible focus
- [ ] Mobile width (~320px): forms usable, stage nav scrollable
- [ ] Disable localStorage / private mode — app does not crash; JSON download works
- [ ] Serve from a subpath (simulate GitHub Pages project site) — assets load
- [ ] Optional local save opt-in; clear data
- [ ] About section credit wording copyable
- [ ] No network requests carrying user research content (check DevTools)

---

## Attribution in outputs

Exports include:

- “Prepared using Groundwork.”
- “Created and designed by EKOLiTiKA, inspired by NUM.”
- Disclaimer that findings are not independently verified by EKOLiTiKA or NUM.

The user/team is the author of the research. A separate acknowledgement in materials outside the tool is optional (see About → “A small request”).
