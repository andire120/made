from sqlalchemy.orm import Session

from app.db.models import GenerationLog


def create_generation_log(
    db: Session,
    user_id: int,
    record_ids: list[int],
    prompt_text: str,
    generated_text: str,
    model_name: str,
) -> GenerationLog:
    log = GenerationLog(
        user_id=user_id,
        record_ids=",".join(str(i) for i in record_ids),
        prompt_text=prompt_text,
        generated_text=generated_text,
        model_name=model_name,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
