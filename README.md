# SSCLHD28 — SSC Large Handnote Database 2028

A searchable Astro website for SSC 2028 Physics & Chemistry handnotes.
122 note pages (44 Physics + 78 Chemistry), viewed full-size in a lightbox.

**Live site:** GitHub Pages (enabled via `.github/workflows/pages.yml` —
every push to `main` rebuilds and redeploys automatically).

## Repository layout

```
physics/            Handnote photos, named by serial number: 1.jpg … 44.jpg
chemistry/          Handnote photos, named by serial number: 1.jpg … 78.jpg
notes-meta.json     Optional date/chapter/title metadata per photo or range
NOTES.md            Human-readable index of the current ranges
website/            Astro + Deno site (SSCLHD28)
```

## ➕ Add more notes (no code edits)

1. **Copy the photo** into `physics/` or `chemistry/` with the next serial
   number (1 = oldest … n = latest), e.g. `physics/45.jpg`, `chemistry/79.png`.
   Any gaps in numbering are fine — files are sorted numerically.
2. **(Optional) Add metadata** in `notes-meta.json` so the new page is
   searchable by date/chapter/topic. Either a range:
   ```json
   { "from": 45, "to": 47, "date": "2026-12-20", "chapter": "Chapter 2 · Motion",
     "title": "Projectile problems set 2", "keywords": "projectile motion গতি" }
   ```
   or a single-file entry under `"items"`: `{ "45": { "date": "...", "chapter": "...", "title": "...", "keywords": "..." } }`
   Per-file items override ranges. Photos without metadata still appear on
   the site with default labels (subject + serial number).
3. **Rebuild / push:**
   ```powershell
   cd website
   deno task build   # copies photos to public/, regenerates the index, builds dist/
   ```
   then commit & push — GitHub Pages redeploys automatically.

The indexer (`website/scripts/prepare.mjs`) auto-discovers every numbered
photo, so new pages show up in search and the gallery with zero code changes.

## Run locally (Deno)

```powershell
cd website
deno install      # first time only
deno task dev     # http://localhost:4321
deno task build   # production build into website/dist/
```

See `website/README.md` for details.
