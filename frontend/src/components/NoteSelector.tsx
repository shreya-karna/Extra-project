import type { NoteSummary } from "../types/note";

interface NoteSelectorProps {
  notes: NoteSummary[];
  selectedNoteId: number | null;
  disabled: boolean;
  isCreating: boolean;
  onSelect: (noteId: number) => void;
  onCreate: () => void;
}

function NoteSelector({
  notes,
  selectedNoteId,
  disabled,
  isCreating,
  onSelect,
  onCreate,
}: NoteSelectorProps) {
  return (
    <div className="note-navigation">
      <label className="note-select">
        <span>Note</span>
        <select
          aria-label="Select clinical note"
          value={selectedNoteId === null ? "" : String(selectedNoteId)}
          disabled={disabled || notes.length === 0}
          onChange={(event) => {
            const noteId = Number(event.target.value);
            if (Number.isInteger(noteId) && noteId > 0) {
              onSelect(noteId);
            }
          }}
        >
          {notes.length === 0 ? (
            <option value="">No saved notes</option>
          ) : (
            notes.map((note) => (
              <option key={note.id} value={note.id}>
                {note.patientName} · {note.consultationDate}
              </option>
            ))
          )}
        </select>
      </label>
      <button
        className="button button--secondary"
        type="button"
        disabled={disabled}
        onClick={onCreate}
      >
        {isCreating ? "Creating..." : "New demo note"}
      </button>
    </div>
  );
}

export default NoteSelector;
