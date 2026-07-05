from app.db.models import ActivityRecord

STYLE_GUIDE = {
    "표준": "800bytes 내외 분량으로, 학교생활기록부에 흔히 쓰이는 담백하고 간결한 문어체로 작성한다.",
    "간결": "2~3문장 이내로 핵심만 짧게 요약한다.",
    "상세": "활동의 과정과 배운 점이 잘 드러나도록 다소 길게, 500자 내외로 작성한다.",
}


def build_report_card_prompt(records: list[ActivityRecord], style: str, max_length: int) -> str:
    style_instruction = STYLE_GUIDE.get(style, STYLE_GUIDE["표준"])

    activities_text = []
    for r in records:
        lines = [f"- 활동명: {r.title}"]
        if r.subject:
            lines.append(f"  교과/과목: {r.subject}")
        if r.project_type:
            lines.append(f"  유형: {r.project_type}")
        if r.role:
            lines.append(f"  맡은 역할: {r.role}")
        if r.process:
            lines.append(f"  수행 과정: {r.process}")
        if r.result:
            lines.append(f"  성과/결과: {r.result}")
        if r.reflection:
            lines.append(f"  느낀점/배운점: {r.reflection}")
        if r.keywords:
            lines.append(f"  키워드: {r.keywords}")
        activities_text.append("\n".join(lines))

    joined = "\n\n".join(activities_text)

    return (
        "아래는 학생이 직접 입력한 활동 기록이다. 이 사실만을 바탕으로 학교생활기록부(생기부) 서술형 문장을 작성하라.\n\n"
        f"[작성 지침]\n"
        f"- {style_instruction}\n"
        "- 입력되지 않은 사실은 절대로 만들어내지 않는다.\n"
        "- 과장된 표현이나 근거 없는 평가를 넣지 않는다.\n"
        "- 학생을 주어로 하되 문장 끝은 '~함', '~하였음' 과 같은 명사형 종결 어미를 사용한다.\n"
        f"- 전체 분량은 최대 {max_length}자 이내로 한다.\n\n"
        f"[활동 기록]\n{joined}\n\n"
        "위 지침에 따라 생기부 문장을 작성하라."
    )
