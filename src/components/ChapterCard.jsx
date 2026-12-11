import { useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import Backdrop from './Backdrop.jsx';

/** Full-screen cinematic title card shown at the start of each chapter. */
export default function ChapterCard({ chapter, onBegin, backdrop }) {
  const btn = useRef(null);
  useEffect(() => {
    const t = window.setTimeout(() => btn.current?.focus({ preventScroll: true }), 50);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section className={`chapter-card chapter-card-${chapter.number}`} aria-labelledby="chapter-title">
      <Backdrop name={backdrop} className="bd-dim" />
      <div className="chapter-card-inner">
        <p className="chapter-numeral" aria-hidden="true">
          {chapter.numeral}
        </p>
        <p className="kicker chapter-kicker">Chapter {chapter.number}</p>
        <h1 id="chapter-title" className="chapter-title">
          {chapter.title}
        </h1>
        <p className="chapter-epigraph">{chapter.epigraph}</p>
        <p className="chapter-time">{chapter.time}</p>
        <button type="button" ref={btn} className="btn btn-primary btn-begin" onClick={onBegin}>
          Begin <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
