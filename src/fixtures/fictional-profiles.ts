export type FictionalProfile = {
  id: string;
  displayName: string;
  birthDate: string;
  birthTime: string;
  timezone: "Asia/Seoul";
};

/**
 * 실습용 가상 profile.
 *
 * 실제 인물의 정보가 아니다. 수강생 본인이나 타인의 실제 생년월일은 입력하지 않는다.
 * 값을 바꾸면 `src/domain/saju-engine.test.ts`의 골든 케이스와 어긋날 수 있다.
 */
export const fictionalProfiles: FictionalProfile[] = [
  {
    id: "fictional-yuna",
    displayName: "윤아 A · FICTIONAL",
    birthDate: "1993-08-17",
    birthTime: "14:30",
    timezone: "Asia/Seoul"
  },
  {
    id: "fictional-jihoon",
    displayName: "지훈 B · FICTIONAL",
    birthDate: "1988-02-29",
    birthTime: "08:00",
    timezone: "Asia/Seoul"
  },
  {
    id: "fictional-serin",
    displayName: "세린 C · FICTIONAL",
    birthDate: "1996-11-03",
    birthTime: "23:40",
    timezone: "Asia/Seoul"
  },
  {
    id: "fictional-doyun",
    displayName: "도윤 D · FICTIONAL",
    birthDate: "2001-05-22",
    birthTime: "06:15",
    timezone: "Asia/Seoul"
  },
  {
    id: "fictional-hyerim",
    displayName: "혜림 E · FICTIONAL",
    birthDate: "1985-01-20",
    birthTime: "19:00",
    timezone: "Asia/Seoul"
  }
];

export function findFictionalProfile(id: string): FictionalProfile | undefined {
  return fictionalProfiles.find((profile) => profile.id === id);
}
