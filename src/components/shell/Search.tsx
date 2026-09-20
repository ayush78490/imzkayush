import { useEffect, useId, useRef, useState } from 'react';
import { search, type SearchEntry } from '../../apps/registry';
import { navigate } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';

/** Top-bar search: an accessible combobox over apps, projects and skills. Ctrl+K / "/" focuses it. */
export function Search() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const results = search(q);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea, [contenteditable="true"]');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const go = (r: SearchEntry) => {
    navigate(r.path);
    setQ('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[idx]) {
      e.preventDefault();
      go(results[idx]);
    } else if (e.key === 'Escape') {
      setQ('');
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showList = open && q.trim().length > 0;

  return (
    <div className="search" ref={wrapRef}>
      <PixelIcon name="search" px={2} className="search__icon" />
      <input
        ref={inputRef}
        className="search__input"
        type="search"
        placeholder="search..."
        aria-label="Search apps, projects and skills"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[idx] ? `${listId}-${idx}` : undefined}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setIdx(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoComplete="off"
      />
      <kbd className="search__kbd" aria-hidden="true">
        CTRL+K
      </kbd>
      {showList && (
        <ul className="search__list" id={listId} role="listbox" aria-label="Search results">
          {results.length === 0 && <li className="search__empty">NO MATCH FOR "{q.toUpperCase()}"</li>}
          {results.map((r, i) => (
            <li
              key={r.label + r.path}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === idx}
              className={i === idx ? 'is-sel' : undefined}
              onPointerEnter={() => setIdx(i)}
              onPointerDown={(e) => {
                e.preventDefault();
                go(r);
              }}
            >
              <PixelIcon name={r.icon} px={1} />
              <span className="search__label">{r.label}</span>
              <span className="search__detail">{r.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
