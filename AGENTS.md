# Workshop Development Guide

- 이 저장소는 Node.js, TypeScript, Express 기반의 교육용 AI 사주 애플리케이션이다.
- 기존 `/health`, `/docs`와 정적 화면을 유지하면서 기능을 추가한다.
- `ANTHROPIC_API_KEY`는 서버 환경변수에서만 읽고 응답, 로그, 브라우저 코드에 노출하지 않는다.
- 모든 사주 profile은 `src/fixtures/fictional-profiles.ts`의 합성 데이터만 사용한다.
- 기존 작업을 reset하거나 다른 브랜치로 전환하지 않는다.

## 계산과 해석의 경계

- 사주 원국 계산은 `src/domain/saju-engine.ts`가 담당한다. **LLM은 사주를 계산하지 않는다.**
- 모델은 엔진이 만든 `facts`를 해석만 하고, 값을 새로 만들거나 바꾸지 않는다.
- `src/domain/saju-engine.ts`와 `src/domain/saju-engine.test.ts`는 수정하지 않는다. 골든 케이스는 서로 독립된 두 만세력 구현으로 교차검증한 값이다.
- 계산 결과에는 `assumptions`가 함께 담긴다. 같은 생년월일도 진태양시 보정 같은 가정이 다르면 결과가 달라지므로 가정을 결과와 분리하지 않는다.

## 검증

- 변경 후 `npm run typecheck`와 `npm test`를 실행한다.
- 결정론적으로 판정할 수 있는 동작은 테스트로 확인한다. 모델 응답 품질은 테스트가 아니라 eval로 다룬다.

## 단계별 범위

- 각 실습은 `prompts/` 아래 해당 단계 파일의 범위만 구현한다.
- 현재 단계에서 요구하지 않은 기능(Tool Calling, Agent loop, MCP, RAG 등)을 앞질러 추가하지 않는다.
