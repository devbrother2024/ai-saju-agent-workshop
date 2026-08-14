# AI Saju Agent Workshop

기존 Express 백엔드에 Claude Messages API, Tool Calling과 Agent loop를 순서대로 추가하는 실습 프로젝트다. `main` 브랜치는 첫 Claude 응답을 구현하기 전의 starter 상태다.

## 0. 준비물

강의 시작 전에 아래가 설치되어 있어야 한다. 설치는 사전 개발환경 가이드를 따른다.

| 도구 | 용도 | 확인 |
|---|---|---|
| **bun** | 이 프로젝트의 패키지 매니저이자 런타임 | `bun --version` |
| Node.js | Claude Code 실행용 (이 프로젝트가 직접 쓰지는 않는다) | `node --version` |
| Git | 저장소 받기 | `git --version` |

## 1. 저장소 받기

```bash
git clone https://github.com/devbrother2024/ai-saju-agent-workshop.git
cd ai-saju-agent-workshop
```

## 2. 실행 준비

```bash
bun install
cp .env.example .env
bun run dev
```

브라우저에서 아래 주소를 연다.

- 애플리케이션: http://localhost:4173
- Health check: http://localhost:4173/health
- API 안내: http://localhost:4173/docs

Starter 화면은 정상 실행되지만 `POST /api/chat`은 아직 `501 AI_FEATURE_NOT_IMPLEMENTED`를 반환한다.

## 3. 첫 실습

[Prompt 01 · 첫 AI 응답 만들기](prompts/01-first-ai-response.md)를 열어 전체 내용을 Claude Code에 입력한다. 한 번에 같은 코드가 나오지 않아도 괜찮다. 브라우저에서 답이 나오도록 Claude Code와 대화하며 수정하는 과정까지가 실습이다.

Prompt 적용 후 `.env`에 강사가 안내한 API Key를 넣고 서버를 다시 실행한다.

```dotenv
PORT=4173
CLAUDE_MODEL=claude-haiku-4-5-20251001
ANTHROPIC_API_KEY=your-key
```

`.env`는 Git에 포함하지 않고 화면, Prompt, 로그에 값을 노출하지 않는다.

## 프로젝트 구조

```text
public/
  index.html        # 사주 질문 화면
  app.js            # 브라우저 요청과 응답 렌더링
  styles.css        # 화면 스타일
src/
  app.ts            # Express route와 정적 파일 제공
  config.ts         # 서버·Claude 환경 설정
  server.ts         # 애플리케이션 시작점
  fixtures/
    fictional-profiles.ts  # 교육용 합성 profile
```

정상 실습에서는 현재 브랜치에서 계속 작업한다. `checkpoint/first-ai-response` 브랜치는 강사의 비교·복구용이며 매 실습마다 전환하지 않는다.
