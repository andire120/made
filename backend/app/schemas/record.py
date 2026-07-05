from datetime import datetime

from pydantic import BaseModel


class ActivityRecordBase(BaseModel):
    title: str
    subject: str | None = None
    project_type: str | None = None
    role: str | None = None
    process: str | None = None
    result: str | None = None
    reflection: str | None = None
    keywords: str | None = None


class ActivityRecordCreate(ActivityRecordBase):
    pass


class ActivityRecordUpdate(ActivityRecordBase):
    title: str | None = None


class ActivityRecordOut(ActivityRecordBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
