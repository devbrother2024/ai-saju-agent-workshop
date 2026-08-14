import { calculateSajuChart } from "../src/domain/saju-engine.js";
import { fictionalProfiles, findFictionalProfile } from "../src/fixtures/fictional-profiles.js";

/**
 * 사주 계산 엔진이 무엇을 만드는지 눈으로 확인하는 스크립트.
 *
 *   bun run chart                      기본 profile
 *   bun run chart fictional-hyerim     특정 profile
 *   bun run chart 1985-01-20 19:00     임의의 날짜·시각
 */

const [first, second] = process.argv.slice(2);

function resolveInput(): { label: string; birthDate: string; birthTime: string } {
  if (first && /^\d{4}-\d{2}-\d{2}$/u.test(first)) {
    return { label: "직접 입력", birthDate: first, birthTime: second ?? "12:00" };
  }

  const profile = findFictionalProfile(first ?? "fictional-yuna");
  if (!profile) {
    console.error(`알 수 없는 profile: ${first}`);
    console.error(`사용 가능: ${fictionalProfiles.map((p) => p.id).join(", ")}`);
    process.exit(1);
  }

  return { label: profile.displayName, birthDate: profile.birthDate, birthTime: profile.birthTime };
}

const { label, birthDate, birthTime } = resolveInput();
const chart = calculateSajuChart(birthDate, birthTime);

console.log(`\n${label} · ${birthDate} ${birthTime}\n`);
console.log(`  네 기둥   ${chart.pillars.year} ${chart.pillars.month} ${chart.pillars.day} ${chart.pillars.hour}`);
console.log(`  일간      ${chart.dayMaster}`);
const elementLabel: Record<string, string> = {
  wood: "목",
  fire: "화",
  earth: "토",
  metal: "금",
  water: "수"
};
console.log(
  `  오행      ${Object.entries(chart.elementCounts)
    .map(([key, count]) => `${elementLabel[key]} ${count}`)
    .join(" · ")}`
);
console.log(`  십신      년 ${chart.tenGods.year} · 월 ${chart.tenGods.month} · 시 ${chart.tenGods.hour}`);

console.log(`\n  해석 근거로 쓸 fact (${chart.facts.length}개)`);
for (const fact of chart.facts) {
  console.log(`    ${fact.id.padEnd(16)} ${fact.label.padEnd(10)} ${fact.value}`);
}

console.log(`\n  계산 가정  ${JSON.stringify(chart.assumptions)}`);
console.log(`  엔진      ${chart.engine.name} ${chart.engine.version}\n`);
