import httpx

from app.core.config import settings


async def generate_completion(prompt: str, max_tokens: int = 600, temperature: float = 0.5) -> str:
    """NVIDIA NIM(OpenAI 호환) 엔드포인트로 Llama-3.1-Nemotron-70B-Instruct 모델을 호출한다."""
    if not settings.nvidia_api_key:
        raise RuntimeError("NVIDIA_API_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.")

    url = f"{settings.nvidia_base_url}/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.nvidia_api_key}",
        "Content-Type": "application/json",
    }
    body = {
        "model": settings.nvidia_model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "너는 한국 고등학교 교사가 학교생활기록부(생기부)를 작성하는 것을 돕는 보조자다. "
                    "입력된 사실만 바탕으로 간결하고 담백한 서술체 문장을 작성하고, "
                    "사실을 과장하거나 없는 내용을 지어내지 않는다."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "max_tokens": max_tokens,
        "temperature": temperature,
    }

    async with httpx.AsyncClient(timeout=httpx.Timeout(180.0, connect=15.0)) as client:
        resp = await client.post(url, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()

    return data["choices"][0]["message"]["content"].strip()
