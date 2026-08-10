# Workshop Development Guide

- 이 저장소는 Node.js, TypeScript, Express 기반의 교육용 AI 사주 애플리케이션이다.
- 기존 `/health`, `/docs`와 정적 화면을 유지하면서 기능을 추가한다.
- `ANTHROPIC_API_KEY`는 서버 환경변수에서만 읽고 응답, 로그, 브라우저 코드에 노출하지 않는다.
- 모든 사주 profile은 `src/fixtures/fictional-profiles.ts`의 합성 데이터만 사용한다.
- 첫 실습 범위는 Anthropic Messages API를 사용하는 prompt-only 응답이다.
- 첫 실습에서 Tool Calling, Agent loop, MCP, RAG는 추가하지 않는다.
- 기존 작업을 reset하거나 다른 브랜치로 전환하지 않는다.

