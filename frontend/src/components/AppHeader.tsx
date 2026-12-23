import type { ReviewStatus } from "../types/note";

interface AppHeaderProps {
  patientName: string;
  consultationDate: string;
  status: ReviewStatus;
}

function AppHeader({
  patientName,
  consultationDate,
  status,
}: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            C
          </span>
          <div>
            <p className="brand__name">Clinical Note Workspace</p>
            <p className="brand__subtitle">Clinical Documentation Review</p>
          </div>
        </div>

        <div className="patient-summary" aria-label="Consultation details">
          <div className="patient-summary__identity">
            <span className="patient-avatar" aria-hidden="true">
              AM
            </span>
            <div>
              <p className="patient-summary__label">Fictional patient</p>
              <p className="patient-summary__name">{patientName}</p>
            </div>
          </div>
          <div className="patient-summary__date">
            <p className="patient-summary__label">Consultation date</p>
            <p>{formatConsultationDate(consultationDate)}</p>
          </div>
          <div className="patient-summary__status">
            <p className="patient-summary__label">Review status</p>
            <span className={`status-badge status-badge--${statusClass(status)}`}>
              <span className="status-badge__dot" aria-hidden="true" />
              {status}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

function formatConsultationDate(value: string): string {
  if (!value) {
    return "—";
  }

  const parsedDate = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(parsedDate);
}

function statusClass(status: ReviewStatus): string {
  return status.toLowerCase().replace(" ", "-");
}

export default AppHeader;
