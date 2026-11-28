import React, { useEffect, useState } from 'react';

/**
 * A "More" disclosure for the navigation entries of generated sections, for designs whose desktop bar has a fixed width: the
 * bar keeps the design's own entries and layout, and the generated sections are one click away. The button inherits the bar's
 * typography; the panel takes the design's own background and text colours. Mobile menus list every entry instead.
 */
export const MoreMenu: React.FC<{
  items: ReadonlyArray<readonly [string, string]>;
  onGo: (id: string) => void;
  buttonClass?: string;
  panelStyle: { background: string; color: string };
  label?: string;
}> = ({ items, onGo, buttonClass = '', panelStyle, label = 'More' }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  if (!items.length) return null;
  return (
    <span className="relative inline-flex" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}>
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} className={`inline-flex items-center gap-1 whitespace-nowrap ${buttonClass}`}>
        {label}
        <svg aria-hidden viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: open ? 'rotate(180deg)' : undefined }}><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-50 mt-2 max-h-[70vh] min-w-[13rem] overflow-y-auto py-1 text-left shadow-xl" style={{ ...panelStyle, border: `1px solid ${panelStyle.color}22` }}>
          {items.map(([l, id]) => (
            <li key={id}><button type="button" onClick={() => { setOpen(false); onGo(id); }} className="block w-full whitespace-nowrap px-4 py-2.5 text-left hover:underline">{l}</button></li>
          ))}
        </ul>
      )}
    </span>
  );
};
