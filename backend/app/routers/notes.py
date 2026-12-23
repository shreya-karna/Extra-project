from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ClinicalNote
from ..schemas import NoteCreate, NoteRead, NoteUpdate, StatusUpdate

router = APIRouter(prefix="/api/notes", tags=["notes"])


def get_note_or_404(note_id: int, db: Session) -> ClinicalNote:
    note = db.get(ClinicalNote, note_id)
    if note is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Clinical note with id {note_id} was not found.",
        )
    return note


@router.get("", response_model=list[NoteRead])
def list_notes(db: Session = Depends(get_db)) -> list[ClinicalNote]:
    return list(
        db.scalars(select(ClinicalNote).order_by(ClinicalNote.id)).all()
    )


@router.get("/{note_id}", response_model=NoteRead)
def read_note(note_id: int, db: Session = Depends(get_db)) -> ClinicalNote:
    return get_note_or_404(note_id, db)


@router.post(
    "",
    response_model=NoteRead,
    status_code=status.HTTP_201_CREATED,
)
def create_note(
    payload: NoteCreate,
    db: Session = Depends(get_db),
) -> ClinicalNote:
    note = ClinicalNote(**payload.model_dump())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.put("/{note_id}", response_model=NoteRead)
def update_note(
    note_id: int,
    payload: NoteUpdate,
    db: Session = Depends(get_db),
) -> ClinicalNote:
    note = get_note_or_404(note_id, db)
    for field, value in payload.model_dump().items():
        setattr(note, field, value)
    note.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(note)
    return note


@router.patch("/{note_id}/status", response_model=NoteRead)
def update_note_status(
    note_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
) -> ClinicalNote:
    note = get_note_or_404(note_id, db)
    note.status = payload.status
    note.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(note)
    return note
