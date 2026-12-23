import type { ClinicalNoteDraft } from "../types/note";

export const mockNote: ClinicalNoteDraft = {
  patientName: "Alex Morgan",
  consultationDate: "2025-12-18",
  status: "Draft",
  transcript: [
    "Clinician: What would you like included in today's visit record?",
    "Alex Morgan: My work schedule changed recently. I'd like that and the questions I brought with me reflected in the note.",
    "Clinician: I've recorded the details you shared. Is there anything in the summary you'd like corrected?",
    "Alex Morgan: No, that covers what I wanted to discuss.",
  ],
  soap: {
    subjective:
      "Alex Morgan describes a recent change in work schedule and asks that this be included in the visit record. No additional concerns are included in this fictional example.",
    objective:
      "Consultation transcript reviewed for this demonstration. No measurements or examination findings are supplied.",
    assessment:
      "Documentation summary only. This fictional prototype does not provide a clinical diagnosis.",
    plan:
      "Record the patient's stated questions and visit details. Follow-up details are not supplied in this example.",
  },
};
