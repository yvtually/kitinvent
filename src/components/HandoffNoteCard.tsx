import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { HandoffNote } from '../types/petCare';

interface HandoffNoteCardProps {
  note: HandoffNote;
  onSave: (text: string) => void;
}

export function HandoffNoteCard({ note, onSave }: HandoffNoteCardProps) {
  const [draft, setDraft] = useState(note.text);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraft(note.text);
  }, [note.text]);

  const isDirty = draft.trim() !== note.text.trim();

  const handleSave = () => {
    onSave(draft);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <section aria-labelledby="handoff-note-heading" className="space-y-3">
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <h2
          id="handoff-note-heading"
          className="text-base font-bold tracking-[0.14em] text-ink uppercase"
        >
          Daily Handoff Note
        </h2>
        <span className="font-mono text-xs text-ink-muted">
          {isDirty ? 'Unsaved changes' : justSaved ? 'Saved' : 'Shared Log'}
        </span>
      </div>

      <div className="ac-card bg-cream p-4">
        <label htmlFor="handoff-textarea" className="sr-only">
          Shared caretaker handoff note
        </label>
        <textarea
          id="handoff-textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder="Leave a shift note for the next caretaker (e.g., Ate half of 9am food, drank plenty of water)..."
          className="w-full resize-y border-2 border-ink bg-sand/75 p-3 font-mono text-sm text-ink placeholder:text-ink-muted/75"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-ink-muted">
            {note.updatedBy ? (
              <>
                Last note by <strong className="text-ink">{note.updatedBy}</strong>{' '}
                · {note.updatedAt}
              </>
            ) : (
              'No handoff note posted yet.'
            )}
          </p>

          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty}
            className="ac-btn inline-flex min-h-[42px] items-center gap-1.5 bg-terracotta px-4 py-2 text-xs font-bold tracking-[0.12em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#b55c40]"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Note
          </button>
        </div>
      </div>
    </section>
  );
}
