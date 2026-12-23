import { mockNote } from "../data/mockNote";
import type {
  ApiClinicalNote,
  ClinicalNote,
  ClinicalNoteDraft,
  NoteContentPayload,
  NoteSummary,
  ReviewStatus,
} from "../types/note";

const API_BASE_URL = "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function formatError(responseBody: unknown, statusCode: number): string {
  if (!isRecord(responseBody) || !("detail" in responseBody)) {
    return `The server returned an error (${statusCode}).`;
  }

  const { detail } = responseBody;
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (!isRecord(item) || typeof item.msg !== "string") {
          return "";
        }
        const location = Array.isArray(item.loc)
          ? item.loc.filter(
              (part): part is string | number =>
                typeof part === "string" || typeof part === "number",
            )
          : [];
        return `${location.slice(1).join(".") || "Request"}: ${item.msg}`;
      })
      .filter(Boolean)
      .join(" ");
  }

  return `The server returned an error (${statusCode}).`;
}

async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    const responseBody: unknown = await response.json().catch(() => null);
    throw new ApiError(formatError(responseBody, response.status), response.status);
  }

  return (await response.json()) as T;
}

export function listNotes(): Promise<ApiClinicalNote[]> {
  return request<ApiClinicalNote[]>("/api/notes");
}

export function getNote(noteId: number): Promise<ApiClinicalNote> {
  return request<ApiClinicalNote>(`/api/notes/${noteId}`);
}

export function createNote(
  note: ClinicalNoteDraft = mockNote,
): Promise<ApiClinicalNote> {
  return request<ApiClinicalNote>(
    "/api/notes",
    "POST",
    toNoteContentPayload(note),
  );
}

export function updateNote(
  note: ClinicalNote,
): Promise<ApiClinicalNote> {
  return request<ApiClinicalNote>(
    `/api/notes/${note.id}`,
    "PUT",
    toNoteContentPayload(note),
  );
}

export function updateNoteStatus(
  noteId: number,
  status: ReviewStatus,
): Promise<ApiClinicalNote> {
  return request<ApiClinicalNote>(
    `/api/notes/${noteId}/status`,
    "PATCH",
    { status },
  );
}

export function toClinicalNote(note: ApiClinicalNote): ClinicalNote {
  return {
    id: note.id,
    patientName: note.patient_name,
    consultationDate: note.consultation_date,
    transcript: note.transcript.split(/\r?\n/),
    soap: {
      subjective: note.subjective,
      objective: note.objective,
      assessment: note.assessment,
      plan: note.plan,
    },
    status: note.status,
  };
}

export function toNoteSummary(note: ApiClinicalNote): NoteSummary {
  return {
    id: note.id,
    patientName: note.patient_name,
    consultationDate: note.consultation_date,
  };
}

function toNoteContentPayload(
  note: ClinicalNote | ClinicalNoteDraft,
): NoteContentPayload {
  return {
    patient_name: note.patientName,
    consultation_date: note.consultationDate,
    transcript: note.transcript.join("\n"),
    subjective: note.soap.subjective,
    objective: note.soap.objective,
    assessment: note.soap.assessment,
    plan: note.soap.plan,
  };
}
