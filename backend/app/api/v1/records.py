from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.crud.record import (
    create_record,
    delete_record,
    get_record,
    list_records,
    update_record,
)
from app.db.models import User
from app.db.session import get_db
from app.dependencies import get_current_user
from app.schemas.record import ActivityRecordCreate, ActivityRecordOut, ActivityRecordUpdate

router = APIRouter(prefix="/records", tags=["records"])


@router.get("", response_model=list[ActivityRecordOut])
def get_records(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_records(db, user.id)


@router.post("", response_model=ActivityRecordOut)
def post_record(
    data: ActivityRecordCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return create_record(db, user.id, data)


@router.get("/{record_id}", response_model=ActivityRecordOut)
def get_one_record(
    record_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    record = get_record(db, user.id, record_id)
    if not record:
        raise HTTPException(status_code=404, detail="기록을 찾을 수 없습니다.")
    return record


@router.put("/{record_id}", response_model=ActivityRecordOut)
def put_record(
    record_id: int,
    data: ActivityRecordUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    record = get_record(db, user.id, record_id)
    if not record:
        raise HTTPException(status_code=404, detail="기록을 찾을 수 없습니다.")
    return update_record(db, record, data)


@router.delete("/{record_id}")
def delete_one_record(
    record_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    record = get_record(db, user.id, record_id)
    if not record:
        raise HTTPException(status_code=404, detail="기록을 찾을 수 없습니다.")
    delete_record(db, record)
    return {"detail": "삭제되었습니다."}
