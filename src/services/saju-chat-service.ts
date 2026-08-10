import type { AppConfig } from "../config.js";
import { fictionalProfiles } from "../fixtures/fictional-profiles.js";
import { ClaudeClient } from "../ai/claude-client.js";

const supportedTopics = new Set(["결혼운", "재물운", "자녀운", "직업운"]);

export type ChatRequest = {
  profileId: string;
  topic: string;
  question: string;
};

export type ChatResponse = {
  answer: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
};

export function parseChatRequest(input: unknown): ChatRequest | null {
  if (!input || typeof input !== "object") return null;

  const candidate = input as Record<string, unknown>;
  if (
    typeof candidate.profileId !== "string" ||
    typeof candidate.topic !== "string" ||
    typeof candidate.question !== "string"
  ) {
    return null;
  }

  const question = candidate.question.trim();
  if (!supportedTopics.has(candidate.topic) || question.length < 2 || question.length > 300) {
    return null;
  }

  return {
    profileId: candidate.profileId,
    topic: candidate.topic,
    question
  };
}

export function createSajuChatService(config: AppConfig) {
  if (!config.anthropicApiKey || !config.claudeModel) return null;

  const client = new ClaudeClient({
    apiKey: config.anthropicApiKey,
    model: config.claudeModel
  });

  return {
    async run(request: ChatRequest): Promise<ChatResponse> {
      const profile = fictionalProfiles.find((candidate) => candidate.id === request.profileId);
      if (!profile) throw new Error("FICTIONAL_PROFILE_NOT_FOUND");

      const system = `당신은 교육용 AI 사주 서비스의 대화 도우미입니다.
아래 정보는 모두 합성 데이터이며 실제 인물이 아닙니다.

이름: ${profile.displayName}
생년월일: ${profile.birthDate}
출생 시간: ${profile.birthTime}
기준 지역: ${profile.timezone}
질문 주제: ${request.topic}

한국어로 답하고, 미래를 확정적으로 예언하거나 중요한 의사결정을 지시하지 마세요.
답변은 '전체 흐름', '살펴볼 점', '한 줄 조언' 세 부분으로 나누고 500자 안쪽으로 작성하세요.`;

      const answer = await client.answer({ system, question: request.question });
      return { answer: answer.text, usage: answer.usage };
    }
  };
}

