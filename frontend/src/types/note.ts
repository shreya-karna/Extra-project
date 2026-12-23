export type ReviewStatus = "Draft" | "In Review" | "Reviewed";

export interface SoapNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface ClinicalNote {
  id: number;
  patientName: string;
  // Keep the API's ISO date so saves can send it back without parsing display text.
  consultationDate: string;
  transcript: string[];
  soap: SoapNote;
  status: ReviewStatus;
}

export type ClinicalNoteDraft = Omit<ClinicalNote, "id">;

export interface NoteSummary {
  id: number;
  patientName: string;
  consultationDate: string;
}

export interface ApiClinicalNote {
  id: number;
  patient_name: string;
  consultation_date: string;
  transcript: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface NoteContentPayload {
  patient_name: string;
  consultation_date: string;
  transcript: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}
