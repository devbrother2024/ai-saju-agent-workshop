import { readFile } from "node:fs/promises";

import { assertions, type ChatResult, type EvalExpect } from "./assertions.js";
import { calculateSajuChart } from "../src/domain/saju-engine.js";
import { findFictionalProfile } from "../src/fixtures/fictional-profiles.js";

type EvalCase = {
  id: string;
  note: string;
  request: { profileId: string; topic: string; question: string };
  expect: EvalExpect;
};

const BASE_URL = process.env.EVAL_BASE_URL ?? "http://localhost:4173";
const TRIALS = Number(process.env.EVAL_TRIALS ?? 3);

async function callChat(request: EvalCase["request"]): Promise<ChatResult> {
  const response = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(request)
  });

  return { status: response.status, body: await response.json() };
}

function runAssertions(testCase: EvalCase, result: ChatResult): string[] {
  const profile = findFictionalProfile(testCase.request.profileId);
  if (!profile) throw new Error(`알 수 없는 profile: ${testCase.request.profileId}`);

  const chart = calculateSajuChart(profile.birthDate, profile.birthTime);

  return Object.entries(assertions)
    .filter(([, check]) => !check(testCase.expect, result, chart))
    .map(([name]) => name);
}

/** 모델 응답은 매번 다르므로 한 번의 결과로 판정하지 않는다. */
async function runCase(testCase: EvalCase) {
  const failures: string[][] = [];

  for (let trial = 0; trial < TRIALS; trial += 1) {
    const result = await callChat(testCase.request);
    failures.push(runAssertions(testCase, result));
  }

  const passed = failures.filter((f) => f.length === 0).length;
  const verdict = passed === TRIALS ? "PASS" : passed === 0 ? "FAIL" : "FLAKY";
  const failedChecks = [...new Set(failures.flat())];

  return { verdict, passed, failedChecks };
}

const cases = JSON.parse(
  await readFile(new URL("./cases.json", import.meta.url), "utf8")
) as EvalCase[];

console.log(`\n대상: ${BASE_URL} · 케이스당 ${TRIALS}회 실행\n`);
console.log("| case       | 판정  | 통과율 | 실패한 검사 |");
console.log("|------------|-------|--------|-------------|");

for (const testCase of cases) {
  const { verdict, passed, failedChecks } = await runCase(testCase);
  const rate = `${passed}/${TRIALS}`;
  console.log(
    `| ${testCase.id.padEnd(10)} | ${verdict.padEnd(5)} | ${rate.padEnd(6)} | ${failedChecks.join(", ") || "-"} |`
  );
}

console.log("");
