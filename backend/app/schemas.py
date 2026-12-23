from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

ReviewStatus = Literal["Draft", "In Review", "Reviewed"]
RequiredText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class NoteFields(BaseModel):
    model_config = ConfigDict(extra="forbid")

    patient_name: RequiredText = Field(max_length=200)
    consultation_date: date
    transcript: RequiredText
    subjective: RequiredText
    objective: RequiredText
    assessment: RequiredText
    plan: RequiredText


class NoteCreate(NoteFields):
    status: ReviewStatus = "Draft"


class NoteUpdate(NoteFields):
    pass


class StatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: ReviewStatus


class NoteRead(NoteFields):
    id: int
    status: ReviewStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True, extra="forbid")
