# 잘먹고갑니다~(근육)

목적, 남는 시간, 장소만 고르면 AI가 오늘 할 운동 루틴을 세트·횟수까지 짜주는 웹 서비스입니다.

- 배포 URL: https://jal-meokgo-gamnida.vercel.app
- 서비스 기획서: `docs/서비스기획서.md`

## 1. 서비스 소개

헬스장은 다니는데 매번 "오늘 뭐 하지"를 고민하는 사람들을 위한 서비스입니다.
운동 목적(다이어트/근력/체력), 가능 시간, 장소(헬스장/홈트), 원하는 부위를 선택하면
AI가 오늘 바로 할 수 있는 루틴을 운동명 + 세트/횟수 + 팁 형태로 추천해줍니다.

## 2. 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | HTML / CSS / JavaScript (바닐라, 프레임워크 미사용) |
| 백엔드 | Python (Vercel Serverless Functions) |
| AI API | Google Gemini API (`gemini-3.6-flash`) |
| 배포 | Vercel + GitHub 연동 |

## 3. 프로젝트 구조

```
project/
├── index.html          메인 페이지
├── routine.html         루틴 추천 페이지 (AI 기능)
├── guide.html            운동 가이드 페이지
├── contact.html          문의하기 페이지
├── css/
│   └── style.css
├── js/
│   ├── main.js           공통 (모바일 네비게이션)
│   └── routine.js        루틴 추천 폼 로직 (fetch, 에러/로딩 처리)
├── api/
│   └── routine.py        Vercel Serverless Function - AI API 호출
├── requirements.txt      Python 패키지 목록
└── README.md
```

## 4. 로컬에서 실행하기

이 프로젝트는 Vercel CLI로 프론트엔드 + 서버리스 함수를 함께 로컬에서 실행할 수 있습니다.

```bash
# Vercel CLI 설치 (최초 1회)
npm install -g vercel

# 프로젝트 폴더에서
vercel dev
```

`vercel dev` 실행 후 안내되는 로컬 주소(예: http://localhost:3000)로 접속하면
정적 페이지와 `/api/routine` 엔드포인트가 함께 동작합니다.

## 5. 환경 변수 설정 방법

AI API 키는 코드에 절대 직접 작성하지 않고, **Vercel 환경 변수**로만 관리합니다.

### 로컬 개발 시
프로젝트 루트에 `.env` 파일을 만들고 아래처럼 작성합니다. (`.env`는 `.gitignore`에 포함되어 커밋되지 않습니다.)

```
GEMINI_API_KEY=AIza여기에-본인의-키
```

### Vercel 배포 시
1. Vercel 대시보드 → 프로젝트 선택 → **Settings → Environment Variables**
2. `Key`에 `GEMINI_API_KEY`, `Value`에 발급받은 키 입력
3. 적용 환경(Production / Preview / Development) 선택 후 저장
4. 이후 재배포(Redeploy)해야 변경된 환경 변수가 반영됩니다.

> ⚠️ API 키는 README, 스크린샷, 커밋 이력 등 어디에도 노출되지 않도록 주의합니다.
> 키 유출이 의심되면 즉시 Vercel/Google AI Studio 콘솔에서 폐기 후 재발급합니다.

## 6. 배포 방법 (Vercel)

1. GitHub 저장소를 생성하고 이 프로젝트를 push 합니다.
2. [vercel.com](https://vercel.com)에서 GitHub 저장소를 Import 합니다.
3. Framework Preset은 `Other`(정적 사이트)로 두고, 위 4번의 환경 변수를 등록합니다.
4. Deploy를 누르면 배포가 진행되고, 완료 후 발급된 URL로 접속해 동작을 확인합니다.
5. 코드 수정 후 GitHub에 push하면 Vercel이 자동으로 재배포합니다.

## 7. AI 기능 요약

| 항목 | 내용 |
|------|------|
| 입력 | 운동 목적, 가능 시간, 장소, (선택) 부위 |
| 출력 | 루틴 요약 + 운동명·세트/횟수·팁 리스트 |
| 실패 처리 | 빈 입력 안내 / API 오류(4xx·5xx) 안내 / 지연 시 타임아웃(20초) 안내 |
