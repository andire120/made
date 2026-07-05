from sqlalchemy.orm import Session

from app.db.models import ActivityRecord
from app.schemas.record import ActivityRecordCreate, ActivityRecordUpdate


def create_record(db: Session, user_id: int, data: ActivityRecordCreate) -> ActivityRecord:
    record = ActivityRecord(user_id=user_id, **data.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def list_records(db: Session, user_id: int) -> list[ActivityRecord]:
    return (
        db.query(ActivityRecord)
        .filter(ActivityRecord.user_id == user_id)
        .order_by(ActivityRecord.created_at.desc())
        .all()
    )


def get_record(db: Session, user_id: int, record_id: int) -> ActivityRecord | None:
    return (
        db.query(ActivityRecord)
        .filter(ActivityRecord.user_id == user_id, ActivityRecord.id == record_id)
        .first()
    )


def get_records_by_ids(db: Session, user_id: int, record_ids: list[int]) -> list[ActivityRecord]:
    return (
        db.query(ActivityRecord)
        .filter(ActivityRecord.user_id == user_id, ActivityRecord.id.in_(record_ids))
        .all()
    )


def update_record(
    db: Session, record: ActivityRecord, data: ActivityRecordUpdate
) -> ActivityRecord:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(record, field, value)
    db.commit()
    db.refresh(record)
    return record


def delete_record(db: Session, record: ActivityRecord) -> None:
    db.delete(record)
    db.commit()
