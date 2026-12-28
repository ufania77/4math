/* =========================================================================
   초등 4학년 나눗셈 응용·서술형·문장제 60문제 은행 (100% 오리지널 · 수식 자동 검증)
   6개 대표 유형 × 각 10문제:
   - roundup   : 나머지 올림 판단 (최소 몇 개/대/장 필요?)
   - rounddown : 나머지 버림 판단 (최대 몇 개/명 가능?)
   - reverse   : 어떤 수 거꾸로 구하기 (검산식 역산 · 잘못 계산한 식 되돌리기)
   - remprop   : 나머지 성질 추론 (가장 큰 나머지 · 나누는 수 추론)
   - multistep : 복합 실생활 응용 (곱셈 후 나눗셈 · 일수/거리/생산량 비교)
   - basicword : 기본 문장제 심화 (몫과 나머지 모두 구하기)
========================================================================= */

(function () {
  function batchim(num) {
    const last = Math.abs(Math.floor(Number(num))) % 10;
    return [0, 1, 3, 6, 7, 8].includes(last);
  }
  const jEul = (n) => `${n}${batchim(n) ? "을" : "를"}`;
  const jIGa = (n) => `${n}${batchim(n) ? "이" : "가"}`;
  const jEun = (n) => `${n}${batchim(n) ? "은" : "는"}`;
  const jIeyo = (n) => `${n}${batchim(n) ? "이에요" : "예요"}`;
  const jEuro = (n) => {
    const last = Math.abs(Math.floor(Number(n))) % 10;
    return `${n}${[0, 3, 6].includes(last) ? "으로" : "로"}`;
  };
  const unitIeyo = (u) => {
    const ch = u ? u[u.length - 1] : "";
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      return `${u}${(code - 0xac00) % 28 !== 0 ? "이에요" : "예요"}`;
    }
    return `${u}예요`;
  };

  function makeRoundUp(id, a, b, difficulty, promptFn, container, item) {
    const q = Math.floor(a / b);
    const r = a % b;
    if (r === 0) throw new Error(`RoundUp #${id} must have non-zero remainder: ${a}÷${b}`);
    const ans = q + 1;
    return {
      id,
      category: "roundup",
      categoryLabel: "나머지 올림",
      difficulty,
      prompt: promptFn(a, b),
      answerType: "single",
      ans,
      ansRem: 0,
      unit: container,
      eq: `${a} ÷ ${b} = ${q} ... ${r} → ${q} + 1 = ${ans}`,
      hint: `먼저 ${a} ÷ ${b}의 몫과 나머지를 구해 보세요. 남은 ${jEul(r)} 그냥 둘 수 있을까요, 아니면 ${container} 1개가 더 필요할까요?`,
      longDiv: { a, b },
      steps: [
        {
          title: "식 세우기",
          math: `${a} ÷ ${b}`,
          speech: `${item} 전체 ${jEul(a)} 한 곳에 들어가는 ${jEuro(b)} 나누어야 해요.`,
        },
        {
          title: "몫과 나머지 구하기",
          math: `${a} ÷ ${b} = ${q} ... ${r}`,
          speech: `${a} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}. 검산하면 ${b} 곱하기 ${q} 더하기 ${jEun(r)} ${a}예요.`,
        },
        {
          title: "나머지 처리 (올림 판단!)",
          math: `${q} + 1 = ${ans}`,
          speech: `남은 ${r}도 빠짐없이 담아야 하니까 하나가 더 필요해요! 그래서 ${q}에 1을 더해 답은 ${ans}${unitIeyo(container)}.`,
        },
      ],
    };
  }

  function makeRoundDown(id, a, b, difficulty, promptFn, resultUnit, remainTextFn) {
    const q = Math.floor(a / b);
    const r = a % b;
    if (r === 0) throw new Error(`RoundDown #${id} must have non-zero remainder: ${a}÷${b}`);
    return {
      id,
      category: "rounddown",
      categoryLabel: "나머지 버림",
      difficulty,
      prompt: promptFn(a, b),
      answerType: "single",
      ans: q,
      ansRem: 0,
      unit: resultUnit,
      eq: `${a} ÷ ${b} = ${q} ... ${r} → 답: ${q}${resultUnit}`,
      hint: `먼저 ${a} ÷ ${b}을 계산해 보세요. 남은 양만으로 온전한 1개(또는 한 묶음)를 더 만들거나 살 수 있을까요?`,
      longDiv: { a, b },
      steps: [
        {
          title: "식 세우기",
          math: `${a} ÷ ${b}`,
          speech: `전체 ${a}에 ${jIGa(b)} 몇 번 들어가는지 나눗셈으로 구해 봐요.`,
        },
        {
          title: "몫과 나머지 구하기",
          math: `${a} ÷ ${b} = ${q} ... ${r}`,
          speech: `${a} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}.`,
        },
        {
          title: "나머지 처리 (버림 판단!)",
          math: `최대 ${q}${resultUnit}`,
          speech: `${remainTextFn(r, b)} 그래서 나머지는 버리고, 답은 ${q}${unitIeyo(resultUnit)}.`,
        },
      ],
    };
  }

  function makeReverse(id, divisor, q, r, difficulty, promptFn, extraOp = null) {
    const orig = divisor * q + r;
    if (extraOp && extraOp.kind === "wrongMul") {
      // 어떤 수에 divisor를 곱해야 할 것을 잘못하여 divisor로 나누었더니 몫 q, 나머지 r
      const correctAns = orig * divisor;
      return {
        id,
        category: "reverse",
        categoryLabel: "어떤 수 구하기",
        difficulty,
        prompt: promptFn(divisor, q, r),
        answerType: "single",
        ans: correctAns,
        ansRem: 0,
        unit: "",
        eq: `어떤 수 = ${divisor} × ${q} + ${r} = ${orig} → 바른 답: ${orig} × ${divisor} = ${correctAns}`,
        hint: `먼저 검산식 (나누는 수 × 몫 + 나머지)으로 '어떤 수'를 구한 다음, 원래 하려던 곱셈을 계산해 보세요!`,
        longDiv: null,
        steps: [
          {
            title: "어떤 수 거꾸로 구하기",
            math: `${divisor} × ${q} + ${r} = ${orig}`,
            speech: `잘못 나눈 식을 검산식으로 되돌려요! ${divisor} 곱하기 ${q}는 ${divisor * q}, 여기에 나머지 ${jEul(r)} 더하면 어떤 수는 ${jIeyo(orig)}.`,
          },
          {
            title: "바르게 다시 계산하기",
            math: `${orig} × ${divisor} = ${correctAns}`,
            speech: `이제 원래 하려던 대로 ${orig}에 ${jEul(divisor)} 곱해요! 답은 ${jIeyo(correctAns)}.`,
          },
        ],
      };
    }
    if (extraOp && extraOp.kind === "thenDivideBy") {
      const k = extraOp.k;
      const q2 = Math.floor(orig / k);
      const r2 = orig % k;
      return {
        id,
        category: "reverse",
        categoryLabel: "어떤 수 구하기",
        difficulty,
        prompt: promptFn(divisor, q, r, k),
        answerType: "qr",
        ans: q2,
        ansRem: r2,
        qUnit: "",
        rUnit: "",
        eq: `어떤 수 = ${divisor} × ${q} + ${r} = ${orig} → ${orig} ÷ ${k} = ${q2} ... ${r2}`,
        hint: `1단계: 검산식으로 어떤 수를 먼저 찾아요. 2단계: 그 수를 ${k}로 다시 나누어 몫과 나머지를 구해요!`,
        longDiv: { a: orig, b: k },
        steps: [
          {
            title: "어떤 수 구하기",
            math: `${divisor} × ${q} + ${r} = ${orig}`,
            speech: `어떤 수를 ${jEuro(divisor)} 나누어 몫이 ${q}, 나머지가 ${r}이었으니 거꾸로 곱하고 더해요. 어떤 수는 ${jIeyo(orig)}.`,
          },
          {
            title: `${jEuro(k)} 다시 나누기`,
            math: `${orig} ÷ ${k} = ${q2} ... ${r2}`,
            speech: `이제 ${jEul(orig)} ${jEuro(k)} 다시 나누면 몫은 ${q2}, 나머지는 ${jIeyo(r2)}.`,
          },
        ],
      };
    }
    return {
      id,
      category: "reverse",
      categoryLabel: "어떤 수 구하기",
      difficulty,
      prompt: promptFn(divisor, q, r),
      answerType: "single",
      ans: orig,
      ansRem: 0,
      unit: "",
      eq: `${divisor} × ${q} + ${r} = ${orig}`,
      hint: `나눗셈의 검산식 (나누는 수 × 몫) + 나머지 = 나누어지는 수를 떠올려 보세요!`,
      longDiv: null,
      steps: [
        {
          title: "검산식 세우기",
          math: `어떤 수 = ${divisor} × ${q} + ${r}`,
          speech: `나눗셈을 거꾸로 풀면 검산식이 돼요! 나누는 수 ${divisor} 곱하기 몫 ${q}에 나머지 ${jEul(r)} 더하면 돼요.`,
        },
        {
          title: "곱하고 더하기",
          math: `${divisor * q} + ${r} = ${orig}`,
          speech: `${divisor} 곱하기 ${jEun(q)} ${divisor * q}이고, 여기에 ${jEul(r)} 더하면 답은 ${jIeyo(orig)}.`,
        },
      ],
    };
  }

  function makeMaxRemOnly(id, divisor, difficulty, promptFn) {
    const ans = divisor - 1;
    return {
      id,
      category: "remprop",
      categoryLabel: "나머지 성질",
      difficulty,
      prompt: promptFn(divisor),
      answerType: "single",
      ans,
      ansRem: 0,
      unit: "",
      eq: `가장 큰 나머지 = ${divisor} − 1 = ${ans}`,
      hint: `나눗셈에서 나머지는 항상 '나누는 수'보다 작아야 해요! ${divisor}보다 바로 1 작은 수는 무엇일까요?`,
      longDiv: null,
      steps: [
        {
          title: "나머지의 핵심 규칙",
          math: `나머지 < ${divisor}`,
          speech: `나눗셈에서 나머지는 언제나 나누는 수 ${divisor}보다 작아야 해요.`,
        },
        {
          title: "가장 큰 나머지 구하기",
          math: `${divisor} − 1 = ${ans}`,
          speech: `${divisor}보다 작은 자연수 중에서 가장 큰 수는 ${divisor} 빼기 1, 바로 ${jIeyo(ans)}.`,
        },
      ],
    };
  }

  function makeFromMaxRem(id, maxRem, q, difficulty, promptFn) {
    const divisor = maxRem + 1;
    const orig = divisor * q + maxRem;
    return {
      id,
      category: "remprop",
      categoryLabel: "나머지 성질",
      difficulty,
      prompt: promptFn(maxRem, q),
      answerType: "single",
      ans: orig,
      ansRem: 0,
      unit: "",
      eq: `나누는 수 = ${maxRem} + 1 = ${divisor} → ${divisor} × ${q} + ${maxRem} = ${orig}`,
      hint: `가장 큰 나머지가 ${maxRem}라면, 나누는 수는 그것보다 1 큰 수예요! 그다음 검산식으로 나누어지는 수를 구해요.`,
      longDiv: null,
      steps: [
        {
          title: "나누는 수 찾기",
          math: `${maxRem} + 1 = ${divisor}`,
          speech: `나올 수 있는 가장 큰 나머지가 ${maxRem}이니까, 나누는 수는 1 더 큰 ${jIeyo(divisor)}.`,
        },
        {
          title: "검산식으로 나누어지는 수 구하기",
          math: `${divisor} × ${q} + ${maxRem} = ${orig}`,
          speech: `${divisor} 곱하기 ${q}는 ${divisor * q}, 여기에 나머지 ${jEul(maxRem)} 더하면 답은 ${jIeyo(orig)}.`,
        },
      ],
    };
  }

  function makeSmallestDivisor(id, rem, q, difficulty, promptFn) {
    const divisor = rem + 1;
    const orig = divisor * q + rem;
    return {
      id,
      category: "remprop",
      categoryLabel: "나머지 성질",
      difficulty,
      prompt: promptFn(rem, q),
      answerType: "single",
      ans: orig,
      ansRem: 0,
      unit: "",
      eq: `가장 작은 나누는 수 = ${rem} + 1 = ${divisor} → ${divisor} × ${q} + ${rem} = ${orig}`,
      hint: `나머지가 ${rem}이 나오려면 나누는 수는 ${rem}보다 커야 해요. 가장 작은 나누는 수부터 찾아볼까요?`,
      longDiv: null,
      steps: [
        {
          title: "가장 작은 나누는 수 찾기",
          math: `나누는 수 > ${rem} → 최소 ${divisor}`,
          speech: `나머지가 ${rem}이려면 나누는 수는 ${rem}보다 커야 하므로 가장 작은 나누는 수는 ${jIeyo(divisor)}.`,
        },
        {
          title: "가장 작은 나누어지는 수 구하기",
          math: `${divisor} × ${q} + ${rem} = ${orig}`,
          speech: `${divisor} 곱하기 ${q}에 나머지 ${jEul(rem)} 더하면 가장 작은 수는 ${jIeyo(orig)}.`,
        },
      ],
    };
  }

  function makeMultiStep(id, totalExprText, totalVal, b, mode, unit, difficulty, promptText, step1Title, step1Math, step1Speech) {
    const q = Math.floor(totalVal / b);
    const r = totalVal % b;
    const ans = mode === "roundup" && r > 0 ? q + 1 : q;
    const finalStep =
      mode === "exact"
        ? {
            title: "최종 답 구하기",
            math: `${totalVal} ÷ ${b} = ${q}`,
            speech: `${totalVal} 나누기 ${jEun(b)} 딱 ${jIeyo(q)}. 그래서 답은 ${q}${unitIeyo(unit)}.`,
          }
        : mode === "roundup"
        ? {
            title: "나머지 올림 확인",
            math: r > 0 ? `${q} + 1 = ${ans}` : `${q}`,
            speech:
              r > 0
                ? `${totalVal} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}. 남은 ${r}도 처리해야 하니까 ${q}에 1을 더해 답은 ${ans}${unitIeyo(unit)}.`
                : `딱 나누어떨어져서 답은 ${q}${unitIeyo(unit)}.`,
          }
        : {
            title: "나머지 버림 확인",
            math: `최대 ${q}${unit}`,
            speech: `${totalVal} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}. 남은 양은 부족하니 버리고 답은 ${q}${unitIeyo(unit)}.`,
          };

    return {
      id,
      category: "multistep",
      categoryLabel: "복합 응용",
      difficulty,
      prompt: promptText,
      answerType: "single",
      ans,
      ansRem: 0,
      unit,
      eq: `${totalExprText} = ${totalVal} → ${totalVal} ÷ ${b} = ${q}${r > 0 ? " ... " + r : ""}`,
      hint: `두 단계 문제예요! 먼저 전체 양(${totalExprText})을 구한 다음, ${jEuro(b)} 나누어 보세요.`,
      longDiv: { a: totalVal, b },
      steps: [
        { title: step1Title, math: step1Math, speech: step1Speech },
        {
          title: "나눗셈 계산하기",
          math: `${totalVal} ÷ ${b} = ${q}${r > 0 ? " ... " + r : ""}`,
          speech: `구한 전체 수 ${jEul(totalVal)} ${jEuro(b)} 나누면 몫이 ${q}${r > 0 ? `, 나머지가 ${jIeyo(r)}` : ", 나누어떨어져요"}.`,
        },
        finalStep,
      ],
    };
  }

  function makeBasicWord(id, a, b, difficulty, promptFn, qUnit, rUnit) {
    const q = Math.floor(a / b);
    const r = a % b;
    return {
      id,
      category: "basicword",
      categoryLabel: "기본 문장제",
      difficulty,
      prompt: promptFn(a, b),
      answerType: "qr",
      ans: q,
      ansRem: r,
      qUnit,
      rUnit,
      eq: `${a} ÷ ${b} = ${q}${r > 0 ? " ... " + r : ""}`,
      hint: `${a} 안에 ${jIGa(b)} 몇 번 들어가는지 어림한 뒤 세로셈으로 몫과 나머지를 함께 구해 보세요.`,
      longDiv: { a, b },
      steps: [
        {
          title: "식 세우기",
          math: `${a} ÷ ${b}`,
          speech: `전체 ${a}에서 ${b}씩 똑같이 나누는 식이에요.`,
        },
        {
          title: "몫과 나머지 구하기",
          math: `${a} ÷ ${b} = ${q} ... ${r}`,
          speech: `${a} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}.`,
        },
        {
          title: "검산으로 확인하기",
          math: r === 0 ? `${b} × ${q} = ${a}` : `${b} × ${q} + ${r} = ${a}`,
          speech:
            r === 0
              ? `${b} 곱하기 ${jEun(q)} ${a}로 딱 맞아요! 답은 ${q}${qUnit}, 나머지는 없어요.`
              : `${b} 곱하기 ${q} 더하기 ${jEun(r)} ${a}이고, ${jEun(r)} ${b}보다 작으니 완벽해요! 답은 ${q}${qUnit}, 나머지 ${r}${unitIeyo(rUnit)}.`,
        },
      ],
    };
  }

  const APPLIED_BANK = [
    /* ---------- 1. 나머지 올림 (10문제) ---------- */
    makeRoundUp(101, 125, 30, "보통", (a, b) => `사과 ${a}개를 한 바구니에 ${b}개씩 모두 담으려고 합니다. 바구니는 최소 몇 개 필요할까요?`, "개", "사과"),
    makeRoundUp(102, 185, 28, "보통", (a, b) => `현장 체험 학습에 가는 학생 ${a}명이 ${b}인승 버스에 모두 타려고 합니다. 버스는 최소 몇 대 필요할까요?`, "대", "학생"),
    makeRoundUp(103, 142, 16, "보통", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 들어가는 앨범에 모두 정리하려고 합니다. 앨범은 최소 몇 쪽 필요할까요?`, "쪽", "사진"),
    makeRoundUp(104, 215, 24, "보통", (a, b) => `달걀 ${a}개를 한 판에 ${b}개씩 들어가는 상자에 모두 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "달걀"),
    makeRoundUp(105, 97, 15, "보통", (a, b) => `책 ${a}권을 한 칸에 ${b}권씩 꽂을 수 있는 책장에 모두 꽂으려면 최소 몇 칸이 필요할까요?`, "칸", "책"),
    makeRoundUp(106, 263, 35, "도전", (a, b) => `캠핑에 참가한 사람 ${a}명이 한 텐트에 ${b}명씩 모두 자려고 합니다. 텐트는 최소 몇 동 필요할까요?`, "동", "사람"),
    makeRoundUp(107, 318, 42, "도전", (a, b) => `도서관에 새 책 ${a}권이 도착했습니다. 한 상자에 ${b}권씩 모두 포장해 옮기려면 상자는 최소 몇 개 필요할까요?`, "개", "책"),
    makeRoundUp(108, 173, 18, "도전", (a, b) => `수영장 셔틀버스에 한 번에 ${b}명씩 탈 수 있습니다. 기다리는 사람 ${a}명이 모두 이동하려면 버스는 최소 몇 번 운행해야 할까요?`, "번", "사람"),
    makeRoundUp(109, 405, 48, "도전", (a, b) => `음악회 관객 ${a}명을 한 구역에 ${b}명씩 모두 앉히려고 합니다. 구역은 최소 몇 개 필요할까요?`, "개", "관객"),
    makeRoundUp(110, 520, 64, "도전", (a, b) => `농장에서 딴 감귤 ${a}kg을 한 상자에 ${b}kg씩 모두 담으려 합니다. 상자는 최소 몇 개 필요할까요?`, "개", "감귤"),

    /* ---------- 2. 나머지 버림 (10문제) ---------- */
    makeRoundDown(201, 145, 30, "보통", (a, b) => `리본 ${a}cm로 길이 ${b}cm짜리 꽃다발 리본을 만들려고 합니다. 온전한 리본은 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm짜리 리본을 하나 더 만들 수 없어요.`),
    makeRoundDown(202, 230, 40, "보통", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장해 팔려고 합니다. 가득 채운 봉지는 최대 몇 봉지일까요?`, "봉지", (r, b) => `남은 ${r}장으로는 ${b}장짜리 봉지를 채울 수 없어요.`),
    makeRoundDown(203, 1950, 250, "보통", (a, b) => `민지는 ${a}원을 가지고 있습니다. 한 개에 ${b}원짜리 스티커를 최대 몇 개 살 수 있을까요?`, "개", (r, b) => `남은 ${r}원으로는 ${b}원짜리 스티커를 더 살 수 없어요.`),
    makeRoundDown(204, 164, 18, "보통", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰어 팔찌를 만들려고 합니다. 완성된 팔찌는 최대 몇 개일까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 팔찌 하나(${b}개)를 완성할 수 없어요.`),
    makeRoundDown(205, 286, 36, "도전", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 넣으려 합니다. 판매할 수 있는 선물상자는 최대 몇 개일까요?`, "개", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 안 돼서 선물상자로 완성할 수 없어요.`),
    makeRoundDown(206, 340, 45, "도전", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들려고 합니다. ${b}cm짜리 막대는 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`),
    makeRoundDown(207, 412, 52, "도전", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르려고 합니다. 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`),
    makeRoundDown(208, 375, 28, "도전", (a, b) => `공책에 붙일 우표가 ${a}장 있습니다. 한 묶음에 ${b}장씩 묶어 선물한다면 최대 몇 묶음까지 만들 수 있을까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음 하나를 만들기에 부족해요.`),
    makeRoundDown(209, 515, 60, "도전", (a, b) => `줄넘기 줄이 ${a}cm 있습니다. 한 줄에 ${b}cm씩 잘라 쓰려고 할 때 최대 몇 줄을 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄넘기를 못 만들어요.`),
    makeRoundDown(210, 628, 75, "도전", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 똑같이 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`),

    /* ---------- 3. 어떤 수 거꾸로 구하기 (10문제) ---------- */
    makeReverse(301, 24, 13, 5, "보통", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수는 얼마일까요?`),
    makeReverse(302, 36, 8, 12, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수는 얼마일까요?`),
    makeReverse(303, 18, 21, 7, "보통", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 원래 어떤 수는 얼마였을까요?`),
    makeReverse(304, 45, 11, 23, "도전", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수를 구해 보세요.`),
    makeReverse(305, 52, 9, 41, "도전", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈에서 나누어지는 수는 얼마일까요?`),
    makeReverse(306, 15, 12, 3, "도전", (d, q, r) => `어떤 수에 ${d}를 곱해야 할 것을 잘못하여 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 바르게 계산한 값은 얼마일까요?`, { kind: "wrongMul" }),
    makeReverse(307, 12, 16, 5, "도전", (d, q, r) => `어떤 수에 ${d}를 곱해야 할 것을 잘못하여 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 바르게 계산하면 얼마일까요?`, { kind: "wrongMul" }),
    makeReverse(308, 14, 10, 8, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 이 어떤 수를 ${jEuro(k)} 다시 나누면 몫과 나머지는 얼마일까요?`, { kind: "thenDivideBy", k: 16 }),
    makeReverse(309, 25, 11, 9, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 이 어떤 수를 ${jEuro(k)} 나누면 몫과 나머지는 각각 얼마일까요?`, { kind: "thenDivideBy", k: 20 }),
    makeReverse(310, 32, 14, 11, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 같은 수를 ${jEuro(k)} 나누면 몫과 나머지는 얼마일까요?`, { kind: "thenDivideBy", k: 30 }),

    /* ---------- 4. 나머지 성질 · 가장 큰 나머지 (10문제) ---------- */
    makeMaxRemOnly(401, 37, "보통", (d) => `어떤 수를 ${d}로 나누었을 때, 나올 수 있는 나머지 중에서 가장 큰 수는 얼마일까요?`),
    makeMaxRemOnly(402, 24, "보통", (d) => `어떤 수를 ${d}로 나누는 나눗셈에서 생길 수 있는 가장 큰 나머지는 얼마일까요?`),
    makeMaxRemOnly(403, 50, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 가장 큰 나머지를 구하세요.`),
    makeMaxRemOnly(404, 68, "보통", (d) => `나누는 수가 ${d}일 때, 가장 큰 나머지는 얼마가 될 수 있을까요?`),
    makeFromMaxRem(405, 7, 12, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}이고 가장 큰 나머지가 ${mr}이었습니다. 이때 나누어지는 수는 얼마일까요?`),
    makeFromMaxRem(406, 14, 8, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}였고, 나올 수 있는 가장 큰 나머지가 ${mr}이었습니다. 나누어지는 수는 얼마일까요?`),
    makeFromMaxRem(407, 19, 15, "도전", (mr, q) => `어떤 수로 나누었을 때 몫이 ${q}이고 가능한 가장 큰 나머지가 ${mr}이라면, 나누어지는 수는 얼마일까요?`),
    makeSmallestDivisor(408, 12, 6, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}이고 나머지가 ${rem}이었습니다. 가장 작은 나누어지는 수는 얼마일까요?`),
    makeSmallestDivisor(409, 17, 9, "도전", (rem, q) => `어떤 수를 두 자리 수로 나누었더니 몫이 ${q}이고 나머지가 ${rem}이었습니다. 가능한 나누어지는 수 중 가장 작은 수는?`),
    makeSmallestDivisor(410, 23, 11, "도전", (rem, q) => `어떤 나눗셈에서 몫이 ${q}이고 나머지가 ${rem}이었습니다. 이때 나누어지는 수 중 가장 작은 수는 얼마일까요?`),

    /* ---------- 5. 복합 실생활 응용 (10문제) ---------- */
    makeMultiStep(501, "18 × 14", 18 * 14, 28, "exact", "일", "보통",
      "지우는 하루에 18쪽씩 14일 동안 읽으면 다 읽는 책을 가지고 있습니다. 이 책을 하루에 28쪽씩 읽는다면 며칠이 걸릴까요?",
      "전체 쪽수 구하기", "18 × 14 = 252쪽", "하루에 18쪽씩 14일이니까 18 곱하기 14는 252쪽이에요."),
    makeMultiStep(502, "24 × 15", 24 * 15, 30, "exact", "상자", "보통",
      "한 판에 24개씩 들어 있는 귤 상자가 15판 있습니다. 이 귤을 한 상자에 30개씩 다시 담으면 몇 상자가 될까요?",
      "전체 귤 개수 구하기", "24 × 15 = 360개", "24개씩 15판이므로 24 곱하기 15는 360개예요."),
    makeMultiStep(503, "35 × 12", 35 * 12, 40, "roundup", "개", "도전",
      "공장에서 하루에 인형을 35개씩 12일 동안 만들었습니다. 만든 인형을 한 상자에 40개씩 모두 담으려면 상자는 최소 몇 개 필요할까요?",
      "전체 인형 개수 구하기", "35 × 12 = 420개", "35개씩 12일이니까 모두 420개의 인형을 만들었어요."),
    makeMultiStep(504, "16 × 18", 16 * 18, 25, "rounddown", "묶음", "도전",
      "학급이 16모둠이고 한 모둠당 색연필이 18자루씩 있습니다. 이 색연필을 25자루씩 한 묶음으로 묶으면 최대 몇 묶음이 될까요?",
      "전체 색연필 수 구하기", "16 × 18 = 288자루", "16모둠에 18자루씩이므로 모두 288자루예요."),
    makeMultiStep(505, "28 × 9", 28 * 9, 36, "exact", "대", "보통",
      "4학년이 9개 반이고 한 반에 학생이 28명씩 있습니다. 36인승 버스에 나누어 타면 버스는 모두 몇 대가 꼭 필요할까요?",
      "전체 학생 수 구하기", "28 × 9 = 252명", "28명씩 9반이므로 전체 학생은 252명이에요."),
    makeMultiStep(506, "120 + 135", 120 + 135, 30, "roundup", "개", "보통",
      "도화지가 어제 120장, 오늘 135장 들어왔습니다. 이 도화지를 한 봉지에 30장씩 모두 넣으려면 봉지는 최소 몇 개 필요할까요?",
      "전체 도화지 수 구하기", "120 + 135 = 255장", "어제와 오늘 도화지를 더하면 120 더하기 135는 255장이에요."),
    makeMultiStep(507, "48 × 10", 48 * 10, 32, "exact", "명", "도전",
      "하루에 48mL씩 마실 수 있는 주스 병이 10병 있습니다. 한 사람에게 32mL씩 똑같이 나누어 주면 몇 명에게 딱 나누어 줄 수 있을까요?",
      "전체 주스 양 구하기", "48 × 10 = 480mL", "48mL씩 10병이므로 전체 주스는 480mL예요."),
    makeMultiStep(508, "320 − 65", 320 - 65, 25, "rounddown", "봉지", "도전",
      "딸기가 320개 있었는데 65개는 가족들과 먹었습니다. 남은 딸기를 한 봉지에 25개씩 담으면 최대 몇 봉지가 될까요?",
      "남은 딸기 개수 구하기", "320 − 65 = 255개", "먹은 65개를 빼면 320 빼기 65는 255개가 남아요."),
    makeMultiStep(509, "15 × 24", 15 * 24, 48, "roundup", "상자", "도전",
      "어린이집에 우유가 하루에 15팩씩 24일치 배달되었습니다. 한 상자에 48팩씩 모두 보관하려면 상자는 최소 몇 개 필요할까요?",
      "전체 우유 팩 수 구하기", "15 × 24 = 360팩", "15팩씩 24일이니까 360팩이에요."),
    makeMultiStep(510, "42 × 11", 42 * 11, 22, "exact", "줄", "도전",
      "의자 42개씩 놓인 구역이 11개 있습니다. 이 의자를 한 줄에 22개씩 똑같이 다시 놓으면 모두 몇 줄이 될까요?",
      "전체 의자 수 구하기", "42 × 11 = 462개", "42개씩 11구역이므로 의자는 모두 462개예요."),

    /* ---------- 6. 기본 문장제 심화 (몫과 나머지 모두, 10문제) ---------- */
    makeBasicWord(601, 275, 40, "보통", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개"),
    makeBasicWord(602, 198, 24, "보통", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개"),
    makeBasicWord(603, 356, 48, "보통", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권"),
    makeBasicWord(604, 487, 32, "도전", (a, b) => `스티커 ${a}장을 한 모둠에 ${b}장씩 나누어 주면 몇 모둠에 줄 수 있고, 몇 장이 남을까요?`, "모둠", "장"),
    makeBasicWord(605, 650, 32, "도전", (a, b) => `토마토 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 가득 채운 상자는 몇 상자이고, 남는 토마토는 몇 개일까요?`, "상자", "개"),
    makeBasicWord(606, 742, 35, "도전", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 가득 찬 병은 몇 병이고, 몇 마리가 남을까요?`, "병", "마리"),
    makeBasicWord(607, 538, 26, "도전", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 정리하면 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루"),
    makeBasicWord(608, 829, 41, "도전", (a, b) => `벽돌 ${a}장을 한 트럭에 ${b}장씩 실으려고 합니다. 가득 실은 트럭은 몇 대이고, 몇 장이 남을까요?`, "대", "장"),
    makeBasicWord(609, 910, 30, "도전", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 완성되고, 몇 개가 남을까요?`, "봉지", "개"),
    makeBasicWord(610, 617, 56, "도전", (a, b) => `우유팩 ${a}개를 재활용 상자 하나에 ${b}개씩 담으려 합니다. 가득 채운 상자는 몇 상자이고, 몇 개가 남을까요?`, "상자", "개"),
  ];

  window.APPLIED_DIVISION_BANK = APPLIED_BANK;
})();
