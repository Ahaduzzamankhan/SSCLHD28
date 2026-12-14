import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { basePath } from '../lib/notes';

const links = [
  { label: 'Home', href: `${basePath}/` },
  { label: 'Notes', href: `${basePath}/#notes` },
  { label: 'About', href: `${basePath}/about` },
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mobilemenu">
      <button
        type="button"
        className="icon-btn"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X strokeWidth={1.8} aria-hidden="true" /> : <Menu strokeWidth={1.8} aria-hidden="true" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobilepanel glass"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
                <ArrowUpRight strokeWidth={1.8} aria-hidden="true" />
              </a>
            ))}
            <a
              href="https://github.com/Ahaduzzamankhan/SSCLHD28"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              GitHub
              <ArrowUpRight strokeWidth={1.8} aria-hidden="true" />
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
