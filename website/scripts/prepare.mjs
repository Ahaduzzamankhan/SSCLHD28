// Auto-indexes numbered photos from ../physics and ../chemistry.
//
// Extensible by design — no code edits needed to add notes:
//   1. Drop a photo into physics/ or chemistry/ named by its serial
//      number, e.g. physics/45.jpg, chemistry/79.png (1 = oldest, n = latest).
//   2. (Optional) Add metadata in ../notes-meta.json:
//        - "ranges": [ { "from": 45, "to": 47, "date": "...", "chapter": "...", "title": "...", "keywords": "..." } ]
//        - "items":  { "45": { "date": "...", "chapter": "...", "title": "...", "keywords": "..." } }
//      Per-file items override ranges. Photos without metadata are still
//      indexed with default labels (subject + serial number).
//   3. Run `deno task build` (or `npm run build`) — this script copies the
//      photos into public/ and regenerates src/data/notes.json.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url))); // website/
const notesRoot = dirname(root); // repo root (holds physics/, chemistry/, notes-meta.json)
const SUBJECTS = ['physics', 'chemistry'];
const IMG_RE = /^(\d+)\.(jpe?g|png|webp)$/i;

let meta = {};
const metaPath = join(notesRoot, 'notes-meta.json');
if (existsSync(metaPath)) {
  meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  console.log(`Using metadata from ${metaPath}`);
} else {
  console.log('No notes-meta.json found — all photos will use default labels.');
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
// Optional sub-path prefix for GitHub Pages project sites (e.g. /SSCLHD28).
const BASE =
  (typeof Deno !== 'undefined' ? Deno.env.get('ASTRO_BASE') : undefined) ||
  globalThis.process?.env?.ASTRO_BASE ||
  '';
const notes = [];

for (const subject of SUBJECTS) {
  const srcDir = join(notesRoot, subject);
  const pubDir = join(root, 'public', subject);
  if (!existsSync(srcDir)) {
    console.warn(`Skipping missing folder: ${srcDir}`);
    continue;
  }
  rmSync(pubDir, { recursive: true, force: true });
  mkdirSync(pubDir, { recursive: true });
  cpSync(srcDir, pubDir, { recursive: true });

  const subjectMeta = meta[subject] || {};
  const ranges = Array.isArray(subjectMeta.ranges) ? subjectMeta.ranges : [];
  const items = subjectMeta.items || {};

  const found = [];
  for (const file of readdirSync(srcDir)) {
    const m = file.match(IMG_RE);
    if (!m) {
      console.warn(`Skipping non-numbered file in ${subject}/: ${file} (name photos by serial number, e.g. 45.jpg)`);
      continue;
    }
    found.push({ n: parseInt(m[1], 10), file });
  }
  found.sort((a, b) => a.n - b.n || a.file.localeCompare(b.file));

  const seen = new Set();
  for (const { n, file } of found) {
    if (seen.has(n)) {
      console.warn(`Duplicate serial ${n} in ${subject}/ (${file}) — keeping the first, skipping this one.`);
      continue;
    }
    seen.add(n);
    const range = ranges.find((r) => n >= r.from && n <= r.to) || {};
    const item = items[String(n)] || {};
    const merged = { ...range, ...item };
    const date = merged.date || '—';
    const chapter = merged.chapter || '—';
    const title = merged.title || `${cap(subject)} note ${n}`;
    const keywords = merged.keywords || '';
    notes.push({
      id: `${subject}-${n}`,
      subject,
      n,
      file: `${BASE}/${subject}/${file}`,
      date,
      chapter,
      title,
      keywords: `${subject} ${chapter} ${date} note ${n} ${file} ${keywords}`.toLowerCase(),
    });
  }
}

notes.sort((a, b) => a.subject.localeCompare(b.subject) || a.n - b.n);
mkdirSync(join(root, 'src', 'data'), { recursive: true });
writeFileSync(join(root, 'src', 'data', 'notes.json'), JSON.stringify(notes, null, 2));
console.log(
  `Prepared ${notes.length} notes (${notes.filter((x) => x.subject === 'physics').length} physics, ${notes.filter((x) => x.subject === 'chemistry').length} chemistry)`,
);
