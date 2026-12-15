# kolorb

[English](README.md) | **한국어**

[![CI](https://github.com/eitur/kolorb/actions/workflows/ci.yml/badge.svg)](https://github.com/eitur/kolorb/actions/workflows/ci.yml)

10개의 질문에 답하면 봄·여름·가을·겨울 중 가장 가까운 퍼스널컬러 타입을 알려주는 웹 서비스입니다. 번체 중국어, 간체 중국어, 한국어 3개 언어를 지원하며, 점수 차이가 작을 때는 "~에도 가까워요"라는 두 번째 타입도 함께 보여줍니다. 결과는 링크로 공유할 수 있습니다.

**배포 주소:** https://kolorb.vercel.app

> 결과는 단순한 투표 집계에 기반한 참고용이며, 전문가의 퍼스널컬러 진단이 아닙니다. 결과 화면에도 같은 안내가 표시됩니다.

## 결과 계산 방식

1. 모든 질문에는 선택지 4개가 있고, 각 선택지는 한 계절에 1점을 줍니다.
2. 점수가 가장 높은 계절이 주 타입입니다.
3. 2위 계절의 점수가 1위와 2점 이내로 차이 나면 "~에도 가까워요"로 함께 보여줍니다. 이 기준값은 [`src/data/config.ts`](src/data/config.ts)에 있습니다.
4. 동점이면 정해진 순서(봄, 여름, 가을, 겨울)로 결정하므로, 같은 답변은 항상 같은 결과가 나옵니다.

계산은 순수 함수([`src/lib/scoring.ts`](src/lib/scoring.ts))로 분리되어 있습니다. 답변을 넣으면 점수와 결과가 나오고, 화면이나 언어에 대해서는 전혀 알지 못합니다.

## 설계 포인트

코드는 세 개의 층으로 나뉘고, `q3`, `spring` 같은 id로만 서로 연결됩니다.

| 층 | 위치 | 역할 |
| --- | --- | --- |
| 텍스트 | `messages/*.json` | 질문과 결과 문구 (언어별) |
| 데이터 | `src/data/` | 어떤 선택지가 어느 계절에 몇 점을 주는지, 계절별 색상 |
| 로직 | `src/lib/scoring.ts` | 답변을 결과로 바꾸는 계산 |

이렇게 나눈 이유:

- 언어를 추가할 때 JSON 파일 하나만 추가하면 되고, 계산 로직과 문항 데이터는 건드리지 않습니다.
- 점수 가중치나 "가까운 타입" 기준을 바꿔도 화면과 번역에 영향이 없습니다.
- 계산 함수가 React나 라우팅, 텍스트에 의존하지 않아 테스트하기 쉽습니다.
- 3개 언어 파일의 키가 서로 다르면 테스트가 실패합니다([`src/i18n/messages.test.ts`](src/i18n/messages.test.ts)). 번역이 빠진 채로 배포되는 일을 막기 위해서입니다.

그 밖에 신경 쓴 부분:

- **저장된 값을 믿지 않기:** 새로고침해도 답변이 유지되도록 브라우저의 `sessionStorage`에 답변만 저장합니다. 꺼내 쓸 때는 zod로 형식을 검사하고, 존재하는 문항과 선택지만 복원합니다([`src/lib/savedAnswers.ts`](src/lib/savedAnswers.ts)).
- **언어별 SEO:** 제목, 설명, Open Graph 문구를 언어별로 제공하고, 페이지마다 canonical과 hreflang 링크를 만듭니다. canonical은 하위 페이지가 상속하지 않도록 공통 레이아웃이 아니라 각 페이지에서 설정합니다.
- **CI:** push와 pull request마다 GitHub Actions가 깨끗한 환경에서 lint, 타입 검사, 테스트, 프로덕션 빌드를 실행합니다. 첫 실행에서 Next.js가 자동 생성하는 타입이 새 환경에 없어 실패했고, `next typegen`을 먼저 실행하도록 고쳤습니다.

각 결정의 대안과 트레이드오프는 [`docs/design.md`](docs/design.md)(영어)에 정리했습니다.

## 기술 스택

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4
- [next-intl](https://next-intl.dev): 언어별 경로(`/zh-TW`, `/zh-CN`, `/ko`)와 번역
- [Vitest](https://vitest.dev): 단위 테스트
- [zod](https://zod.dev): 외부에서 들어오는 데이터 검증
- GitHub Actions (CI), [Vercel](https://vercel.com) (`main` 브랜치에 push하면 자동 배포)

## 로컬에서 실행하기

Node.js 20.9 이상이 필요합니다 (개발 환경은 Node 24).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 단위 테스트
npm run lint
npm run typecheck
npm run build
```

## 개인정보

서버로 전송하는 데이터도, 데이터베이스도 없습니다. 답변은 사용자의 브라우저 `sessionStorage`에만 저장되며, 탭을 닫으면 사라집니다. 카메라, 사진, 개인정보는 사용하지 않습니다.

## 알려진 한계와 계획

- 새로고침하면 1번 문항으로 돌아갑니다. 선택한 답변은 유지되지만 현재 위치는 저장하지 않습니다.
- 색상 팔레트는 각 계절의 일반적인 이미지를 바탕으로 고른 예시이며, 전문 진단용 팔레트가 아닙니다.
- 공유 링크에 표시되는 미리보기 이미지(Open Graph 이미지)가 아직 없습니다.
- 언어 전환 버튼이 없어서, 공유된 링크는 공유한 언어 그대로 열립니다.
- 계획 중: Supabase에 익명 피드백을 저장하는 기능(이름, 이메일 등 식별 정보 없음)과 서버 측 zod 검증. 아직 구현하지 않았습니다.
- 컴포넌트 단위 테스트는 아직 없고, 화면 동작은 직접 확인합니다.
