<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 한국어 마크다운 볼드체(Bold) 규칙
한국어 본문에서 볼드체(`**본문**`) 바로 뒤에 조사(은/는/이/가/을/를/에 등)를 공백 없이 붙여도 정상적으로 렌더링됩니다.

볼드체를 큰따옴표로 감싸면 오히려 렌더링이 깨질 수 있으므로, 실제 인용문이 아닌 경우 큰따옴표를 추가하지 않습니다.
* **올바른 예:** `**도덕 매트릭스**는`, `**편도체**가`
* **잘못된 예:** `"**도덕 매트릭스**"는`, `"**편도체**"가`

## 볼드가 깨지는 두 가지 경우 (AI 초안에서 자주 발생)
1. **볼드를 백틱(`) 안에 넣지 않는다.** 코드 상자 안에서는 볼드가 적용되지 않아 별표가 그대로 보인다.
   * 잘못: `` `"**68혁명**"`을 `` → 올바름: `**68혁명**을`
2. **볼드의 끝이 문장부호이고 바로 뒤에 글자가 붙으면 깨진다.** 괄호·낫표·따옴표는 볼드 밖으로 뺀다.
   * 잘못: `**「오적」**을`, `**‘이산가족’**이라는`, `**아르고스(Argos)**입니다`, `**"인용문"**이라는`
   * 올바름: `「**오적**」을`, `‘**이산가족**’이라는`, `**아르고스**(Argos)입니다`, `"**인용문**"이라는`
   * 볼드의 시작이 문장부호이고 바로 앞에 글자가 붙은 경우(`는**“인용”**`)도 같은 이유로 깨진다.

글을 쓰거나 고친 뒤에는 `npm run check:bold`로 확인하고, 문제가 있으면 `npm run fix:bold`로 자동 수정한다. 스크립트는 `scripts/fix-bold.mjs`이며 `content/`와 `drafts/`를 검사한다.

# 블로그 이미지 스타일 가이드라인 (Blog Image Style Guideline)
이 블로그("보수주의자의 정원")의 대표 이미지(커버 이미지) 및 본문 이미지를 생성할 때는 다음 스타일 가이드를 엄격히 준수해야 합니다.

1. Create a refined editorial-style cover image for a philosophy, psychology, or political essay. Use a warm ivory parchment background with soft watercolor texture, sepia ink illustration, muted blue-gray and ochre accents, and a calm intellectual mood. The composition should be clean and symbolic rather than busy. Show the core idea of the article through one central human figure or two contrasting figures, with subtle conceptual background elements that visually represent the topic. The image should feel thoughtful, elegant, and suitable for a serious blog cover. Avoid photorealism, avoid bright saturated colors, avoid modern commercial poster style. 16:9 wide composition, minimalist layout, no text.

# 블로그 이미지 작업 속도 원칙

커버 이미지 생성은 품질과 함께 작업 속도를 우선한다.

1. 글의 핵심 논지를 빠르게 파악하고 별도 확인 질문 없이 진행한다.
2. 기존 블로그 이미지 스타일 가이드와 16:9 구도를 기본값으로 적용한다.
3. 원칙적으로 시안은 한 번만 생성한다.
4. 인물 수, 문자, 시대 배경 등 명백한 오류가 있을 때만 한 번 수정한다.
5. 최종 이미지는 1200×675 WebP, 품질 84 전후로 경량화한다.
6. 이미지 기본 파일명은 글의 slug 및 MDX 파일명과 일치시킨다.
7. 새 이미지 연결을 확인한 뒤 기존 이미지는 삭제한다.
8. 파일 크기, 경로, 페이지 노출을 한 번에 검증한다.
9. 진행 계획과 중간 설명은 최소화하고 결과를 우선한다.
10. 사용자가 블로그 글의 커버를 요청하면 별도 지시가 없어도 위 절차를 적용한다.
