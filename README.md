# 생기부메이트 (생기부 작성 보조 서비스)

모바일 웹 기반으로, 학생이 활동 기록(수행평가/프로젝트/동아리 등)을 입력하면
NVIDIA **Llama-3.1-Nemotron-70B-Instruct** 모델(NVIDIA NIM, OpenAI 호환 API)을 이용해
생기부 서술형 문장을 자동 생성해주는 서비스입니다.

```
project-root/
├─ backend/   FastAPI 서버 (인증, 활동기록 CRUD, 생기부 생성 API)
└─ frontend/  React(Vite) 모바일 웹 UI
```

## 1. 백엔드 실행

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # .env를 만들고 값 채우기
# NVIDIA_API_KEY=본인의 NVIDIA NIM API 키를 입력하세요 (https://build.nvidia.com)

uvicorn app.main:app --reload --port 8000
```

- 기본 DB는 `sqlite:///./app.db` (파일 하나로 바로 동작).
- PostgreSQL을 쓰려면 `.env`의 `DATABASE_URL`을 postgres 접속 문자열로 바꾸면 됩니다.
  (예: `postgresql+psycopg2://user:password@localhost:5432/dbname`, `psycopg2-binary` 패키지 추가 설치 필요)
- 서버가 뜨면 `http://localhost:8000/docs`에서 Swagger로 API를 바로 테스트할 수 있습니다.

## 2. 프론트엔드 실행

```bash
cd frontend
npm install
cp .env.example .env    # 필요 시 VITE_API_BASE_URL 수정
npm run dev
```

- 기본적으로 `/api`로 온 요청은 `vite.config.js`의 프록시 설정을 통해
  `http://localhost:8000`(백엔드)으로 전달됩니다.
- 개발 서버 접속: `http://localhost:5173`

## 3. Docker로 한 번에 실행 (선택)

```bash
docker compose up --build
```

## 4. 폴더 구조

```
backend/
├─ app/
│  ├─ api/v1/          # auth, records, generate 라우터
│  ├─ core/             # 설정, 보안(JWT/해시), NVIDIA NIM 클라이언트
│  ├─ db/                # SQLAlchemy Base, Session, Models
│  ├─ schemas/           # Pydantic 요청/응답 스키마
│  ├─ crud/              # DB 접근 로직
│  ├─ services/          # 프롬프트 조립, 생성 서비스
│  ├─ dependencies.py    # 인증 의존성 (get_current_user)
│  └─ main.py            # FastAPI 앱 엔트리포인트
└─ requirements.txt

frontend/
├─ src/
│  ├─ pages/             # Login, Signup, RecordList, RecordForm, Generate
│  ├─ components/        # TopBar 등 공통 컴포넌트
│  ├─ services/api.js    # fetch 기반 API 클라이언트 (토큰 갱신 포함)
│  ├─ store/AuthContext.jsx
│  └─ App.jsx / main.jsx
└─ package.json
```

## 5. 주요 API

| Method | Path | 설명 |
|---|---|---|
| POST | /api/v1/auth/signup | 회원가입 |
| POST | /api/v1/auth/login | 로그인 (access/refresh 토큰 발급) |
| POST | /api/v1/auth/refresh | 토큰 재발급 |
| POST | /api/v1/auth/logout | 로그아웃 (클라이언트 토큰 삭제) |
| GET/POST | /api/v1/records | 활동 기록 목록 조회 / 생성 |
| GET/PUT/DELETE | /api/v1/records/{id} | 활동 기록 단건 조회/수정/삭제 |
| POST | /api/v1/generate/report-card | 선택한 활동 기록으로 생기부 문장 생성 |

## 6. 참고

- AI 모델 연동은 `app/core/model_client.py`에서 NVIDIA NIM의 OpenAI 호환
  `chat/completions` 엔드포인트를 호출하는 방식으로 구현되어 있습니다.
  다른 모델/공급자로 바꾸고 싶다면 이 파일만 수정하면 됩니다.
- 생성 시 "입력된 사실만 바탕으로 작성, 과장 금지" 원칙을 시스템 프롬프트와
  `app/services/prompt.py`의 지침에 반영해두었습니다.
