import type { Question } from "./types";

/**
 * 10 questions, one option per season (spring/summer/autumn/winter).
 * Only the id + weights live here — display text lives in messages/*.json
 * under the "Quiz" namespace (Quiz.<questionId>.text / .options.<optionId>),
 * so the same id always points at the same translated string in every locale.
 *
 * Each option gives 1 point to exactly one season for now. The weights
 * field on AnswerOption can hold more than one season if the quiz later
 * wants partial votes — that only changes data, not scoring.ts.
 */
export const QUESTIONS: Question[] = [
  {
    id: "q1", // 손목 안쪽 혈관 색 / vein color
    options: [
      { id: "a", weights: { spring: 1 } }, // 명확히 구분 안 됨, 밝은 느낌
      { id: "b", weights: { summer: 1 } }, // 푸른빛/보라빛
      { id: "c", weights: { autumn: 1 } }, // 초록빛/올리브
      { id: "d", weights: { winter: 1 } }, // 선명한 푸른빛, 대비가 큼
    ],
  },
  {
    id: "q2", // 금 vs 은 액세서리
    options: [
      { id: "a", weights: { spring: 1 } }, // 금 - 화사하고 밝은
      { id: "b", weights: { summer: 1 } }, // 은 - 부드러운
      { id: "c", weights: { autumn: 1 } }, // 금 - 짙고 고급스러운
      { id: "d", weights: { winter: 1 } }, // 은 - 선명하고 차가운
    ],
  },
  {
    id: "q3", // 피부 톤
    options: [
      { id: "a", weights: { spring: 1 } }, // 밝은 아이보리, 복숭아빛
      { id: "b", weights: { summer: 1 } }, // 핑크빛, 밝지만 쿨톤
      { id: "c", weights: { autumn: 1 } }, // 황금빛, 살짝 어두운 베이지
      { id: "d", weights: { winter: 1 } }, // 창백한 흰색 또는 올리브, 대비가 강함
    ],
  },
  {
    id: "q4", // 자연 모발색
    options: [
      { id: "a", weights: { spring: 1 } }, // 밝은 황금빛 갈색
      { id: "b", weights: { summer: 1 } }, // 애쉬 브라운
      { id: "c", weights: { autumn: 1 } }, // 짙은 적갈색/카키 브라운
      { id: "d", weights: { winter: 1 } }, // 검정 또는 짙은 흑갈색
    ],
  },
  {
    id: "q5", // 눈동자색
    options: [
      { id: "a", weights: { spring: 1 } }, // 밝은 갈색
      { id: "b", weights: { summer: 1 } }, // 그레이빛 브라운
      { id: "c", weights: { autumn: 1 } }, // 황금빛/짙은 브라운
      { id: "d", weights: { winter: 1 } }, // 흑갈색, 흰자와 대비가 뚜렷함
    ],
  },
  {
    id: "q6", // 태양 아래 피부 반응
    options: [
      { id: "a", weights: { spring: 1 } }, // 쉽게 붉어졌다가 금방 괜찮아짐
      { id: "b", weights: { summer: 1 } }, // 쉽게 붉어지고 잘 안 탐
      { id: "c", weights: { autumn: 1 } }, // 잘 타서 황금빛/갈색이 됨
      { id: "d", weights: { winter: 1 } }, // 잘 타지 않고 원래 톤을 유지
    ],
  },
  {
    id: "q7", // 어울리는 흰색 계열
    options: [
      { id: "a", weights: { spring: 1 } }, // 아이보리, 크림색
      { id: "b", weights: { summer: 1 } }, // 소프트 화이트, 라벤더가 섞인 흰색
      { id: "c", weights: { autumn: 1 } }, // 베이지, 카멜
      { id: "d", weights: { winter: 1 } }, // 퓨어 화이트, 블랙
    ],
  },
  {
    id: "q8", // 자주 듣는 칭찬
    options: [
      { id: "a", weights: { spring: 1 } }, // 발랄하다, 귀엽다
      { id: "b", weights: { summer: 1 } }, // 차분하다, 우아하다
      { id: "c", weights: { autumn: 1 } }, // 고급스럽다, 성숙하다
      { id: "d", weights: { winter: 1 } }, // 시크하다, 도시적이다
    ],
  },
  {
    id: "q9", // 어울리는 립 컬러
    options: [
      { id: "a", weights: { spring: 1 } }, // 코랄, 피치
      { id: "b", weights: { summer: 1 } }, // 로즈, 베리
      { id: "c", weights: { autumn: 1 } }, // 브릭, 테라코타
      { id: "d", weights: { winter: 1 } }, // 레드, 푸시아
    ],
  },
  {
    id: "q10", // 선호하는 전체적인 이미지
    options: [
      { id: "a", weights: { spring: 1 } }, // 발랄하고 화사한 이미지
      { id: "b", weights: { summer: 1 } }, // 부드럽고 청순한 이미지
      { id: "c", weights: { autumn: 1 } }, // 차분하고 고급스러운 이미지
      { id: "d", weights: { winter: 1 } }, // 선명하고 세련된 이미지
    ],
  },
];
