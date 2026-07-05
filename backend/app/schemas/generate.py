from datetime import datetime

from pydantic import BaseModel


class GenerateRequest(BaseModel):
    record_ids: list[int]
    style: str = "표준"  # 표준 / 간결 / 상세
    max_length: int = 400


class GenerateResponse(BaseModel):
    id: int
    generated_text: str
    model_name: str
    created_at: datetime

    class Config:
        from_attributes = True
