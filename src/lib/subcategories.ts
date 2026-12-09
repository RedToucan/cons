// Korean display labels for post subcategories (taken from folder names).
// A subcategory missing here is not shown to readers, so a raw folder name
// such as "misread-classics" never appears on the site.
const subcategoryLabels: Record<string, string> = {
  // 철학 · 인본주의 · 심리학
  "misread-classics": "오독된 고전",
  newleft: "신좌파",
  hegemony: "산과 물",
  "animal-right": "동물권",
  emotion: "감정",
  psychology: "심리학",
  replicationcrisis: "재현성 위기",
  replicationcases: "재현성 위기 사례",
  history: "역사",
  // 정치
  disgust: "사법과 혐오",
  realworld: "현실 정치",
  machinepolitics: "기계정치",
  // 생활
  marriage: "결혼",
  money: "돈/자산",
  anger: "분노",
  charity: "자선",
  drug: "마약",
  happiness: "행복",
  honest: "정직",
  // 인물 비평
  obama: "버락 오바마",
  "kim-nuri": "김누리",
  최강욱: "최강욱",
  garcetti: "에릭 가세티",
  pelosi: "낸시 펠로시",
  barbrastreisand: "바브라 스트라이샌드",
  rockefeller: "록펠러",
  davos: "다보스",
  harris: "카멀라 해리스",
  sanders: "버니 샌더스",
  chomsky: "노암 촘스키",
  laurene: "로렌 파월 잡스",
  mcconnell: "미치 매코널",
  soros: "조지 소로스",
  warren: "엘리자베스 워런",
  orwell: "조지 오웰",
  steinem: "글로리아 스타이넘",
  elainechao: "일레인 차오",
  angelachao: "앤절라 차오",
};

export function getSubcategoryLabel(subcategory?: string): string | undefined {
  if (!subcategory) return undefined;
  const key = subcategory.toLowerCase();
  if (subcategoryLabels[key]) return subcategoryLabels[key];
  // Folder names already written in Korean can be shown as they are.
  return /[가-힣]/.test(subcategory) ? subcategory : undefined;
}
