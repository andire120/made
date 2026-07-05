# 배포 가이드 (백엔드: GCP / DB: SQLite / 프론트: Vercel)

## 0. 준비물
- Google Cloud 계정 + 프로젝트 (`gcloud` CLI 설치되어 있으면 더 편함)
- Vercel 계정
- (선택) 실제 도메인. 없으면 `nip.io`로 무료 대체 가능 (아래 3번 참고)

---

## 1. GCP에 VM 만들기

```bash
gcloud compute instances create report-card-backend \
  --zone=asia-northeast3-a \
  --machine-type=e2-small \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --tags=http-server,https-server

gcloud compute firewall-rules create allow-http-https \
  --allow=tcp:80,tcp:443 \
  --target-tags=http-server,https-server
```

생성 후 **외부 IP 주소를 기록**해두세요 (`gcloud compute instances list`로 확인).

---

## 2. VM에 Docker 설치 + 프로젝트 업로드

```bash
# VM 접속
gcloud compute ssh report-card-backend --zone=asia-northeast3-a

# (VM 안에서) Docker 설치
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
exit   # 그룹 적용을 위해 재접속
gcloud compute ssh report-card-backend --zone=asia-northeast3-a
```

로컬에서 프로젝트를 VM으로 복사:

```bash
gcloud compute scp --recurse ./project report-card-backend:~/project --zone=asia-northeast3-a
```

---

## 3. HTTPS 도메인 정하기

- 도메인이 있다면: DNS A 레코드를 VM 외부 IP로 연결.
- 도메인이 없다면: `nip.io`를 그대로 쓰면 됩니다. 예를 들어 VM 외부 IP가 `34.123.45.67`이면
  **`34.123.45.67.nip.io`** 라는 주소가 자동으로 그 IP를 가리킵니다. 별도 DNS 설정이 필요 없고,
  Let's Encrypt 인증서 발급도 정상적으로 됩니다.

---

## 4. 환경설정 및 실행

VM 안에서:

```bash
cd ~/project/backend
cp .env.example .env
nano .env
```

`.env`에서 아래 항목들을 채웁니다.
```
DATABASE_URL=sqlite:////app/data/app.db
SECRET_KEY=<openssl rand -hex 32 로 만든 랜덤 값>
NVIDIA_API_KEY=본인 키
NVIDIA_MODEL=nvidia/llama-3.3-nemotron-super-49b-v1.5
```

`Caddyfile`의 `{DOMAIN}`을 실제 값으로 바꿉니다 (예: `34.123.45.67.nip.io`).

```bash
cd ~/project
docker compose -f docker-compose.prod.yml up -d --build
```

몇 초 후 `https://<도메인>/health` 로 접속해서 `{"status":"ok"}`가 뜨면 성공입니다.
(첫 실행 시 Caddy가 Let's Encrypt 인증서를 발급받는 데 10~30초 정도 걸릴 수 있습니다.)

---

## 5. Vercel에 프론트엔드 배포

1. Vercel 대시보드 → New Project → 이 프로젝트 저장소(GitHub 등) 선택
2. **Root Directory를 `frontend`로 지정** (모노레포이므로 필수)
3. Framework Preset: Vite (자동 감지됨)
4. Environment Variables 추가:
   ```
   VITE_API_BASE_URL = https://<도메인>/api/v1
   ```
5. Deploy 클릭

배포가 끝나면 Vercel이 준 `https://프로젝트명.vercel.app` 주소로 접속해 로그인/기록/생성까지 테스트해보세요.

---

## 6. (선택) CORS 좁히기

지금은 `backend/app/main.py`에서 `allow_origins=["*"]`로 모든 출처를 허용하고 있습니다.
운영 단계에서는 Vercel 주소만 허용하도록 좁히는 걸 권장합니다.

```python
allow_origins=["https://프로젝트명.vercel.app"],
```

---

## 참고 / 주의사항

- **SQLite는 파일 하나**이므로, 이 구성은 VM 인스턴스 1대에서만 동작합니다 (여러 대로 확장 불가).
  트래픽이 늘어나면 그때 Managed PostgreSQL로 전환하는 걸 권장합니다 (`DATABASE_URL`만 바꾸고
  `psycopg2-binary` 설치하면 됩니다).
- `app.db` 파일은 Docker volume(`sqlite_data`)에 저장되므로, `docker compose down` 후
  다시 `up` 해도 데이터가 유지됩니다. 다만 볼륨 자체를 삭제(`docker volume rm`)하면 데이터가 사라지니
  주의하세요. 주기적으로 `docker cp` 등으로 백업해두는 것을 추천합니다.
- VM을 끄고 다시 시작해도 컨테이너는 `restart: unless-stopped` 설정 덕분에 자동으로 다시 뜹니다.
