import { motion, useReducedMotion } from 'framer-motion';
import type { Note } from '../lib/notes';

interface Props {
  note: Note;
  index: number;
  onOpen: (note: Note) => void;
}

export default function GlassCard({ note, index, onOpen }: Props) {
  const reduce = useReducedMotion();
  const subjectLabel = note.subject === 'physics' ? 'Physics' : 'Chemistry';

  return (
    <motion.button
      type="button"
      className="note-card glass"
      onClick={() => onOpen(note)}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index % 12, 8) * 0.03, ease: 'easeOut' }}
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={{ scale: 0.98 }}
      aria-label={`${note.title} — ${subjectLabel} note ${note.n}`}
    >
      <span className="note-thumb">
        <img src={note.file} alt={`${note.title} — page ${note.n}`} loading="lazy" />
        <span className="num-badge">#{note.n}</span>
        <span className={`subject-badge ${note.subject}`}>{note.subject}</span>
      </span>
      <span className={`note-meta ${note.subject}`}>
        <span className="chapter">{note.chapter}</span>
        <span className="note-title-row">
          <h3>{note.title}</h3>
        </span>
        <span className="when">
          {note.date} · Note {note.n}
        </span>
      </span>
    </motion.button>
  );
}
