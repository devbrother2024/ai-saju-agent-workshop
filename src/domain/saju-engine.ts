import { calculateFourPillars, getTenGodChart } from "manseryeok";
import { z } from "zod";

/**
 * 사주 계산 엔진.
 *
 * 이 모듈에는 LLM이 개입하지 않는다. 같은 입력은 언제나 같은 결과를 만든다.
 * 모델은 이 결과를 해석만 하고, 값을 만들거나 바꾸지 않는다.
 */

/** 계산에 사용한 가정. 유파와 도구마다 달라질 수 있으므로 결과에 함께 싣는다. */
export const SAJU_ENGINE_ASSUMPTIONS = {
  calendar: "solar",
  timezone: "Asia/Seoul",
  dayBoundary: "midnight",
  trueSolarTimeApplied: false
} as const;

export const SAJU_ENGINE_INFO = {
  name: "manseryeok",
  version: "2.0.0"
} as const;

const birthDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/u, "birthDate는 YYYY-MM-DD 형식이어야 합니다");

const birthTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/u, "birthTime은 HH:mm 형식(00:00~23:59)이어야 합니다");

const fiveElementSchema = z.enum(["wood", "fire", "earth", "metal", "water"]);

const factSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    value: z.string().min(1)
  })
  .strict();

export const sajuChartSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    pillars: z
      .object({
        year: z.string().min(2),
        month: z.string().min(2),
        day: z.string().min(2),
        hour: z.string().min(2)
      })
      .strict(),
    dayMaster: z.string().min(1),
    elementCounts: z
      .object({
        wood: z.number().int().min(0).max(8),
        fire: z.number().int().min(0).max(8),
        earth: z.number().int().min(0).max(8),
        metal: z.number().int().min(0).max(8),
        water: z.number().int().min(0).max(8)
      })
      .strict()
      .refine(
        (counts) => counts.wood + counts.fire + counts.earth + counts.metal + counts.water === 8,
        { message: "천간·지지 여덟 글자의 오행 합은 8이어야 합니다" }
      ),
    tenGods: z
      .object({
        year: z.string().min(1),
        month: z.string().min(1),
        hour: z.string().min(1)
      })
      .strict(),
    facts: z.array(factSchema).min(1),
    assumptions: z
      .object({
        calendar: z.literal("solar"),
        timezone: z.literal("Asia/Seoul"),
        dayBoundary: z.literal("midnight"),
        trueSolarTimeApplied: z.literal(false)
      })
      .strict(),
    engine: z
      .object({
        name: z.literal("manseryeok"),
        version: z.literal("2.0.0")
      })
      .strict()
  })
  .strict();

export type SajuChart = z.infer<typeof sajuChartSchema>;
export type FiveElement = z.infer<typeof fiveElementSchema>;

const elementByKorean: Record<string, FiveElement> = {
  목: "wood",
  화: "fire",
  토: "earth",
  금: "metal",
  수: "water"
};

/** JSON Schema의 형식 검사만으로는 2023-02-31 같은 날짜를 막을 수 없어 실제 달력으로 다시 확인한다. */
function parseBirthMoment(birthDate: string, birthTime: string) {
  const [year, month, day] = birthDateSchema.parse(birthDate).split("-").map(Number);
  const [hour, minute] = birthTimeSchema.parse(birthTime).split(":").map(Number);

  const asDate = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    asDate.getUTCFullYear() === year &&
    asDate.getUTCMonth() === month - 1 &&
    asDate.getUTCDate() === day;

  if (!isRealDate) {
    throw new Error(`달력에 없는 날짜입니다: ${birthDate}`);
  }

  return { year, month, day, hour, minute };
}

function countElements(pillars: {
  yearElement: { stem: string; branch: string };
  monthElement: { stem: string; branch: string };
  dayElement: { stem: string; branch: string };
  hourElement: { stem: string; branch: string };
}) {
  const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };

  const visible = [
    pillars.yearElement,
    pillars.monthElement,
    pillars.dayElement,
    pillars.hourElement
  ].flatMap((pillar) => [pillar.stem, pillar.branch]);

  for (const korean of visible) {
    const element = elementByKorean[korean];
    if (!element) {
      throw new Error(`알 수 없는 오행 값입니다: ${korean}`);
    }
    counts[element] += 1;
  }

  return counts;
}

/**
 * 생년월일과 출생 시각으로 사주 원국을 계산한다.
 *
 * @throws 형식이 맞지 않거나 달력에 없는 날짜면 계산하지 않고 예외를 던진다.
 */
export function calculateSajuChart(birthDate: string, birthTime: string): SajuChart {
  const moment = parseBirthMoment(birthDate, birthTime);
  const computed = calculateFourPillars(moment);
  const tenGods = getTenGodChart(computed);

  const pillars = {
    year: computed.yearString,
    month: computed.monthString,
    day: computed.dayString,
    hour: computed.hourString
  };
  const dayMaster = computed.day.heavenlyStem;
  const elementCounts = countElements(computed);

  const facts = [
    { id: "pillar.year", label: "년주", value: pillars.year },
    { id: "pillar.month", label: "월주", value: pillars.month },
    { id: "pillar.day", label: "일주", value: pillars.day },
    { id: "pillar.hour", label: "시주", value: pillars.hour },
    { id: "dayMaster", label: "일간", value: dayMaster },
    { id: "tenGod.year", label: "년간 십신", value: tenGods.year.stem },
    { id: "tenGod.month", label: "월간 십신", value: tenGods.month.stem },
    { id: "tenGod.hour", label: "시간 십신", value: tenGods.hour.stem },
    ...Object.entries(elementCounts).map(([element, count]) => ({
      id: `element.${element}`,
      label: `오행 ${element}`,
      value: String(count)
    }))
  ];

  return sajuChartSchema.parse({
    schemaVersion: "1.0",
    pillars,
    dayMaster,
    elementCounts,
    tenGods: {
      year: tenGods.year.stem,
      month: tenGods.month.stem,
      hour: tenGods.hour.stem
    },
    facts,
    assumptions: SAJU_ENGINE_ASSUMPTIONS,
    engine: SAJU_ENGINE_INFO
  });
}
