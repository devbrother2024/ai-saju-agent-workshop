# Prompt 01 · 첫 AI 응답 만들기

이 프로젝트의 기존 구조를 먼저 살펴보고, 첫 AI 사주 응답 기능을 바로 구현해줘.

현재 서버와 브라우저 화면은 실행되지만 `POST /api/chat`은 아직 `501 AI_FEATURE_NOT_IMPLEMENTED`를 반환한다. `AGENTS.md`와 현재 프로젝트 구조를 확인한 뒤 필요한 파일을 직접 수정해줘.

## 구현 목표

- `POST /api/chat`에서 Anthropic Messages API를 호출한다.
- 요청은 `profileId`, `topic`, `question`을 받는다.
- `profileId`는 `src/fixtures/fictional-profiles.ts`의 합성 profile만 허용한다.
- 주제는 `결혼운`, `재물운`, `자녀운`, `직업운`만 허용한다.
- `@anthropic-ai/sdk`를 사용한다.
- `ANTHROPIC_API_KEY`와 `CLAUDE_MODEL`은 서버의 `.env`에서만 읽는다.
- 브라우저 코드는 이미 `/api/chat`을 호출하므로 현재 화면에서 답변이 보이도록 연결한다.
- 정상 응답은 아래 형태로 반환한다.

```json
{
  "answer": "Claude가 생성한 답변",
  "usage": {
    "inputTokens": 0,
    "outputTokens": 0
  }
}
```

## 답변 원칙

- 실제 예언이나 확정적인 미래로 표현하지 않는다.
- 합성 profile을 바탕으로 한 교육용 자기성찰 답변임을 전제로 한다.
- 한국어로 답한다.
- `전체 흐름`, `살펴볼 점`, `한 줄 조언` 세 부분으로 구성한다.
- 500자 안쪽으로 작성한다.

## 오류 처리

- 잘못된 요청은 `400 INVALID_CHAT_REQUEST`로 응답한다.
- 환경변수가 없으면 서버는 계속 실행하고 `/api/chat`에서 `503 CLAUDE_NOT_CONFIGURED`를 반환한다.
- Claude API 호출 실패는 `502 CLAUDE_REQUEST_FAILED`로 응답한다.
- API Key, 질문 원문, 모델 응답 원문을 서버 로그에 남기지 않는다.

기존 `/health`, `/docs`, `/api/profiles`와 정적 화면은 유지해줘. 아직 Tool Calling, Agent loop, MCP, RAG는 추가하지 마. 기존 작업을 reset하거나 브랜치를 변경하지 말고 필요한 파일을 직접 수정해줘. 구현이 끝나면 변경한 파일과 실행 방법만 간단히 알려줘.
