import { useCallback, useEffect, useState } from "react";
import AppHeader from "./components/AppHeader";
import ConsultationTranscript from "./components/ConsultationTranscript";
import NoteSelector from "./components/NoteSelector";
import ReviewToolbar from "./components/ReviewToolbar";
import SoapEditor from "./components/SoapEditor";
import {
  ApiError,
  createNote,
  getNote,
  listNotes,
  toClinicalNote,
  toNoteSummary,
  updateNote,
  updateNoteStatus,
} from "./api/notes";
import type {
  ApiClinicalNote,
  ClinicalNote,
  NoteSummary,
  ReviewStatus,
} from "./types/note";

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Could not reach the API. Check that the FastAPI server is running at http://127.0.0.1:8000.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred. Please try again.";
}

function hasContentChanges(
  note: ClinicalNote,
  savedNote: ClinicalNote,
): boolean {
  return (
    note.patientName !== savedNote.patientName ||
    note.consultationDate !== savedNote.consultationDate ||
    note.transcript.join("\n") !== savedNote.transcript.join("\n") ||
    JSON.stringify(note.soap) !== JSON.stringify(savedNote.soap)
  );
}

function updateSummary(
  summaries: NoteSummary[],
  note: ApiClinicalNote,
): NoteSummary[] {
  return summaries.map((summary) =>
    summary.id === note.id ? toNoteSummary(note) : summary,
  );
}

function App() {
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [note, setNote] = useState<ClinicalNote | null>(null);
  const [savedNote, setSavedNote] = useState<ClinicalNote | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNote, setIsLoadingNote] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const hasUnsavedChanges =
    note !== null &&
    savedNote !== null &&
    JSON.stringify(note) !== JSON.stringify(savedNote);

  const loadNotes = useCallback(async (preferredNoteId?: number) => {
    setIsLoading(true);
    setLoadError("");
    setError("");

    try {
      const apiNotes = await listNotes();
      const summaries = apiNotes.map(toNoteSummary);
      setNotes(summaries);

      const noteId =
        preferredNoteId !== undefined &&
        summaries.some((summary) => summary.id === preferredNoteId)
          ? preferredNoteId
          : summaries[0]?.id;

      if (noteId === undefined) {
        setNote(null);
        setSavedNote(null);
        return;
      }

      const selectedNote = toClinicalNote(await getNote(noteId));
      setNote(selectedNote);
      setSavedNote(selectedNote);
    } catch (requestError) {
      setLoadError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "You have unsaved changes.";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const updateNoteInState = (updatedNote: ClinicalNote) => {
    setNote(updatedNote);
    setFeedback("");
    setError("");
  };

  const handleSelectNote = async (noteId: number) => {
    if (note?.id === noteId) {
      return;
    }
    if (
      hasUnsavedChanges &&
      !window.confirm("You have unsaved changes. Discard them and open another note?")
    ) {
      return;
    }

    setIsLoadingNote(true);
    setError("");
    setFeedback("");
    try {
      const selectedNote = toClinicalNote(await getNote(noteId));
      setNote(selectedNote);
      setSavedNote(selectedNote);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoadingNote(false);
    }
  };

  const handleCreateNote = async () => {
    if (
      hasUnsavedChanges &&
      !window.confirm("You have unsaved changes. Discard them and create a new note?")
    ) {
      return;
    }

    setIsCreating(true);
    setError("");
    setFeedback("");
    try {
      const createdNote = await createNote();
      const selectedNote = toClinicalNote(createdNote);
      setNotes((currentNotes) => [
        toNoteSummary(createdNote),
        ...currentNotes,
      ]);
      setNote(selectedNote);
      setSavedNote(selectedNote);
      setFeedback("New fictional demo note created.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsCreating(false);
    }
  };

  const persistNote = async (
    targetStatus: ReviewStatus,
    successMessage: string,
  ) => {
    if (!note || !savedNote) {
      return;
    }

    setIsSaving(true);
    setError("");
    setFeedback("");
    let contentWasSaved = false;
    let latestSavedNote = savedNote;

    try {
      if (hasContentChanges(note, savedNote)) {
        const updatedApiNote = await updateNote(note);
        latestSavedNote = toClinicalNote(updatedApiNote);
        contentWasSaved = true;
        setSavedNote(latestSavedNote);
        setNote({ ...latestSavedNote, status: targetStatus });
        setNotes((currentNotes) => updateSummary(currentNotes, updatedApiNote));
      }

      if (latestSavedNote.status !== targetStatus) {
        const updatedApiNote = await updateNoteStatus(note.id, targetStatus);
        latestSavedNote = toClinicalNote(updatedApiNote);
        setNotes((currentNotes) => updateSummary(currentNotes, updatedApiNote));
      }

      setNote(latestSavedNote);
      setSavedNote(latestSavedNote);
      setFeedback(successMessage);
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(
        contentWasSaved
          ? `Note content was saved, but the status update failed: ${message}`
          : message,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const appHeaderStatus = note?.status ?? "Draft";

  return (
    <div className="app-shell">
      <AppHeader
        patientName={note?.patientName ?? "No note selected"}
        consultationDate={note?.consultationDate ?? ""}
        status={appHeaderStatus}
      />

      <main className="workspace">
        <div className="page-heading">
          <div>
            <p className="eyebrow">Encounter documentation</p>
            <h2>Review clinical note</h2>
          </div>
          <div className="page-heading__actions">
            <NoteSelector
              notes={notes}
              selectedNoteId={note?.id ?? null}
              disabled={isLoading || isLoadingNote || isSaving}
              isCreating={isCreating}
              onSelect={(noteId) => void handleSelectNote(noteId)}
              onCreate={() => void handleCreateNote()}
            />
            {note && (
              <p
                className={`save-indicator${hasUnsavedChanges ? " is-unsaved" : ""}`}
                aria-live="polite"
              >
                <span className="save-indicator__dot" aria-hidden="true" />
                {hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}
              </p>
            )}
          </div>
        </div>

        {loadError && (
          <div className="api-message api-message--error" role="alert">
            <span>{loadError}</span>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => void loadNotes()}
            >
              Retry
            </button>
          </div>
        )}

        {error && (
          <div className="api-message api-message--error" role="alert">
            <span>{error}</span>
            <button
              className="message-dismiss"
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="state-panel" role="status">
            Loading clinical notes...
          </div>
        ) : !note ? (
          <section className="panel empty-state">
            <h3>No saved notes yet</h3>
            <p>
              Create a fictional demo note to begin reviewing documentation.
              The note will be saved by the API.
            </p>
            <button
              className="button button--primary"
              type="button"
              disabled={isCreating}
              onClick={() => void handleCreateNote()}
            >
              {isCreating ? "Creating..." : "Create demo note"}
            </button>
          </section>
        ) : (
          <>
            {isLoadingNote && (
              <div className="state-panel state-panel--compact" role="status">
                Loading selected note...
              </div>
            )}
            <ReviewToolbar
              status={note.status}
              feedback={
                isSaving ? "Saving changes to the server..." : feedback
              }
              hasUnsavedChanges={hasUnsavedChanges}
              disabled={isSaving || isLoadingNote || isCreating}
              onStatusChange={(status) =>
                updateNoteInState({ ...note, status })
              }
              onSaveDraft={() =>
                void persistNote("Draft", "Draft saved to the server.")
              }
              onSaveChanges={() =>
                void persistNote(
                  note.status,
                  `Changes saved as ${note.status}.`,
                )
              }
              onMarkReviewed={() =>
                void persistNote("Reviewed", "Note marked as reviewed.")
              }
            />

            <div className="workspace-grid">
              <ConsultationTranscript transcript={note.transcript} />
              <SoapEditor
                soap={note.soap}
                disabled={isSaving || isLoadingNote}
                onChange={(soap) => updateNoteInState({ ...note, soap })}
              />
            </div>
          </>
        )}

        <p className="fictional-notice">
          Fictional demonstration content only. Do not enter real patient
          information.
        </p>
      </main>
    </div>
  );
}

export default App;
