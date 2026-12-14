# SSCLHD28 — SSC Large Handnote Database 2028

Astro website to view and search all handnotes in `../physics` (44 pages)
and `../chemistry` (78 pages).

## Run it with Deno (recommended)

```powershell
cd website
deno install      # first time only — installs Astro into node_modules
deno task dev     # prepare notes + Astro dev server (http://localhost:4321)
deno task build   # prepare notes + production build into dist/
deno task preview # preview the production build
```

Or double-click **`start-dev.bat`** / **`build.bat`** (Windows launchers).

> Plain `deno run dev` with the old `package.json` scripts fails with
> `astro: command not found` — use the Deno tasks in `deno.json`, which run
> Astro via `deno run -A npm:astro …` after `deno install`.
> Node.js (see `package.json` scripts) also works if Node is on PATH.

## How it works

- `scripts/prepare.mjs` — **auto-discovers** every numbered photo in
  `../physics` and `../chemistry` (e.g. `45.jpg`), copies them into
  `public/physics` + `public/chemistry`, and generates `src/data/notes.json`.
  Date/chapter/title/keywords are taken from `../notes-meta.json` (ranges or
  per-file `items`); photos without metadata get default labels. **To add
  notes: drop a numbered photo in `physics/` or `chemistry/`, optionally add
  a meta entry, rebuild — no code edits.**
- `src/pages/index.astro` + `src/components/NotesExplorer.tsx` (React island) —
  frosted-glass UI (Astro + React + TypeScript + Lucide + Framer Motion, Inter):
  floating glass nav, light/dark theme toggle, search box, subject/chapter
  filters, notes grid, and a full-size lightbox viewer (arrow keys, Esc to
  close, `/` to search). Static content stays in Astro; only search, theme,
  mobile menu and the viewer hydrate.
- Search supports English and Bangla keywords (e.g. `motion`, `গতি`,
  `organic`, `chapter 11`, `2026-11-24`), plus subject filter chips.
  Deep link example: `/?q=organic&subject=chemistry`
