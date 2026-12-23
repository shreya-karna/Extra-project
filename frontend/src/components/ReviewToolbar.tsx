import type { ChangeEvent } from "react";
import type { ReviewStatus } from "../types/note";

interface ReviewToolbarProps {
  status: ReviewStatus;
  feedback: string;
  hasUnsavedChanges: boolean;
  disabled: boolean;
  onStatusChange: (status: ReviewStatus) => void;
  onSaveDraft: () => void;
  onSaveChanges: () => void;
  onMarkReviewed: () => void;
}

const reviewStatuses: ReviewStatus[] = ["Draft", "In Review", "Reviewed"];

function isReviewStatus(value: string): value is ReviewStatus {
  return reviewStatuses.some((status) => status === value);
}

function ReviewToolbar({
  status,
  feedback,
  hasUnsavedChanges,
  disabled,
  onStatusChange,
  onSaveDraft,
  onSaveChanges,
  onMarkReviewed,
}: ReviewToolbarProps) {
  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = event.target.value;
    if (isReviewStatus(nextStatus)) {
      onStatusChange(nextStatus);
    }
  };

  return (
    <section className="review-toolbar" aria-label="Review workflow">
      <div className="review-toolbar__controls">
        <label className="status-select">
          <span>Status</span>
          <select
            value={status}
            disabled={disabled}
            onChange={handleStatusChange}
          >
            {reviewStatuses.map((reviewStatus) => (
              <option key={reviewStatus} value={reviewStatus}>
                {reviewStatus}
              </option>
            ))}
          </select>
        </label>

        <div className="review-actions">
          {status === "In Review" && hasUnsavedChanges && (
            <button
              className="button button--secondary"
              type="button"
              disabled={disabled}
              onClick={onSaveChanges}
            >
              Save Changes
            </button>
          )}
          <button
            className="button button--secondary"
            type="button"
            disabled={disabled}
            onClick={onSaveDraft}
          >
            Save Draft
          </button>
          <button
            className="button button--primary"
            type="button"
            disabled={disabled}
            onClick={onMarkReviewed}
          >
            Mark as Reviewed
          </button>
        </div>
      </div>
      <p className="workflow-feedback" aria-live="polite" role="status">
        {feedback ||
          (hasUnsavedChanges
            ? "Your edits are not saved yet."
            : "Your latest changes are saved in this session.")}
      </p>
    </section>
  );
}

export default ReviewToolbar;
