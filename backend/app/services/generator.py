from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.model_client import generate_completion
from app.crud.generation import create_generation_log
from app.crud.record import get_records_by_ids
from app.db.models import GenerationLog
from app.schemas.generate import GenerateRequest
from app.services.prompt import build_report_card_prompt


async def generate_report_card(
    db: Session, user_id: int, req: GenerateRequest
) -> GenerationLog:
    records = get_records_by_ids(db, user_id, req.record_ids)
    if not records:
        raise ValueError("선택된 활동 기록을 찾을 수 없습니다.")

    prompt = build_report_card_prompt(records, req.style, req.max_length)
    generated_text = await generate_completion(prompt, max_tokens=min(req.max_length, 1000))

    return create_generation_log(
        db,
        user_id=user_id,
        record_ids=req.record_ids,
        prompt_text=prompt,
        generated_text=generated_text,
        model_name=settings.nvidia_model,
    )
