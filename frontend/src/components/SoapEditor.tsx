import SoapField from "./SoapField";
import type { SoapNote } from "../types/note";

interface SoapEditorProps {
  soap: SoapNote;
  disabled: boolean;
  onChange: (soap: SoapNote) => void;
}

const fields: {
  key: keyof SoapNote;
  label: string;
  description: string;
}[] = [
  {
    key: "subjective",
    label: "Subjective",
    description: "What the patient shared during the consultation.",
  },
  {
    key: "objective",
    label: "Objective",
    description: "Observations or information recorded for this visit.",
  },
  {
    key: "assessment",
    label: "Assessment",
    description: "Summary of the information documented.",
  },
  {
    key: "plan",
    label: "Plan",
    description: "Follow-up details or next steps documented for the visit.",
  },
];

function SoapEditor({ soap, disabled, onChange }: SoapEditorProps) {
  const updateField = (field: keyof SoapNote, value: string) => {
    onChange({ ...soap, [field]: value });
  };

  return (
    <section className="panel soap-panel" aria-labelledby="soap-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Clinical documentation</p>
          <h3 id="soap-title">SOAP note</h3>
        </div>
        <span className="panel-icon soap-icon" aria-hidden="true">
          S
        </span>
      </div>
      <p className="panel-description">
        Review and edit each section. Changes are kept in this browser session.
      </p>
      <div className="soap-fields">
        {fields.map((field) => (
          <SoapField
            key={field.key}
            id={`soap-${field.key}`}
            label={field.label}
            description={field.description}
            value={soap[field.key]}
            disabled={disabled}
            onChange={(value) => updateField(field.key, value)}
          />
        ))}
      </div>
    </section>
  );
}

export default SoapEditor;
