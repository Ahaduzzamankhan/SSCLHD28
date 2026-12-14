import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Atom,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FlaskConical,
  LayoutGrid,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import GlassCard from './GlassCard';
import type { Note } from '../lib/notes';

type SubjectFilter = '' | 'physics' | 'chemistry';

export default function NotesExplorer({ notes }: { notes: Note[] }) {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<SubjectFilter>('');
  const [chapter, setChapter] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const chapters = useMemo(() => {
    const set = new Map<string, string>();
    for (const n of notes) {
      const key = `${n.subject}|${n.chapter}`;
      set.set(key, `${n.subject === 'physics' ? 'Physics' : 'Chemistry'} — ${n.chapter}`);
    }
    return [...set.entries()].map(([value, label]) => ({ value, label }));
  }, [notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (subject && n.subject !== subject) return false;
      if (chapter && `${n.subject}|${n.chapter}` !== chapter) return false;
      if (q && !`${n.keywords} ${n.title.toLowerCase()} ${n.subject} ${n.chapter.toLowerCase()} ${n.date}`.includes(q)) return false;
      return true;
    });
  }, [notes, query, subject, chapter]);

  const counts = useMemo(
    () => ({
      all: notes.length,
      physics: notes.filter((n) => n.subject === 'physics').length,
      chemistry: notes.filter((n) => n.subject === 'chemistry').length,
    }),
    [notes],
  );

  // Deep links: ?q=motion&subject=physics
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setQuery(q);
    const s = params.get('subject');
    if (s === 'physics' || s === 'chemistry') setSubject(s);
  }, []);

  const openNote = useCallback(
    (note: Note) => {
      const idx = filtered.findIndex((n) => n.id === note.id);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [filtered],
  );

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setLightboxIndex((cur) => (cur === null ? cur : (cur + dir + filtered.length) % filtered.length));
    },
    [filtered.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex !== null, closeLightbox, step]);

  // '/' focuses search (when not typing elsewhere)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA');
      if (e.key === '/' && !typing && lightboxIndex === null) {
        e.preventDefault();
        document.getElementById('note-search')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const current = lightboxIndex !== null ? filtered[lightboxIndex] : undefined;

  const chips: { value: SubjectFilter; label: string; icon: typeof LayoutGrid; count: number }[] = [
    { value: '', label: 'All', icon: LayoutGrid, count: counts.all },
    { value: 'physics', label: 'Physics', icon: Atom, count: counts.physics },
    { value: 'chemistry', label: 'Chemistry', icon: FlaskConical, count: counts.chemistry },
  ];

  return (
    <div>
      <div className="toolbar glass">
        <div className="searchrow">
          <div className="searchbox">
            <Search strokeWidth={1.8} aria-hidden="true" />
            <input
              id="note-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes… e.g. motion, sound, তাপ, organic, chapter 11, 2026-11-24"
              aria-label="Search notes"
              autoComplete="off"
            />
            {query && (
              <button type="button" className="clear-btn" onClick={() => setQuery('')} aria-label="Clear search">
                <X strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="selectwrap">
            <select value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Filter by chapter">
              <option value="">All chapters</option>
              {chapters.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown strokeWidth={1.8} aria-hidden="true" />
          </div>
        </div>
        <div className="chips" role="group" aria-label="Filter by subject">
          {chips.map(({ value, label, icon: Icon, count }) => (
            <button
              key={label}
              type="button"
              className={`chip${subject === value ? ' active' : ''}`}
              aria-pressed={subject === value}
              onClick={() => setSubject(value)}
            >
              <Icon strokeWidth={1.8} aria-hidden="true" />
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      <div className="section-head" style={{ marginBottom: 14 }}>
        <p className="resultline" aria-live="polite">
          Showing {filtered.length} of {notes.length} notes
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="notes-grid">
          {filtered.map((note, i) => (
            <GlassCard key={note.id} note={note} index={i} onOpen={openNote} />
          ))}
        </div>
      ) : (
        <div className="empty-state glass">
          <SearchX strokeWidth={1.6} aria-hidden="true" />
          <p>No notes match your search. Try “motion”, “sound”, “organic” or a date like 2026-11-24.</p>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => {
              setQuery('');
              setSubject('');
              setChapter('');
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <AnimatePresence>
        {current && lightboxIndex !== null && (
          <motion.div
            className="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Note viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={closeLightbox}
          >
            <motion.div
              className="lightbox-panel"
              onClick={(e) => e.stopPropagation()}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: 'easeOut' }}
            >
              <div className="lb-bar">
                <div className="lb-titles">
                  <h3 className="lb-title">{current.title}</h3>
                  <p className="lb-sub">
                    {current.subject === 'physics' ? 'Physics' : 'Chemistry'} · {current.chapter} · {current.date} · Page {current.n}
                  </p>
                </div>
                <div className="lb-actions">
                  <a className="icon-btn" href={current.file} download aria-label="Download this page">
                    <Download strokeWidth={1.8} aria-hidden="true" />
                  </a>
                  <button ref={closeRef} type="button" className="icon-btn" onClick={closeLightbox} aria-label="Close viewer">
                    <X strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="lb-stage">
                <button type="button" className="icon-btn lb-nav prev" onClick={() => step(-1)} aria-label="Previous note">
                  <ChevronLeft strokeWidth={1.8} aria-hidden="true" />
                </button>
                <img src={current.file} alt={`${current.title} — page ${current.n}`} />
                <button type="button" className="icon-btn lb-nav next" onClick={() => step(1)} aria-label="Next note">
                  <ChevronRight strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
              <p className="lb-count">
                {lightboxIndex + 1} / {filtered.length}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
