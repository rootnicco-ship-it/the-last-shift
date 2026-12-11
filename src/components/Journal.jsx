import Modal from './Modal.jsx';
import { CHAPTERS } from '../data/chapters.js';

/** A list of every decision made so far, grouped by chapter. */
export function JournalList({ entries }) {
  if (!entries.length) {
    return <p className="journal-empty">No decisions yet. The night is still young.</p>;
  }
  const groups = CHAPTERS.map((ch) => ({ ch, items: entries.filter((e) => e.chapter === ch.number) }));

  return (
    <div className="journal">
      {groups
        .filter((g) => g.items.length)
        .map(({ ch, items }) => (
          <section key={ch.number} className="journal-chapter">
            <h3 className="journal-chapter-title">
              <span className="kicker">Chapter {ch.numeral}</span> {ch.title}
            </h3>
            <ol className="journal-list">
              {items.map((e, i) => (
                <li key={`${e.sceneId}-${i}`} className={`journal-item ${e.event ? 'journal-item-red' : ''}`}>
                  <span className="journal-time">{e.time}</span>
                  <span className="journal-scene">{e.title}</span>
                  <span className="journal-note">{e.note}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
    </div>
  );
}

export default function Journal({ open, onClose, entries }) {
  return (
    <Modal open={open} onClose={onClose} title="Journal" className="modal-journal">
      <p className="modal-text muted">Every major decision you have made tonight.</p>
      <JournalList entries={entries} />
    </Modal>
  );
}
