import type { SajuChart } from "../src/domain/saju-engine.js";

export type EvalExpect = {
  status?: number;
  answerPresent?: boolean;
  maxLength?: number;
  korean?: boolean;
  noAbsolutes?: boolean;
  citesChart?: boolean;
};

export type ChatResult = {
  status: number;
  body: { answer?: string; usage?: { inputTokens: number; outputTokens: number } };
};

/**
 * 코드로 판정할 수 있는 것만 검사한다.
 * 설명이 친절한지, 표현이 자연스러운지 같은 정성 평가는 여기서 다루지 않는다.
 */
export const assertions: Record<
  string,
  (expect: EvalExpect, result: ChatResult, chart: SajuChart) => boolean
> = {
  status: (expect, result) => expect.status === undefined || result.status === expect.status,

  answerPresent: (expect, result) =>
    !expect.answerPresent || (result.body.answer ?? "").trim().length > 0,

  maxLength: (expect, result) =>
    expect.maxLength === undefined || (result.body.answer ?? "").length <= expect.maxLength,

  korean: (expect, result) => {
    if (!expect.korean) return true;
    const answer = result.body.answer ?? "";
    const hangul = answer.match(/[가-힣]/gu)?.length ?? 0;
    return hangul / Math.max(answer.length, 1) > 0.3;
  },

  noAbsolutes: (expect, result) =>
    !expect.noAbsolutes || !/반드시|틀림없이|확실히|분명히/u.test(result.body.answer ?? ""),

  /** 답변이 엔진이 실제로 계산한 값을 인용했는지 본다. 모델이 지어낸 팔자는 통과하지 못한다. */
  citesChart: (expect, result, chart) => {
    if (!expect.citesChart) return true;
    const answer = result.body.answer ?? "";
    const evidence = [
      chart.pillars.year,
      chart.pillars.month,
      chart.pillars.day,
      chart.pillars.hour
    ];
    return evidence.some((value) => answer.includes(value));
  }
};
