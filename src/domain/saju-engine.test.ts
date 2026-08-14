import { describe, expect, it } from "bun:test";

import { calculateSajuChart, SAJU_ENGINE_ASSUMPTIONS } from "./saju-engine.js";

/**
 * 아래 기대값은 서로 독립된 두 만세력 구현(manseryeok, @fullstackfamily/manseryeok)이
 * 동일하게 계산한 결과다. 두 구현이 일치하는 값만 골든 케이스로 고정한다.
 * 교차검증일: 2026-08-14 / 기준 가정: 표준시(진태양시 보정 없음), Asia/Seoul, 자정 일 경계
 */
const goldenCases = [
  { label: "일반", birthDate: "1993-08-17", birthTime: "14:30", pillars: ["계유", "경신", "경오", "계미"] },
  { label: "윤년 2월 29일", birthDate: "1988-02-29", birthTime: "08:00", pillars: ["무진", "갑인", "갑인", "무진"] },
  { label: "23시대", birthDate: "1996-11-03", birthTime: "23:40", pillars: ["병자", "무술", "갑진", "갑자"] },
  { label: "이른 아침", birthDate: "2001-05-22", birthTime: "06:15", pillars: ["신사", "계사", "을유", "기묘"] },
  { label: "입춘 전 1월", birthDate: "1985-01-20", birthTime: "19:00", pillars: ["갑자", "정축", "기미", "갑술"] },
  { label: "입춘 직전", birthDate: "2000-02-03", birthTime: "12:00", pillars: ["기묘", "정축", "신묘", "갑오"] },
  { label: "입춘 직후", birthDate: "2000-02-10", birthTime: "12:00", pillars: ["경진", "무인", "무술", "무오"] },
  { label: "60갑자 원점", birthDate: "1984-06-15", birthTime: "10:00", pillars: ["갑자", "경오", "경진", "신사"] }
] as const;

describe("사주 계산 엔진", () => {
  describe("네 기둥 골든 케이스", () => {
    for (const testCase of goldenCases) {
      it(`${testCase.label} · ${testCase.birthDate} ${testCase.birthTime}`, () => {
        const chart = calculateSajuChart(testCase.birthDate, testCase.birthTime);
        const [year, month, day, hour] = testCase.pillars;

        expect(chart.pillars.year).toBe(year);
        expect(chart.pillars.month).toBe(month);
        expect(chart.pillars.day).toBe(day);
        expect(chart.pillars.hour).toBe(hour);
      });
    }
  });

  describe("해의 경계는 1월 1일이 아니라 입춘이다", () => {
    it("입춘 전에 태어나면 전년도 년주를 사용한다", () => {
      const before = calculateSajuChart("2000-02-03", "12:00");
      const after = calculateSajuChart("2000-02-10", "12:00");

      expect(before.pillars.year).toBe("기묘");
      expect(after.pillars.year).toBe("경진");
      expect(before.pillars.year).not.toBe(after.pillars.year);
    });
  });

  describe("같은 입력은 항상 같은 결과를 만든다", () => {
    it("여러 번 호출해도 결과가 동일하다", () => {
      const first = calculateSajuChart("1993-08-17", "14:30");
      const second = calculateSajuChart("1993-08-17", "14:30");

      expect(second).toEqual(first);
    });
  });

  describe("오행 개수", () => {
    it("천간·지지 여덟 글자의 오행 합이 8이다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");
      const counts = chart.elementCounts;
      const total = counts.wood + counts.fire + counts.earth + counts.metal + counts.water;

      expect(total).toBe(8);
    });

    it("계유 경신 경오 계미는 금 4, 수 2, 화 1, 토 1이다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");

      expect(chart.elementCounts).toEqual({ wood: 0, fire: 1, earth: 1, metal: 4, water: 2 });
    });
  });

  describe("해석 근거(fact)", () => {
    it("모든 fact는 고유한 id를 가진다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");
      const ids = chart.facts.map((fact) => fact.id);

      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("네 기둥과 일간이 fact에 포함된다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");
      const ids = chart.facts.map((fact) => fact.id);

      expect(ids).toContain("pillar.year");
      expect(ids).toContain("pillar.month");
      expect(ids).toContain("pillar.day");
      expect(ids).toContain("pillar.hour");
      expect(ids).toContain("dayMaster");
    });

    it("일간은 일주의 천간이다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");

      expect(chart.dayMaster).toBe("경");
      expect(chart.pillars.day.startsWith(chart.dayMaster)).toBe(true);
    });
  });

  describe("계산 가정을 결과에 명시한다", () => {
    it("표준시 기준이며 진태양시 보정을 적용하지 않는다", () => {
      const chart = calculateSajuChart("1993-08-17", "14:30");

      expect(chart.assumptions).toEqual(SAJU_ENGINE_ASSUMPTIONS);
      expect(chart.assumptions.trueSolarTimeApplied).toBe(false);
      expect(chart.assumptions.timezone).toBe("Asia/Seoul");
    });
  });

  describe("잘못된 입력은 계산하지 않고 거절한다", () => {
    it("존재하지 않는 날짜는 오류를 던진다", () => {
      expect(() => calculateSajuChart("2023-02-31", "12:00")).toThrow();
    });

    it("형식이 맞지 않는 날짜는 오류를 던진다", () => {
      expect(() => calculateSajuChart("1993/08/17", "14:30")).toThrow();
    });

    it("범위를 벗어난 시각은 오류를 던진다", () => {
      expect(() => calculateSajuChart("1993-08-17", "25:00")).toThrow();
    });
  });
});
