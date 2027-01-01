/* =========================================================================
   초등 4학년 나눗셈 응용·서술형·문장제 400문제 은행 (100% 오리지널 · 수식 자동 검증)
   ■ 4단계 단계별 구성: 1단계 초급 100 · 2단계 중급 100 · 3단계 응용 100 · 4단계 심화 100
   ■ 6개 유형: roundup(나머지 올림) · rounddown(나머지 버림) · reverse(어떤 수 구하기)
               remprop(나머지 성질) · multistep(복합 응용) · basicword(기본 문장제)
   ■ 기존 60문제(ID 101~610)는 그대로 보존하고, 각 문제에 level(1~4)·levelLabel을 붙였습니다.
   ■ 새 문제(ID 1001~1340)는 모두 공장 함수(make*)+검산 가능한 식으로만 만들었습니다.
========================================================================= */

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
  const jJosa = (n, withB, withoutB) => `${n}${batchim(n) ? withB : withoutB}`;
  const jIgo = (n) => jJosa(n, "이고", "고");
  const jInikka = (n) => jJosa(n, "이니까", "니까");
  const jIeot = (n) => jJosa(n, "이었", "였");
  const jIryeomyeon = (n) => jJosa(n, "이려면", "려면");
  const jRamyeon = (n) => jJosa(n, "이라면", "라면");
  const nBatchim = (w) => { const code = w.charCodeAt(w.length - 1); return code >= 0xac00 && code <= 0xd7a3 ? (code - 0xac00) % 28 !== 0 : false; };
  const nJosa = (w, withB, withoutB) => `${w}${nBatchim(w) ? withB : withoutB}`;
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
      hint: `먼저 ${a} ÷ ${b}의 몫과 나머지를 구해 보세요. 남은 ${jEul(r)} 그냥 둘 수 있을까요, 아니면 1${nJosa(container, "이", "가")} 더 필요할까요?`,
      longDiv: { a, b },
      steps: [
        {
          title: "식 세우기",
          math: `${a} ÷ ${b}`,
          speech: `${item} 전체 ${jEul(a)} ${jEuro(b)} 나누면 돼요.`,
        },
        {
          title: "몫과 나머지 구하기",
          math: `${a} ÷ ${b} = ${q} ... ${r}`,
          speech: `${a} 나누기 ${jEun(b)} 몫이 ${q}, 나머지가 ${jIeyo(r)}. 검산하면 ${b} 곱하기 ${q} 더하기 ${jEun(r)} ${jIeyo(a)}.`,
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
      hint: `먼저 ${a} ÷ ${jEul(b)} 계산해 보세요. 남은 양만으로 온전한 1개(또는 한 묶음)를 더 만들거나 살 수 있을까요?`,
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
            speech: `잘못 나눈 식을 검산식으로 되돌려요! ${divisor} 곱하기 ${jEun(q)} ${jIeyo(divisor * q)}. 여기에 나머지 ${jEul(r)} 더하면 어떤 수는 ${jIeyo(orig)}.`,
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
        hint: `1단계: 검산식으로 어떤 수를 먼저 찾아요. 2단계: 그 수를 ${jEuro(k)} 다시 나누어 몫과 나머지를 구해요!`,
        longDiv: { a: orig, b: k },
        steps: [
          {
            title: "어떤 수 구하기",
            math: `${divisor} × ${q} + ${r} = ${orig}`,
            speech: `어떤 수를 ${jEuro(divisor)} 나누어 몫이 ${q}, 나머지가 ${jIeot(r)}으니 거꾸로 곱하고 더해요. 어떤 수는 ${jIeyo(orig)}.`,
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
          speech: `${divisor} 곱하기 ${jEun(q)} ${jIeyo(divisor * q)}. 여기에 ${jEul(r)} 더하면 답은 ${jIeyo(orig)}.`,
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
      hint: `가장 큰 나머지가 ${jRamyeon(maxRem)}, 나누는 수는 그것보다 1 큰 수예요! 그다음 검산식으로 나누어지는 수를 구해요.`,
      longDiv: null,
      steps: [
        {
          title: "나누는 수 찾기",
          math: `${maxRem} + 1 = ${divisor}`,
          speech: `나올 수 있는 가장 큰 나머지가 ${jInikka(maxRem)}, 나누는 수는 1 더 큰 ${jIeyo(divisor)}.`,
        },
        {
          title: "검산식으로 나누어지는 수 구하기",
          math: `${divisor} × ${q} + ${maxRem} = ${orig}`,
          speech: `${divisor} 곱하기 ${jEun(q)} ${jIeyo(divisor * q)}. 여기에 나머지 ${jEul(maxRem)} 더하면 답은 ${jIeyo(orig)}.`,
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
      hint: `나머지로 ${jIGa(rem)} 나오려면 나누는 수는 ${rem}보다 커야 해요. 가장 작은 나누는 수부터 찾아볼까요?`,
      longDiv: null,
      steps: [
        {
          title: "가장 작은 나누는 수 찾기",
          math: `나누는 수 > ${rem} → 최소 ${divisor}`,
          speech: `나머지가 ${jIryeomyeon(rem)} 나누는 수는 ${rem}보다 커야 하므로 가장 작은 나누는 수는 ${jIeyo(divisor)}.`,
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
              ? `${b} 곱하기 ${jEun(q)} ${jEuro(a)} 딱 맞아요! 답은 ${q}${qUnit}, 나머지는 없어요.`
              : `${b} 곱하기 ${q} 더하기 ${jEun(r)} ${jIeyo(a)}. 그리고 ${jEun(r)} ${b}보다 작으니 완벽해요! 답은 ${q}${qUnit}, 나머지 ${r}${unitIeyo(rUnit)}.`,
        },
      ],
    };
  }

  /* ----- 새 공장(심화·응용 유형): 넓이→변→둘레, 비율 합/차, 마지막 칸 채우기, 잘못 나눈 수 되돌리기, 나머지와 범위 추론 ----- */

  function makeAreaPerimeter(id, area, side, difficulty, promptFn) {
    const other = area / side;
    if (!Number.isInteger(other)) throw new Error(`AreaPerimeter #${id}: ${area} ÷ ${side} is not exact`);
    const perim = (side + other) * 2;
    return {
      id,
      category: "multistep",
      categoryLabel: "복합 응용",
      difficulty,
      prompt: promptFn(area, side),
      answerType: "single",
      ans: perim,
      ansRem: 0,
      unit: "cm",
      eq: `${area} ÷ ${side} = ${other} → (${side} + ${other}) × 2 = ${perim}`,
      hint: `직사각형의 넓이는 (가로) × (세로)예요. 넓이 ${area}cm²를 아는 변 ${side}cm로 나누면 다른 한 변이 나와요. 그다음 (가로 + 세로) × 2로 둘레를 구해요!`,
      longDiv: { a: area, b: side },
      steps: [
        {
          title: "다른 한 변 구하기",
          math: `${area} ÷ ${side} = ${other}`,
          speech: `직사각형의 넓이는 가로 곱하기 세로예요. 넓이 ${area}제곱센티미터를 아는 변 ${side}센티미터로 나누면 다른 한 변은 ${jIeyo(other)}.`,
        },
        {
          title: "둘레 구하기",
          math: `(${side} + ${other}) × 2 = ${perim}`,
          speech: `가로와 세로를 더하면 ${side + other}, 여기에 2를 곱하면 둘레는 ${jIeyo(perim)}.`,
        },
      ],
    };
  }

  function makeRatioSum(id, total, k, difficulty, promptFn, ask) {
    const part = total / (k + 1);
    if (!Number.isInteger(part)) throw new Error(`RatioSum #${id}: ${total} ÷ ${k + 1} is not exact`);
    const big = part * k;
    const ans = ask === "large" ? big : part;
    return {
      id,
      category: "multistep",
      categoryLabel: "복합 응용",
      difficulty,
      prompt: promptFn(total, k),
      answerType: "single",
      ans,
      ansRem: 0,
      unit: "",
      eq: `${total} ÷ (1 + ${k}) = ${part}${ask === "large" ? ` → ${part} × ${k} = ${big}` : ""}`,
      hint: `작은 쪽을 1묶음이라고 하면 큰 쪽은 ${k}묶음이에요. 그래서 전체는 (1 + ${k})묶음! 전체 ${jEul(total)} ${jEuro(k + 1)} 나누면 1묶음의 크기를 알 수 있어요.`,
      longDiv: { a: total, b: k + 1 },
      steps: [
        {
          title: "전체를 몇 묶음으로 보기",
          math: `1 + ${k} = ${k + 1}묶음`,
          speech: `작은 쪽을 1묶음이라 하면 큰 쪽은 ${k}묶음이니까, 전체는 모두 ${k + 1}묶음이에요.`,
        },
        {
          title: "1묶음(작은 쪽) 구하기",
          math: `${total} ÷ ${k + 1} = ${part}`,
          speech: `전체 ${jEul(total)} ${jEuro(k + 1)} 나누면 1묶음은 ${jIeyo(part)}.`,
        },
        {
          title: ask === "large" ? "큰 쪽 구하기" : "작은 쪽 확인하기",
          math: ask === "large" ? `${part} × ${k} = ${big}` : `${part}`,
          speech: ask === "large"
            ? `큰 쪽은 ${part} × ${k} = ${big}. 그래서 답은 ${jIeyo(ans)}.`
            : `작은 쪽은 1묶음 그대로라서 답은 ${jIeyo(ans)}.`,
        },
      ],
    };
  }

  function makeRatioDiff(id, diff, k, difficulty, promptFn, ask) {
    const part = diff / (k - 1);
    if (!Number.isInteger(part)) throw new Error(`RatioDiff #${id}: ${diff} ÷ ${k - 1} is not exact`);
    const big = part * k;
    const ans = ask === "large" ? big : part;
    return {
      id,
      category: "multistep",
      categoryLabel: "복합 응용",
      difficulty,
      prompt: promptFn(diff, k),
      answerType: "single",
      ans,
      ansRem: 0,
      unit: "",
      eq: `${diff} ÷ (${k} − 1) = ${part}${ask === "large" ? ` → ${part} × ${k} = ${big}` : ""}`,
      hint: `작은 쪽을 1묶음이라 하면 큰 쪽은 ${k}묶음이에요. 두 쪽의 차이는 (${k} − 1)묶음이니까, 차이 ${jEul(diff)} ${jEuro(k - 1)} 나누면 1묶음의 크기를 알 수 있어요.`,
      longDiv: { a: diff, b: k - 1 },
      steps: [
        {
          title: "차이는 몇 묶음인지 보기",
          math: `${k} − 1 = ${k - 1}묶음`,
          speech: `큰 쪽이 ${k}묶음, 작은 쪽이 1묶음이니까 두 쪽의 차이는 ${k - 1}묶음이에요.`,
        },
        {
          title: "1묶음(작은 쪽) 구하기",
          math: `${diff} ÷ ${k - 1} = ${part}`,
          speech: `차이 ${jEul(diff)} ${jEuro(k - 1)} 나누면 1묶음은 ${jIeyo(part)}.`,
        },
        {
          title: ask === "large" ? "큰 쪽 구하기" : "작은 쪽 확인하기",
          math: ask === "large" ? `${part} × ${k} = ${big}` : `${part}`,
          speech: ask === "large"
            ? `큰 쪽은 ${part} × ${k} = ${big}. 그래서 답은 ${jIeyo(ans)}.`
            : `작은 쪽은 1묶음 그대로라서 답은 ${jIeyo(ans)}.`,
        },
      ],
    };
  }

  function makeLastBox(id, total, perBox, difficulty, promptFn, unit) {
    const q = Math.floor(total / perBox);
    const r = total % perBox;
    if (r === 0) throw new Error(`LastBox #${id} must have a non-zero remainder: ${total}÷${perBox}`);
    const ans = perBox - r;
    return {
      id,
      category: "roundup",
      categoryLabel: "나머지 올림",
      difficulty,
      prompt: promptFn(total, perBox),
      answerType: "single",
      ans,
      ansRem: 0,
      unit,
      eq: `${total} ÷ ${perBox} = ${q} ... ${r} → ${perBox} − ${r} = ${ans}`,
      hint: `먼저 ${total} ÷ ${jEuro(perBox)} 가득 찬 칸의 수와 남는 양을 구해요. 마지막 칸은 아직 꽉 차지 않았으니, 모자란 만큼만 더 있으면 돼요!`,
      longDiv: { a: total, b: perBox },
      steps: [
        {
          title: "몫과 나머지 구하기",
          math: `${total} ÷ ${perBox} = ${q} ... ${r}`,
          speech: `${total} 나누기 ${jEun(perBox)} 몫이 ${q}, 나머지가 ${jIeyo(r)}. 그래서 마지막 칸에 들어 있는 양은 ${r}${unitIeyo(unit)}.`,
        },
        {
          title: "꽉 채우려면 몇 개 더?",
          math: `${perBox} − ${r} = ${ans}`,
          speech: `마지막 칸을 꽉 채우려면 ${perBox} 빼기 ${r}, ${ans}${unit}만 더 있으면 돼요. 그래서 답은 ${ans}${unitIeyo(unit)}.`,
        },
      ],
    };
  }

  function makeWrongDivisor(id, wrongD, q1, r1, trueD, difficulty, promptFn) {
    const num = wrongD * q1 + r1;
    const q2 = Math.floor(num / trueD);
    const r2 = num % trueD;
    return {
      id,
      category: "reverse",
      categoryLabel: "어떤 수 구하기",
      difficulty,
      prompt: promptFn(wrongD, q1, r1, trueD),
      answerType: "qr",
      ans: q2,
      ansRem: r2,
      qUnit: "",
      rUnit: "",
      eq: `어떤 수 = ${wrongD} × ${q1} + ${r1} = ${num} → ${num} ÷ ${trueD} = ${q2} ... ${r2}`,
      hint: `잘못 나눈 식을 검산식으로 되돌려 '어떤 수'를 먼저 구해요: ${wrongD} × ${q1} + ${r1}. 그다음 그 수를 ${jEuro(trueD)} 바르게 나누면 돼요!`,
      longDiv: { a: num, b: trueD },
      steps: [
        {
          title: "어떤 수 거꾸로 구하기",
          math: `${wrongD} × ${q1} + ${r1} = ${num}`,
          speech: `잘못 나눈 식을 검산식으로 되돌려요. ${wrongD} 곱하기 ${jEun(q1)} ${wrongD * q1}, 여기에 나머지 ${jEul(r1)} 더하면 어떤 수는 ${jIeyo(num)}.`,
        },
        {
          title: "바르게 다시 나누기",
          math: `${num} ÷ ${trueD} = ${q2} ... ${r2}`,
          speech: `이제 ${jEul(num)} ${jEuro(trueD)} 바르게 나누면 몫은 ${q2}, 나머지는 ${jIeyo(r2)}.`,
        },
      ],
    };
  }

  function makeMaxUnderBound(id, d, r, bound, difficulty, promptFn) {
    const q = Math.floor((bound - 1 - r) / d);
    if (q < 1) throw new Error(`MaxUnderBound #${id}: no valid quotient for ${d}q+${r} < ${bound}`);
    const ans = d * q + r;
    const top = bound - 1 - r;
    return {
      id,
      category: "remprop",
      categoryLabel: "나머지 성질",
      difficulty,
      prompt: promptFn(d, r, bound),
      answerType: "single",
      ans,
      ansRem: 0,
      unit: "",
      eq: `${d} × □ + ${r} < ${bound} → □는 최대 ${q} → ${d} × ${q} + ${r} = ${ans}`,
      hint: `나누어지는 수는 ${d} × (몫) + ${jIeyo(r)}. 이 수가 ${bound}보다 작아야 하니, 몫이 가장 클 때가 언제인지 먼저 찾아보세요!`,
      longDiv: { a: ans, b: d },
      steps: [
        {
          title: "몫이 가장 클 때 찾기",
          math: `${bound - 1} − ${r} = ${top} → ${top} ÷ ${d} = ${q} ... ${top % d}`,
          speech: `${bound}보다 작은 수 중 가장 큰 수는 ${bound - 1}. 여기서 나머지 ${jEul(r)} 빼면 ${jIgo(top)}, ${jEul(top)} ${jEuro(d)} 나누면 몫은 ${q}보다 클 수 없어요.`,
        },
        {
          title: "가장 큰 나누어지는 수 구하기",
          math: `${d} × ${q} + ${r} = ${ans}`,
          speech: `몫이 ${q}일 때 가장 크니까, ${d} 곱하기 ${q} 더하기 ${jEun(r)} ${jIeyo(ans)}.`,
        },
      ],
    };
  }

  const LEVEL_LABELS = { 1: "초급", 2: "중급", 3: "응용", 4: "심화" };
  function lv(level, item) {
    item.level = level;
    item.levelLabel = LEVEL_LABELS[level];
    return item;
  }

  const APPLIED_BANK = [

    /* =====================================================================
       1단계 · 초급 (100문제)
       ===================================================================== */
    /* --- 1단계 나머지 올림 (15문제: 기존 0 + 신규 15) --- */
    lv(1, makeRoundUp(1001, 157, 30, "기본", (a, b) => `달걀 ${a}개를 한 판에 ${b}개씩 모두 담으려면 판은 최소 몇 개 필요할까요?`, "개", "달걀")),
    lv(1, makeRoundUp(1002, 102, 30, "기본", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 모두 담으려면 통은 최소 몇 개 필요할까요?`, "개", "연필")),
    lv(1, makeRoundUp(1003, 209, 40, "기본", (a, b) => `학생 ${a}명이 ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(1, makeRoundUp(1004, 113, 25, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 담으려면 봉지는 최소 몇 개 필요할까요?`, "개", "색종이")),
    lv(1, makeRoundUp(1005, 205, 60, "기본", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 붙이는 앨범에 모두 붙이려면 앨범은 최소 몇 쪽 필요할까요?`, "쪽", "사진")),
    lv(1, makeRoundUp(1006, 171, 32, "기본", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려면 주머니는 최소 몇 개 필요할까요?`, "개", "구슬")),
    lv(1, makeRoundUp(1007, 149, 24, "기본", (a, b) => `종이컵 ${a}개를 한 묶음에 ${b}개씩 포장하려면 묶음은 최소 몇 묶음 필요할까요?`, "묶음", "종이컵")),
    lv(1, makeRoundUp(1008, 218, 50, "기본", (a, b) => `동화책 ${a}권을 한 칸에 ${b}권씩 꽂으려면 칸은 최소 몇 칸 필요할까요?`, "칸", "동화책")),
    lv(1, makeRoundUp(1009, 230, 35, "기본", (a, b) => `빵 ${a}개를 한 상자에 ${b}개씩 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "빵")),
    lv(1, makeRoundUp(1010, 149, 28, "기본", (a, b) => `사과 ${a}개를 한 바구니에 ${b}개씩 모두 담으려면 바구니는 최소 몇 개 필요할까요?`, "개", "사과")),
    lv(1, makeRoundUp(1011, 331, 45, "기본", (a, b) => `달걀 ${a}개를 한 판에 ${b}개씩 담으려고 합니다. 판은 최소 몇 개 필요할까요?`, "개", "달걀")),
    lv(1, makeRoundUp(1012, 224, 36, "기본", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 통은 최소 몇 개 필요할까요?`, "개", "연필")),
    lv(1, makeRoundUp(1013, 279, 62, "기본", (a, b) => `학생 ${a}명이 ${b}인승 버스에 나누어 타려면 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(1, makeRoundUp(1014, 297, 54, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 나누어 담으려면 봉지는 최소 몇 개 필요할까요?`, "개", "색종이")),
    lv(1, makeRoundUp(1015, 266, 75, "기본", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 붙이려면 앨범은 최소 몇 쪽 필요할까요?`, "쪽", "사진")),
    /* --- 1단계 나머지 버림 (15문제: 기존 0 + 신규 15) --- */
    lv(1, makeRoundDown(1016, 118, 25, "기본", (a, b) => `리본 ${a}cm를 ${b}cm씩 잘라 꽃다발 리본을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm 리본을 하나 더 만들 수 없어요.`)),
    lv(1, makeRoundDown(1017, 134, 20, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장하면 가득 찬 봉지는 최대 몇 봉지일까요?`, "봉지", (r, b) => `남은 ${r}장으로는 ${b}장짜리 봉지를 채울 수 없어요.`)),
    lv(1, makeRoundDown(1018, 67, 12, "기본", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰면 팔찌는 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 팔찌 하나(${b}개)를 다 만들 수 없어요.`)),
    lv(1, makeRoundDown(1019, 1350, 200, "기본", (a, b) => `민지는 ${a}원을 가지고 있습니다. 한 개에 ${b}원짜리 사탕을 최대 몇 개 살 수 있을까요?`, "개", (r, b) => `남은 ${r}원으로는 ${b}원짜리 사탕을 더 살 수 없어요.`)),
    lv(1, makeRoundDown(1020, 172, 30, "기본", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들면 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`)),
    lv(1, makeRoundDown(1021, 235, 50, "기본", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르면 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`)),
    lv(1, makeRoundDown(1022, 233, 40, "기본", (a, b) => `줄넘기 줄 ${a}cm를 한 줄에 ${b}cm씩 잘라 쓰면 최대 몇 줄 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄넘기를 못 만들어요.`)),
    lv(1, makeRoundDown(1023, 83, 18, "기본", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`)),
    lv(1, makeRoundDown(1024, 133, 24, "기본", (a, b) => `공책에 붙일 우표 ${a}장을 한 묶음에 ${b}장씩 묶으면 최대 몇 묶음 만들 수 있을까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음 하나를 만들기에 부족해요.`)),
    lv(1, makeRoundDown(1025, 163, 36, "기본", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 넣으면 선물상자는 최대 몇 개일까요?`, "개", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 안 돼서 선물상자로 완성할 수 없어요.`)),
    lv(1, makeRoundDown(1026, 163, 45, "기본", (a, b) => `리본 ${a}cm로 ${b}cm짜리 선물 끈을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm짜리 끈을 만들 수 없어요.`)),
    lv(1, makeRoundDown(1027, 124, 27, "기본", (a, b) => `색종이 ${a}장을 한 묶음에 ${b}장씩 묶으면 최대 몇 묶음이 될까요?`, "묶음", (r, b) => `남은 ${r}장은 한 묶음(${b}장)이 되지 않아요.`)),
    lv(1, makeRoundDown(1028, 105, 16, "기본", (a, b) => `구슬 ${a}개를 한 봉지에 ${b}개씩 담으면 가득 찬 봉지는 최대 몇 봉지일까요?`, "봉지", (r, b) => `남은 ${r}개로는 한 봉지(${b}개)를 채울 수 없어요.`)),
    lv(1, makeRoundDown(1029, 197, 52, "기본", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 젓가락을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 젓가락을 만들 수 없어요.`)),
    lv(1, makeRoundDown(1030, 870, 250, "기본", (a, b) => `준서는 ${a}원을 가지고 있습니다. 한 개에 ${b}원짜리 지우개를 최대 몇 개 살 수 있을까요?`, "개", (r, b) => `남은 ${r}원으로는 ${b}원짜리 지우개를 더 살 수 없어요.`)),
    /* --- 1단계 어떤 수 구하기 (12문제: 기존 0 + 신규 12) --- */
    lv(1, makeReverse(1031, 6, 7, 4, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마일까요?`)),
    lv(1, makeReverse(1032, 8, 9, 5, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 어떤 수였을까요?`)),
    lv(1, makeReverse(1033, 7, 8, 3, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마인지 구하세요.`)),
    lv(1, makeReverse(1034, 30, 4, 17, "기본", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈이 있습니다. 나누어지는 수는 얼마일까요?`)),
    lv(1, makeReverse(1035, 40, 3, 25, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나눈 나눗셈의 몫은 ${q}, 나머지는 ${jIeot(r)}습니다. 어떤 수를 구해 보세요.`)),
    lv(1, makeReverse(1036, 9, 6, 8, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었을 때 몫이 ${q}, 나머지가 ${jIeot(r)}다면 그 어떤 수는 얼마일까요?`)),
    lv(1, makeReverse(1037, 4, 8, 3, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 처음 수는 얼마일까요?`)),
    lv(1, makeReverse(1038, 20, 5, 13, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마일까요?`)),
    lv(1, makeReverse(1039, 5, 7, 2, "기본", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈의 나누어지는 수를 구하세요.`)),
    lv(1, makeReverse(1040, 50, 3, 28, "기본", (d, q, r) => `검산식 (나누는 수) × (몫) + (나머지)를 이용해 보세요. 나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}일 때 나누어지는 수는 얼마일까요?`)),
    lv(1, makeReverse(1041, 8, 4, 7, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 이 어떤 수는 얼마일까요?`)),
    lv(1, makeReverse(1042, 30, 6, 19, "기본", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 그 어떤 수를 구해 보세요.`)),
    /* --- 1단계 나머지 성질 (16문제: 기존 4 + 신규 12) --- */
    lv(1, makeMaxRemOnly(401, 37, "보통", (d) => `어떤 수를 ${d}로 나누었을 때, 나올 수 있는 나머지 중에서 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(402, 24, "보통", (d) => `어떤 수를 ${d}로 나누는 나눗셈에서 생길 수 있는 가장 큰 나머지는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(403, 50, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 가장 큰 나머지를 구하세요.`)),
    lv(1, makeMaxRemOnly(404, 68, "보통", (d) => `나누는 수가 ${d}일 때, 가장 큰 나머지는 얼마가 될 수 있을까요?`)),
    lv(1, makeMaxRemOnly(1043, 12, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 나머지 중에서 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1044, 15, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누는 나눗셈에서 생길 수 있는 가장 큰 나머지는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1045, 18, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 가장 큰 나머지를 구하세요.`)),
    lv(1, makeMaxRemOnly(1046, 21, "기본", (d) => `나누는 수가 ${d}일 때, 가장 큰 나머지는 얼마가 될 수 있을까요?`)),
    lv(1, makeMaxRemOnly(1047, 24, "기본", (d) => `${jEuro(d)} 나눌 때 나올 수 있는 가장 큰 나머지는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1048, 27, "기본", (d) => `몇몇 수를 ${jEuro(d)} 나누었더니 나머지가 생겼습니다. 나머지가 될 수 있는 수 중 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1049, 32, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 나머지 중 가장 큰 수를 구해 보세요.`)),
    lv(1, makeMaxRemOnly(1050, 36, "기본", (d) => `친구 ${d}명에게 똑같이 나누어 주는 나눗셈이 있습니다. 나머지로 나올 수 있는 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1051, 40, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누었더니 나머지가 있었습니다. 나머지가 될 수 있는 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1052, 45, "기본", (d) => `나누는 수가 ${d}인 나눗셈에서 나머지로 나올 수 있는 가장 큰 수를 구하세요.`)),
    lv(1, makeMaxRemOnly(1053, 50, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나머지로 나올 수 있는 가장 큰 수는 얼마일까요?`)),
    lv(1, makeMaxRemOnly(1054, 29, "기본", (d) => `어떤 수를 ${jEuro(d)} 나누는 나눗셈에서 나머지는 여러 가지가 나올 수 있어요. 그중 가장 큰 나머지는 얼마일까요?`)),
    /* --- 1단계 복합 응용 (8문제: 기존 0 + 신규 8) --- */
    lv(1, makeMultiStep(1055, "24 × 3", 72, 8, "exact", "개", "기본", "한 상자에 귤이 24개씩 들어 있습니다. 이런 상자가 3개 있으면 귤은 모두 몇 개일까요? 이 귤을 8명에게 똑같이 나누면 한 사람은 몇 개씩 받을까요?", "전체 귤 개수 구하기", "24 × 3 = 72개", "24개씩 3상자이므로 24 곱하기 3은 72개예요.")),
    lv(1, makeMultiStep(1056, "15 × 4", 60, 6, "exact", "개", "기본", "사과가 한 봉지에 15개씩 4봉지 있습니다. 모두 몇 개인지 구한 다음, 6명에게 똑같이 나누면 한 사람은 몇 개일까요?", "전체 사과 개수 구하기", "15 × 4 = 60개", "15개씩 4봉지이므로 15 곱하기 4는 60개예요.")),
    lv(1, makeMultiStep(1057, "12 × 5", 60, 6, "exact", "쪽", "기본", "책을 하루에 12쪽씩 5일 동안 읽었습니다. 모두 몇 쪽인지 구하고, 이를 6일 동안 똑같이 나누어 읽으려면 하루에 몇 쪽씩 읽어야 할까요?", "전체 쪽수 구하기", "12 × 5 = 60쪽", "하루 12쪽씩 5일이니까 12 곱하기 5는 60쪽이에요.")),
    lv(1, makeMultiStep(1058, "18 × 2", 36, 4, "exact", "자루", "기본", "색연필이 한 통에 18자루씩 2통 있습니다. 모두 몇 자루인지 구한 뒤, 4명에게 똑같이 나누면 한 사람은 몇 자루일까요?", "전체 색연필 수 구하기", "18 × 2 = 36자루", "18자루씩 2통이므로 18 곱하기 2는 36자루예요.")),
    lv(1, makeMultiStep(1059, "32 × 3", 96, 8, "exact", "개", "기본", "초콜릿이 한 상자에 32개씩 3상자 있습니다. 이 초콜릿을 8봉지에 똑같이 나누려면 한 봉지에 몇 개씩 넣어야 할까요?", "전체 초콜릿 수 구하기", "32 × 3 = 96개", "32개씩 3상자이므로 32 곱하기 3은 96개예요.")),
    lv(1, makeMultiStep(1060, "25 × 4", 100, 5, "exact", "개", "기본", "딸기가 한 바구니에 25개씩 4바구니 있습니다. 5명이 똑같이 나누어 먹으려면 한 사람은 몇 개씩 먹을까요?", "전체 딸기 개수 구하기", "25 × 4 = 100개", "25개씩 4바구니이므로 25 곱하기 4는 100개예요.")),
    lv(1, makeMultiStep(1061, "14 × 3", 42, 6, "exact", "개", "기본", "지우개가 한 묶음에 14개씩 3묶음 있습니다. 6명에게 똑같이 나누어 주면 한 사람은 몇 개일까요?", "전체 지우개 수 구하기", "14 × 3 = 42개", "14개씩 3묶음이므로 14 곱하기 3은 42개예요.")),
    lv(1, makeMultiStep(1062, "15 × 4", 60, 7, "roundup", "번", "기본", "하루에 15쪽씩 4일 동안 읽은 책을 한 번에 7쪽씩 나누어 읽으려고 합니다. 다 읽으려면 모두 몇 번 읽어야 할까요?", "전체 쪽수 구하기", "15 × 4 = 60쪽", "하루 15쪽씩 4일이니까 모두 60쪽이에요.")),
    /* --- 1단계 기본 문장제 (34문제: 기존 0 + 신규 34) --- */
    lv(1, makeBasicWord(1063, 77, 23, "기본", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(1, makeBasicWord(1064, 76, 14, "기본", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려고 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(1, makeBasicWord(1065, 132, 30, "기본", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(1, makeBasicWord(1066, 105, 16, "기본", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(1, makeBasicWord(1067, 100, 25, "기본", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(1, makeBasicWord(1068, 147, 40, "기본", (a, b) => `딸기 ${a}개를 한 접시에 ${b}개씩 담으려고 합니다. 몇 접시에 담을 수 있고, 몇 개가 남을까요?`, "접시", "개")),
    lv(1, makeBasicWord(1069, 101, 18, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 넣으려고 합니다. 몇 봉지가 되고, 몇 장이 남을까요?`, "봉지", "장")),
    lv(1, makeBasicWord(1070, 156, 50, "기본", (a, b) => `우유팩 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(1, makeBasicWord(1071, 88, 12, "기본", (a, b) => `바둑돌 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(1, makeBasicWord(1072, 95, 20, "기본", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 몇 병이 되고, 몇 마리가 남을까요?`, "병", "마리")),
    lv(1, makeBasicWord(1073, 110, 32, "기본", (a, b) => `호두 ${a}개를 한 봉지에 ${b}개씩 담으려고 합니다. 몇 봉지에 담을 수 있고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(1, makeBasicWord(1074, 149, 36, "기본", (a, b) => `단추 ${a}개를 한 통에 ${b}개씩 담으려고 합니다. 몇 통이 되고, 몇 개가 남을까요?`, "통", "개")),
    lv(1, makeBasicWord(1075, 101, 42, "기본", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(1, makeBasicWord(1076, 82, 24, "기본", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려고 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(1, makeBasicWord(1077, 123, 26, "기본", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(1, makeBasicWord(1078, 155, 60, "기본", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(1, makeBasicWord(1079, 90, 15, "기본", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(1, makeBasicWord(1080, 153, 28, "기본", (a, b) => `딸기 ${a}개를 한 접시에 ${b}개씩 담으려고 합니다. 몇 접시에 담을 수 있고, 몇 개가 남을까요?`, "접시", "개")),
    lv(1, makeBasicWord(1081, 120, 45, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 넣으려고 합니다. 몇 봉지가 되고, 몇 장이 남을까요?`, "봉지", "장")),
    lv(1, makeBasicWord(1082, 88, 19, "기본", (a, b) => `우유팩 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(1, makeBasicWord(1083, 125, 35, "기본", (a, b) => `바둑돌 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(1, makeBasicWord(1084, 95, 22, "기본", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 몇 병이 되고, 몇 마리가 남을까요?`, "병", "마리")),
    lv(1, makeBasicWord(1085, 115, 48, "기본", (a, b) => `호두 ${a}개를 한 봉지에 ${b}개씩 담으려고 합니다. 몇 봉지에 담을 수 있고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(1, makeBasicWord(1086, 158, 70, "기본", (a, b) => `단추 ${a}개를 한 통에 ${b}개씩 담으려고 합니다. 몇 통이 되고, 몇 개가 남을까요?`, "통", "개")),
    lv(1, makeBasicWord(1087, 87, 33, "기본", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(1, makeBasicWord(1088, 89, 27, "기본", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려고 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(1, makeBasicWord(1089, 146, 35, "기본", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(1, makeBasicWord(1090, 119, 21, "기본", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(1, makeBasicWord(1091, 119, 44, "기본", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(1, makeBasicWord(1092, 127, 55, "기본", (a, b) => `딸기 ${a}개를 한 접시에 ${b}개씩 담으려고 합니다. 몇 접시에 담을 수 있고, 몇 개가 남을까요?`, "접시", "개")),
    lv(1, makeBasicWord(1093, 123, 38, "기본", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 넣으려고 합니다. 몇 봉지가 되고, 몇 장이 남을까요?`, "봉지", "장")),
    lv(1, makeBasicWord(1094, 155, 64, "기본", (a, b) => `우유팩 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(1, makeBasicWord(1095, 119, 29, "기본", (a, b) => `바둑돌 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(1, makeBasicWord(1096, 155, 48, "기본", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 몇 병이 되고, 몇 마리가 남을까요?`, "병", "마리")),

    /* =====================================================================
       2단계 · 중급 (100문제)
       ===================================================================== */
    /* --- 2단계 나머지 올림 (18문제: 기존 5 + 신규 13) --- */
    lv(2, makeRoundUp(101, 125, 30, "보통", (a, b) => `사과 ${a}개를 한 바구니에 ${b}개씩 모두 담으려고 합니다. 바구니는 최소 몇 개 필요할까요?`, "개", "사과")),
    lv(2, makeRoundUp(102, 185, 28, "보통", (a, b) => `현장 체험 학습에 가는 학생 ${a}명이 ${b}인승 버스에 모두 타려고 합니다. 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(2, makeRoundUp(103, 142, 16, "보통", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 들어가는 앨범에 모두 정리하려고 합니다. 앨범은 최소 몇 쪽 필요할까요?`, "쪽", "사진")),
    lv(2, makeRoundUp(104, 215, 24, "보통", (a, b) => `달걀 ${a}개를 한 판에 ${b}개씩 들어가는 상자에 모두 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "달걀")),
    lv(2, makeRoundUp(105, 97, 15, "보통", (a, b) => `책 ${a}권을 한 칸에 ${b}권씩 꽂을 수 있는 책장에 모두 꽂으려면 최소 몇 칸이 필요할까요?`, "칸", "책")),
    lv(2, makeRoundUp(1097, 265, 32, "보통", (a, b) => `현장 체험 학습에 가는 학생 ${a}명이 ${b}인승 버스를 이용합니다. 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(2, makeRoundUp(1098, 277, 24, "보통", (a, b) => `도서관에 새 책 ${a}권이 도착했습니다. 한 상자에 ${b}권씩 모두 포장하려면 상자는 최소 몇 개 필요할까요?`, "개", "책")),
    lv(2, makeRoundUp(1099, 293, 45, "보통", (a, b) => `음악회 관객 ${a}명을 한 구역에 ${b}명씩 앉히려고 합니다. 구역은 최소 몇 개 필요할까요?`, "개", "관객")),
    lv(2, makeRoundUp(1100, 213, 16, "보통", (a, b) => `농장에서 딴 감귤 ${a}kg을 한 상자에 ${b}kg씩 모두 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "감귤")),
    lv(2, makeRoundUp(1101, 269, 28, "보통", (a, b) => `테니스 공 ${a}개를 한 바구니에 ${b}개씩 모두 담으려면 바구니는 최소 몇 개 필요할까요?`, "개", "테니스 공")),
    lv(2, makeRoundUp(1102, 281, 36, "보통", (a, b) => `모은 빈병 ${a}개를 한 봉지에 ${b}개씩 담으려면 봉지는 최소 몇 봉지 필요할까요?`, "봉지", "빈병")),
    lv(2, makeRoundUp(1103, 259, 18, "보통", (a, b) => `강당의자 ${a}개를 한 줄에 ${b}개씩 놓으려면 줄은 최소 몇 개 필요할까요?`, "개", "의자")),
    lv(2, makeRoundUp(1104, 245, 26, "보통", (a, b) => `케이크 ${a}개를 한 접시에 ${b}개씩 올리려면 접시는 최소 몇 개 필요할까요?`, "개", "케이크")),
    lv(2, makeRoundUp(1105, 291, 34, "보통", (a, b) => `구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 담으려면 선물상자는 최소 몇 개 필요할까요?`, "개", "쿠키")),
    lv(2, makeRoundUp(1106, 319, 42, "보통", (a, b) => `캠핑에 참가한 사람 ${a}명이 한 텐트에 ${b}명씩 자려면 텐트는 최소 몇 동 필요할까요?`, "동", "사람")),
    lv(2, makeRoundUp(1107, 305, 48, "보통", (a, b) => `수학여행에 가는 학생 ${a}명이 ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(2, makeRoundUp(1108, 277, 15, "보통", (a, b) => `도서관에 새 책 ${a}권이 들어왔습니다. 한 서가에 ${b}권씩 꽂으려면 서가는 최소 몇 개 필요할까요?`, "개", "책")),
    lv(2, makeRoundUp(1109, 223, 22, "보통", (a, b) => `농장에서 딴 감귤 ${a}kg을 한 그물망에 ${b}kg씩 담으려면 그물망은 최소 몇 개 필요할까요?`, "개", "감귤")),
    /* --- 2단계 나머지 버림 (18문제: 기존 4 + 신규 14) --- */
    lv(2, makeRoundDown(201, 145, 30, "보통", (a, b) => `리본 ${a}cm로 길이 ${b}cm짜리 꽃다발 리본을 만들려고 합니다. 온전한 리본은 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm짜리 리본을 하나 더 만들 수 없어요.`)),
    lv(2, makeRoundDown(202, 230, 40, "보통", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장해 팔려고 합니다. 가득 채운 봉지는 최대 몇 봉지일까요?`, "봉지", (r, b) => `남은 ${r}장으로는 ${b}장짜리 봉지를 채울 수 없어요.`)),
    lv(2, makeRoundDown(203, 1950, 250, "보통", (a, b) => `민지는 ${a}원을 가지고 있습니다. 한 개에 ${b}원짜리 스티커를 최대 몇 개 살 수 있을까요?`, "개", (r, b) => `남은 ${r}원으로는 ${b}원짜리 스티커를 더 살 수 없어요.`)),
    lv(2, makeRoundDown(204, 164, 18, "보통", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰어 팔찌를 만들려고 합니다. 완성된 팔찌는 최대 몇 개일까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 팔찌 하나(${b}개)를 완성할 수 없어요.`)),
    lv(2, makeRoundDown(1110, 207, 38, "보통", (a, b) => `리본 ${a}cm로 ${b}cm짜리 선물 리본을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm 리본을 하나 더 만들 수 없어요.`)),
    lv(2, makeRoundDown(1111, 183, 24, "보통", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장하면 최대 몇 봉지가 될까요?`, "봉지", (r, b) => `남은 ${r}장으로는 한 봉지(${b}장)를 채울 수 없어요.`)),
    lv(2, makeRoundDown(1112, 299, 45, "보통", (a, b) => `수빈이는 ${a}원을 가지고 있습니다. 한 개에 ${b}원 하는 지우개를 최대 몇 개 살 수 있을까요?`, "개", (r, b) => `남은 ${r}원으로는 ${b}원짜리 지우개를 더 살 수 없어요.`)),
    lv(2, makeRoundDown(1113, 173, 18, "보통", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰면 팔찌는 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 한 팔찌(${b}개)를 만들 수 없어요.`)),
    lv(2, makeRoundDown(1114, 237, 28, "보통", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 담으면 최대 몇 상자일까요?`, "상자", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 되지 않아 선물상자로 담을 수 없어요.`)),
    lv(2, makeRoundDown(1115, 245, 52, "보통", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들면 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`)),
    lv(2, makeRoundDown(1116, 341, 60, "보통", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르면 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`)),
    lv(2, makeRoundDown(1117, 217, 32, "보통", (a, b) => `우표 ${a}장을 한 묶음에 ${b}장씩 묶으면 최대 몇 묶음일까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음이 되지 않아요.`)),
    lv(2, makeRoundDown(1118, 251, 44, "보통", (a, b) => `줄넘기 줄 ${a}cm를 ${b}cm씩 잘라 쓰면 최대 몇 줄을 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄로 쓸 수 없어요.`)),
    lv(2, makeRoundDown(1119, 201, 26, "보통", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`)),
    lv(2, makeRoundDown(1120, 227, 36, "보통", (a, b) => `리본 ${a}cm를 ${b}cm씩 잘라 머리핀을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 머리핀 하나(${b}cm)를 만들 수 없어요.`)),
    lv(2, makeRoundDown(1121, 201, 16, "보통", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 담으면 가득 찬 봉지는 최대 몇 봉지일까요?`, "봉지", (r, b) => `남은 ${r}장은 한 봉지(${b}장)가 되지 않아요.`)),
    lv(2, makeRoundDown(1122, 253, 48, "보통", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 연필을 만들면 최대 몇 자루 만들 수 있을까요?`, "자루", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 연필을 만들 수 없어요.`)),
    lv(2, makeRoundDown(1123, 242, 54, "보통", (a, b) => `줄넘기 줄 ${a}cm를 ${b}cm씩 잘라 짧은 줄을 만들면 최대 몇 줄일까요?`, "줄", (r, b) => `남은 ${r}cm로는 ${b}cm 줄을 만들 수 없어요.`)),
    /* --- 2단계 어떤 수 구하기 (18문제: 기존 3 + 신규 15) --- */
    lv(2, makeReverse(301, 24, 13, 5, "보통", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(302, 36, 8, 12, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(303, 18, 21, 7, "보통", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 원래 어떤 수는 얼마였을까요?`)),
    lv(2, makeReverse(1124, 26, 12, 7, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(1125, 32, 9, 17, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 어떤 수였을까요?`)),
    lv(2, makeReverse(1126, 18, 14, 11, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마인지 구하세요.`)),
    lv(2, makeReverse(1127, 27, 12, 8, "보통", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈이 있습니다. 나누어지는 수는 얼마일까요?`)),
    lv(2, makeReverse(1128, 36, 8, 29, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나눈 나눗셈의 몫은 ${q}, 나머지는 ${jIeot(r)}습니다. 어떤 수를 구해 보세요.`)),
    lv(2, makeReverse(1129, 19, 15, 7, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었을 때 몫이 ${q}, 나머지가 ${jIeot(r)}다면 그 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(1130, 25, 11, 23, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 처음 수는 얼마일까요?`)),
    lv(2, makeReverse(1131, 28, 10, 13, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(1132, 16, 16, 9, "보통", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈의 나누어지는 수를 구하세요.`)),
    lv(2, makeReverse(1133, 42, 7, 31, "보통", (d, q, r) => `검산식을 이용해 보세요. 나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}일 때 나누어지는 수는 얼마일까요?`)),
    lv(2, makeReverse(1134, 34, 9, 28, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 이 어떤 수는 얼마일까요?`)),
    lv(2, makeReverse(1135, 22, 12, 19, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 그 어떤 수를 구해 보세요.`)),
    lv(2, makeReverse(1136, 39, 8, 20, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지로 ${jIGa(r)} 나왔습니다. 어떤 수를 찾아보세요.`)),
    lv(2, makeReverse(1137, 15, 18, 4, "보통", (d, q, r) => `몫이 ${q}, 나머지가 ${r}, 나누는 수가 ${d}인 나눗셈이 있습니다. 나누어지는 수는 얼마일까요?`)),
    lv(2, makeReverse(1138, 46, 6, 37, "보통", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었을 때 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수인지 구하세요.`)),
    /* --- 2단계 나머지 성질 (12문제: 기존 0 + 신규 12) --- */
    lv(2, makeMaxRemOnly(1139, 19, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 나머지 중에서 가장 큰 수는 얼마일까요?`)),
    lv(2, makeMaxRemOnly(1140, 23, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누는 나눗셈에서 생길 수 있는 가장 큰 나머지는 얼마일까요?`)),
    lv(2, makeMaxRemOnly(1141, 28, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 가장 큰 나머지를 구하세요.`)),
    lv(2, makeMaxRemOnly(1142, 31, "보통", (d) => `나누는 수가 ${d}일 때, 가장 큰 나머지는 얼마가 될 수 있을까요?`)),
    lv(2, makeMaxRemOnly(1143, 44, "보통", (d) => `${jEuro(d)} 나눌 때 나올 수 있는 가장 큰 나머지는 얼마일까요?`)),
    lv(2, makeMaxRemOnly(1144, 56, "보통", (d) => `몇몇 수를 ${jEuro(d)} 나누었더니 나머지가 생겼습니다. 나머지가 될 수 있는 수 중 가장 큰 수는 얼마일까요?`)),
    lv(2, makeMaxRemOnly(1145, 63, "보통", (d) => `어떤 수를 ${jEuro(d)} 나누었을 때 나올 수 있는 나머지 중 가장 큰 수를 구해 보세요.`)),
    lv(2, makeMaxRemOnly(1146, 72, "보통", (d) => `나누는 수가 ${d}인 나눗셈에서 나머지로 나올 수 있는 가장 큰 수를 구하세요.`)),
    lv(2, makeFromMaxRem(1147, 8, 7, "보통", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}, 가장 큰 나머지가 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(2, makeFromMaxRem(1148, 13, 6, "보통", (mr, q) => `어떤 수를 어떤 수로 나누었더니 몫이 ${q}, 나머지가 나올 수 있는 가장 큰 수인 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(2, makeFromMaxRem(1149, 17, 9, "보통", (mr, q) => `어떤 수로 나누었을 때 몫이 ${q}, 가장 큰 나머지로 ${jIGa(mr)} 나왔다면, 나누어지는 수는 얼마일까요?`)),
    lv(2, makeFromMaxRem(1150, 21, 8, "보통", (mr, q) => `어떤 수를 나누었더니 몫이 ${q}, 나머지는 나올 수 있는 것 중 가장 큰 수인 ${jIeot(mr)}습니다. 나누어지는 수를 구하세요.`)),
    /* --- 2단계 복합 응용 (10문제: 기존 0 + 신규 10) --- */
    lv(2, makeMultiStep(1151, "24 × 15", 360, 32, "roundup", "개", "보통", "한 상자에 24개씩 든 귤이 15상자 있습니다. 이 귤을 한 바구니에 32개씩 담으려면 바구니는 최소 몇 개 필요할까요?", "전체 귤 개수 구하기", "24 × 15 = 360개", "24개씩 15상자이므로 귤은 모두 360개예요.")),
    lv(2, makeMultiStep(1152, "27 × 6", 162, 32, "roundup", "대", "보통", "4학년 학생이 6개 반 있고 한 반에 27명씩 있습니다. 이 학생들이 32인승 버스를 이용하려면 버스는 최소 몇 대 필요할까요?", "전체 학생 수 구하기", "27 × 6 = 162명", "한 반에 27명씩 6개 반이므로 모두 162명이에요.")),
    lv(2, makeMultiStep(1153, "18 × 12", 216, 24, "exact", "일", "보통", "하루에 18쪽씩 12일 동안 읽은 책을 하루에 24쪽씩 읽으면 며칠 만에 다 읽을 수 있을까요?", "전체 쪽수 구하기", "18 × 12 = 216쪽", "하루 18쪽씩 12일이니까 18 곱하기 12는 216쪽이에요.")),
    lv(2, makeMultiStep(1154, "128 + 147", 275, 25, "roundup", "개", "보통", "도화지가 어제 128장, 오늘 147장 들어왔습니다. 이 도화지를 한 봉지에 25장씩 담으려면 봉지는 최소 몇 개 필요할까요?", "전체 도화지 수 구하기", "128 + 147 = 275장", "어제 128장과 오늘 147장을 더하면 275장이에요.")),
    lv(2, makeMultiStep(1155, "36 × 14", 504, 45, "roundup", "개", "보통", "공장에서 하루에 인형을 36개씩 14일 동안 만들었습니다. 만든 인형을 한 상자에 45개씩 담으려면 상자는 최소 몇 개 필요할까요?", "전체 인형 수 구하기", "36 × 14 = 504개", "36개씩 14일이니까 인형은 모두 504개예요.")),
    lv(2, makeMultiStep(1156, "240 − 36", 204, 17, "rounddown", "봉지", "보통", "사탕 240개가 있었는데 36개를 먹었습니다. 남은 사탕을 한 봉지에 17개씩 담으면 최대 몇 봉지가 될까요?", "남은 사탕 수 구하기", "240 − 36 = 204개", "240개에서 먹은 36개를 빼면 204개가 남아요.")),
    lv(2, makeMultiStep(1157, "20 × 13", 260, 5, "exact", "묶음", "보통", "빵이 한 상자에 20개씩 13상자 있습니다. 이를 한 묶음에 5개씩 포장하면 모두 몇 묶음이 될까요?", "전체 빵 개수 구하기", "20 × 13 = 260개", "20개씩 13상자이므로 빵은 모두 260개예요.")),
    lv(2, makeMultiStep(1158, "16 × 9", 144, 12, "exact", "묶음", "보통", "색연필이 한 모둠에 16자루씩 9모둠 있습니다. 이를 한 묶음에 12자루씩 묶으면 모두 몇 묶음이 될까요?", "전체 색연필 수 구하기", "16 × 9 = 144자루", "16자루씩 9모둠이므로 모두 144자루예요.")),
    lv(2, makeMultiStep(1159, "28 × 11", 308, 30, "roundup", "개", "보통", "음료수 캔이 한 박스에 28캔씩 11박스 있습니다. 이를 한 상자에 30캔씩 다시 담으면 상자는 최소 몇 개 필요할까요?", "전체 캔 수 구하기", "28 × 11 = 308캔", "28캔씩 11박스이므로 모두 308캔이에요.")),
    lv(2, makeMultiStep(1160, "156 + 12", 168, 24, "exact", "대", "보통", "학생 156명과 선생님 12명이 24인승 버스를 타고 소풍을 갑니다. 모두 타려면 버스는 최소 몇 대 필요할까요?", "전체 사람 수 구하기", "156 + 12 = 168명", "학생 156명과 선생님 12명을 더하면 모두 168명이에요.")),
    /* --- 2단계 기본 문장제 (24문제: 기존 10 + 신규 14) --- */
    lv(2, makeBasicWord(601, 275, 40, "보통", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(2, makeBasicWord(602, 198, 24, "보통", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(2, makeBasicWord(603, 356, 48, "보통", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(2, makeBasicWord(604, 487, 32, "도전", (a, b) => `스티커 ${a}장을 한 모둠에 ${b}장씩 나누어 주면 몇 모둠에 줄 수 있고, 몇 장이 남을까요?`, "모둠", "장")),
    lv(2, makeBasicWord(605, 650, 32, "도전", (a, b) => `토마토 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 가득 채운 상자는 몇 상자이고, 남는 토마토는 몇 개일까요?`, "상자", "개")),
    lv(2, makeBasicWord(606, 742, 35, "도전", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 가득 찬 병은 몇 병이고, 몇 마리가 남을까요?`, "병", "마리")),
    lv(2, makeBasicWord(607, 538, 26, "도전", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 정리하면 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(2, makeBasicWord(608, 829, 41, "도전", (a, b) => `벽돌 ${a}장을 한 트럭에 ${b}장씩 실으려고 합니다. 가득 실은 트럭은 몇 대이고, 몇 장이 남을까요?`, "대", "장")),
    lv(2, makeBasicWord(609, 910, 30, "도전", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 완성되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(2, makeBasicWord(610, 617, 56, "도전", (a, b) => `우유팩 ${a}개를 재활용 상자 하나에 ${b}개씩 담으려 합니다. 가득 채운 상자는 몇 상자이고, 몇 개가 남을까요?`, "상자", "개")),
    lv(2, makeBasicWord(1161, 652, 32, "보통", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(2, makeBasicWord(1162, 512, 25, "보통", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려고 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(2, makeBasicWord(1163, 735, 36, "보통", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(2, makeBasicWord(1164, 903, 45, "보통", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(2, makeBasicWord(1165, 831, 41, "보통", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(2, makeBasicWord(1166, 624, 31, "보통", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 넣으려고 합니다. 몇 봉지가 되고, 몇 장이 남을까요?`, "봉지", "장")),
    lv(2, makeBasicWord(1167, 378, 18, "보통", (a, b) => `딸기 ${a}개를 한 접시에 ${b}개씩 담으려고 합니다. 몇 접시에 담을 수 있고, 몇 개가 남을까요?`, "접시", "개")),
    lv(2, makeBasicWord(1168, 645, 26, "보통", (a, b) => `우유팩 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(2, makeBasicWord(1169, 487, 24, "보통", (a, b) => `바둑돌 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(2, makeBasicWord(1170, 392, 19, "보통", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 몇 병이 되고, 몇 마리가 남을까요?`, "병", "마리")),
    lv(2, makeBasicWord(1171, 531, 43, "보통", (a, b) => `호두 ${a}개를 한 봉지에 ${b}개씩 담으려고 합니다. 몇 봉지에 담을 수 있고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(2, makeBasicWord(1172, 738, 27, "보통", (a, b) => `단추 ${a}개를 한 통에 ${b}개씩 담으려고 합니다. 몇 통이 되고, 몇 개가 남을까요?`, "통", "개")),
    lv(2, makeBasicWord(1173, 445, 21, "보통", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 붙이려고 합니다. 몇 쪽에 붙일 수 있고, 몇 장이 남을까요?`, "쪽", "장")),
    lv(2, makeBasicWord(1174, 560, 28, "보통", (a, b) => `빵 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),

    /* =====================================================================
       3단계 · 응용 (100문제)
       ===================================================================== */
    /* --- 3단계 나머지 올림 (20문제: 기존 5 + 신규 15) --- */
    lv(3, makeRoundUp(106, 263, 35, "도전", (a, b) => `캠핑에 참가한 사람 ${a}명이 한 텐트에 ${b}명씩 모두 자려고 합니다. 텐트는 최소 몇 동 필요할까요?`, "동", "사람")),
    lv(3, makeRoundUp(107, 318, 42, "도전", (a, b) => `도서관에 새 책 ${a}권이 도착했습니다. 한 상자에 ${b}권씩 모두 포장해 옮기려면 상자는 최소 몇 개 필요할까요?`, "개", "책")),
    lv(3, makeRoundUp(108, 173, 18, "도전", (a, b) => `수영장 셔틀버스에 한 번에 ${b}명씩 탈 수 있습니다. 기다리는 사람 ${a}명이 모두 이동하려면 버스는 최소 몇 번 운행해야 할까요?`, "번", "사람")),
    lv(3, makeRoundUp(109, 405, 48, "도전", (a, b) => `음악회 관객 ${a}명을 한 구역에 ${b}명씩 모두 앉히려고 합니다. 구역은 최소 몇 개 필요할까요?`, "개", "관객")),
    lv(3, makeRoundUp(110, 520, 64, "도전", (a, b) => `농장에서 딴 감귤 ${a}kg을 한 상자에 ${b}kg씩 모두 담으려 합니다. 상자는 최소 몇 개 필요할까요?`, "개", "감귤")),
    lv(3, makeRoundUp(1175, 150, 28, "도전", (a, b) => `학생 138명과 선생님 12명이 ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "사람")),
    lv(3, makeRoundUp(1176, 223, 35, "도전", (a, b) => `남학생 117명과 여학생 106명이 ${b}인승 버스에 나누어 타려면 버스는 최소 몇 대 필요할까요?`, "대", "학생")),
    lv(3, makeRoundUp(1177, 165, 24, "도전", (a, b) => `사과 86개와 배 79개를 한 바구니에 ${b}개씩 섞어 담으려면 바구니는 최소 몇 개 필요할까요?`, "개", "과일")),
    lv(3, makeRoundUp(1178, 222, 30, "도전", (a, b) => `공책 134권과 연습장 88권을 한 상자에 ${b}권씩 합쳐서 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "공책")),
    lv(3, makeRoundUp(1179, 167, 42, "도전", (a, b) => `어른 38명과 어린이 129명이 ${b}인승 배에 모두 타려면 배는 최소 몇 척 필요할까요?`, "척", "사람")),
    lv(3, makeRoundUp(1180, 245, 36, "도전", (a, b) => `어제 만든 인형 147개와 오늘 만든 인형 98개를 한 상자에 ${b}개씩 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "인형")),
    lv(3, makeRoundUp(1181, 282, 25, "도전", (a, b) => `도화지가 어제 133장, 오늘 149장 들어왔습니다. 한 봉지에 ${b}장씩 모두 넣으려면 봉지는 최소 몇 봉지 필요할까요?`, "봉지", "도화지")),
    lv(3, makeRoundUp(1182, 222, 32, "도전", (a, b) => `상자에 담긴 사과가 164개 있었는데 58개가 더 들어왔습니다. 한 바구니에 ${b}개씩 담으려면 바구니는 최소 몇 개 필요할까요?`, "개", "사과")),
    lv(3, makeRoundUp(1183, 161, 27, "도전", (a, b) => `현장 체험에 학생 152명과 인솔 교사 9명이 함께 갑니다. ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "사람")),
    lv(3, makeRoundUp(1184, 177, 19, "도전", (a, b) => `빨간 공 94개와 파란 공 83개를 한 통에 ${b}개씩 넣으려면 통은 최소 몇 개 필요할까요?`, "개", "공")),
    lv(3, makeRoundUp(1185, 179, 22, "도전", (a, b) => `대회 참가 신청을 한 사람이 142명이었는데 현장에서 37명이 더 왔습니다. ${b}인승 버스로 모두 이동하려면 버스는 최소 몇 대 필요할까요?`, "대", "사람")),
    lv(3, makeRoundUp(1186, 165, 18, "도전", (a, b) => `음료수 76캔과 주스 89캔을 한 상자에 ${b}캔씩 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "캔")),
    lv(3, makeRoundUp(1187, 177, 24, "도전", (a, b) => `학생 163명과 선생님 14명이 ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "사람")),
    lv(3, makeRoundUp(1188, 213, 28, "도전", (a, b) => `공책 96권과 연습장 117권을 한 상자에 ${b}권씩 합쳐서 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "공책")),
    lv(3, makeRoundUp(1189, 199, 32, "도전", (a, b) => `현장 체험에 학생 188명과 인솔 교사 11명이 함께 갑니다. ${b}인승 버스에 모두 타려면 버스는 최소 몇 대 필요할까요?`, "대", "사람")),
    /* --- 3단계 나머지 버림 (18문제: 기존 6 + 신규 12) --- */
    lv(3, makeRoundDown(205, 286, 36, "도전", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 넣으려 합니다. 판매할 수 있는 선물상자는 최대 몇 개일까요?`, "개", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 안 돼서 선물상자로 완성할 수 없어요.`)),
    lv(3, makeRoundDown(206, 340, 45, "도전", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들려고 합니다. ${b}cm짜리 막대는 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`)),
    lv(3, makeRoundDown(207, 412, 52, "도전", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르려고 합니다. 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`)),
    lv(3, makeRoundDown(208, 375, 28, "도전", (a, b) => `공책에 붙일 우표가 ${a}장 있습니다. 한 묶음에 ${b}장씩 묶어 선물한다면 최대 몇 묶음까지 만들 수 있을까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음 하나를 만들기에 부족해요.`)),
    lv(3, makeRoundDown(209, 515, 60, "도전", (a, b) => `줄넘기 줄이 ${a}cm 있습니다. 한 줄에 ${b}cm씩 잘라 쓰려고 할 때 최대 몇 줄을 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄넘기를 못 만들어요.`)),
    lv(3, makeRoundDown(210, 628, 75, "도전", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 똑같이 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`)),
    lv(3, makeRoundDown(1190, 361, 48, "도전", (a, b) => `리본 ${a}cm로 길이 ${b}cm인 꽃다발 리본을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm 리본을 하나 더 만들 수 없어요.`)),
    lv(3, makeRoundDown(1191, 341, 36, "도전", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장하면 최대 몇 봉지가 될까요?`, "봉지", (r, b) => `남은 ${r}장으로는 한 봉지(${b}장)를 채울 수 없어요.`)),
    lv(3, makeRoundDown(1192, 662, 75, "도전", (a, b) => `지수는 ${a}원을 가지고 있습니다. 한 권에 ${b}원 하는 공책을 최대 몇 권 살 수 있을까요?`, "권", (r, b) => `남은 ${r}원으로는 ${b}원짜리 공책을 더 살 수 없어요.`)),
    lv(3, makeRoundDown(1193, 316, 27, "도전", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰면 팔찌는 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 한 팔찌(${b}개)를 만들 수 없어요.`)),
    lv(3, makeRoundDown(1194, 375, 42, "도전", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 담으면 최대 몇 상자일까요?`, "상자", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 되지 않아 선물상자로 담을 수 없어요.`)),
    lv(3, makeRoundDown(1195, 389, 58, "도전", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들면 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`)),
    lv(3, makeRoundDown(1196, 1455, 150, "도전", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르면 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`)),
    lv(3, makeRoundDown(1197, 355, 46, "도전", (a, b) => `우표 ${a}장을 한 묶음에 ${b}장씩 묶으면 최대 몇 묶음일까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음이 되지 않아요.`)),
    lv(3, makeRoundDown(1198, 442, 65, "도전", (a, b) => `줄넘기 줄 ${a}cm를 ${b}cm씩 잘라 쓰면 최대 몇 줄을 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄로 쓸 수 없어요.`)),
    lv(3, makeRoundDown(1199, 337, 39, "도전", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`)),
    lv(3, makeRoundDown(1200, 371, 44, "도전", (a, b) => `리본 ${a}cm로 ${b}cm짜리 선물 리본을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm 리본을 하나 더 만들 수 없어요.`)),
    lv(3, makeRoundDown(1201, 1367, 120, "도전", (a, b) => `주스 ${a}mL를 한 병에 ${b}mL씩 담으면 가득 찬 병은 최대 몇 병일까요?`, "병", (r, b) => `남은 ${r}mL로는 한 병(${b}mL)을 채울 수 없어요.`)),
    /* --- 3단계 어떤 수 구하기 (16문제: 기존 4 + 신규 12) --- */
    lv(3, makeReverse(304, 45, 11, 23, "도전", (d, q, r) => `어떤 수를 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 어떤 수를 구해 보세요.`)),
    lv(3, makeReverse(305, 52, 9, 41, "도전", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈에서 나누어지는 수는 얼마일까요?`)),
    lv(3, makeReverse(306, 15, 12, 3, "도전", (d, q, r) => `어떤 수에 ${d}를 곱해야 할 것을 잘못하여 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 바르게 계산한 값은 얼마일까요?`, { kind: "wrongMul" })),
    lv(3, makeReverse(307, 12, 16, 5, "도전", (d, q, r) => `어떤 수에 ${d}를 곱해야 할 것을 잘못하여 ${d}로 나누었더니 몫이 ${q}이고 나머지가 ${r}이었습니다. 바르게 계산하면 얼마일까요?`, { kind: "wrongMul" })),
    lv(3, makeReverse(1202, 12, 9, 5, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱해야 할 것을 잘못하여 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산하면 얼마일까요?`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1203, 14, 11, 6, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱해야 할 것을 잘못하여 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산한 값은 얼마일까요?`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1204, 15, 8, 7, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱하려고 했는데 잘못하여 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지로 ${jIGa(r)} 나왔습니다. 바르게 계산하면 얼마일까요?`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1205, 13, 10, 9, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱해야 할 것을 실수로 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바른 답은 얼마일까요?`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1206, 16, 7, 10, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱해야 할 것을 잘못하여 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산하면 얼마인지 구하세요.`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1207, 18, 6, 13, "도전", (d, q, r) => `어떤 수에 ${jEul(d)} 곱해야 할 것을 잘못하여 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 원래 구하려던 값은 얼마일까요?`, {"kind":"wrongMul"})),
    lv(3, makeReverse(1208, 14, 11, 8, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 이 어떤 수를 ${jEuro(k)} 나누면 몫과 나머지는 각각 얼마일까요?`, {"kind":"thenDivideBy","k":15})),
    lv(3, makeReverse(1209, 23, 7, 9, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 같은 수를 ${jEuro(k)} 나누면 몫과 나머지는 얼마일까요?`, {"kind":"thenDivideBy","k":12})),
    lv(3, makeReverse(1210, 16, 12, 5, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 이 수를 ${jEuro(k)} 나누면 몫과 나머지는 각각 얼마인지 구하세요.`, {"kind":"thenDivideBy","k":18})),
    lv(3, makeReverse(1211, 21, 9, 13, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 그 어떤 수를 ${jEuro(k)} 나누면 몫과 나머지는 얼마일까요?`, {"kind":"thenDivideBy","k":25})),
    lv(3, makeReverse(1212, 19, 8, 14, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}어요. 이 어떤 수를 ${jEuro(k)} 다시 나누면 몫과 나머지는 얼마일까요?`, {"kind":"thenDivideBy","k":13})),
    lv(3, makeReverse(1213, 27, 6, 11, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었을 때 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 이 어떤 수를 ${jEuro(k)} 나누면 몫과 나머지는 각각 얼마일까요?`, {"kind":"thenDivideBy","k":20})),
    /* --- 3단계 나머지 성질 (18문제: 기존 6 + 신규 12) --- */
    lv(3, makeFromMaxRem(405, 7, 12, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}이고 가장 큰 나머지가 ${mr}이었습니다. 이때 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(406, 14, 8, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}였고, 나올 수 있는 가장 큰 나머지가 ${mr}이었습니다. 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(407, 19, 15, "도전", (mr, q) => `어떤 수로 나누었을 때 몫이 ${q}이고 가능한 가장 큰 나머지가 ${mr}이라면, 나누어지는 수는 얼마일까요?`)),
    lv(3, makeSmallestDivisor(408, 12, 6, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}이고 나머지가 ${rem}이었습니다. 가장 작은 나누어지는 수는 얼마일까요?`)),
    lv(3, makeSmallestDivisor(409, 17, 9, "도전", (rem, q) => `어떤 수를 두 자리 수로 나누었더니 몫이 ${q}이고 나머지가 ${rem}이었습니다. 가능한 나누어지는 수 중 가장 작은 수는?`)),
    lv(3, makeSmallestDivisor(410, 23, 11, "도전", (rem, q) => `어떤 나눗셈에서 몫이 ${q}이고 나머지가 ${rem}이었습니다. 이때 나누어지는 수 중 가장 작은 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(1214, 11, 14, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}, 가장 큰 나머지가 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(1215, 16, 12, "도전", (mr, q) => `어떤 수를 나누었을 때 몫이 ${q}, 나올 수 있는 가장 큰 나머지가 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(1216, 21, 13, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}, 가장 큰 나머지로 ${jIGa(mr)} 나왔습니다. 나누어지는 수를 구하세요.`)),
    lv(3, makeFromMaxRem(1217, 25, 11, "도전", (mr, q) => `어떤 수를 어떤 수로 나누었더니 몫이 ${q}, 나머지는 나올 수 있는 것 중 가장 큰 수인 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(1218, 29, 15, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}, 가장 큰 나머지로 ${jIGa(mr)} 생겼습니다. 이때 나누어지는 수는 얼마일까요?`)),
    lv(3, makeFromMaxRem(1219, 34, 12, "도전", (mr, q) => `어떤 수를 나누었더니 몫이 ${q}, 가장 큰 나머지가 ${jIeot(mr)}습니다. 처음 수를 구해 보세요.`)),
    lv(3, makeSmallestDivisor(1220, 15, 11, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 가장 작은 나누어지는 수는 얼마일까요?`)),
    lv(3, makeSmallestDivisor(1221, 18, 13, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 나누어지는 수 중 가장 작은 수는 얼마일까요?`)),
    lv(3, makeSmallestDivisor(1222, 20, 9, "도전", (rem, q) => `어떤 수를 어떤 수로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 가능한 나누어지는 수 중 가장 작은 수는?`)),
    lv(3, makeSmallestDivisor(1223, 24, 14, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지로 ${jIGa(rem)} 나왔습니다. 가장 작은 나누어지는 수를 구하세요.`)),
    lv(3, makeSmallestDivisor(1224, 27, 12, "도전", (rem, q) => `어떤 나눗셈의 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 이 나눗셈의 나누어지는 수 중 가장 작은 수는 얼마일까요?`)),
    lv(3, makeSmallestDivisor(1225, 31, 16, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 가장 작은 경우의 나누어지는 수는 얼마일까요?`)),
    /* --- 3단계 복합 응용 (16문제: 기존 5 + 신규 11) --- */
    lv(3, makeMultiStep(501, "18 × 14", 18 * 14, 28, "exact", "일", "보통",
      "지우는 하루에 18쪽씩 14일 동안 읽으면 다 읽는 책을 가지고 있습니다. 이 책을 하루에 28쪽씩 읽는다면 며칠이 걸릴까요?",
      "전체 쪽수 구하기", "18 × 14 = 252쪽", "하루에 18쪽씩 14일이니까 18 곱하기 14는 252쪽이에요.")),
    lv(3, makeMultiStep(502, "24 × 15", 24 * 15, 30, "exact", "상자", "보통",
      "한 판에 24개씩 들어 있는 귤 상자가 15판 있습니다. 이 귤을 한 상자에 30개씩 다시 담으면 몇 상자가 될까요?",
      "전체 귤 개수 구하기", "24 × 15 = 360개", "24개씩 15판이므로 24 곱하기 15는 360개예요.")),
    lv(3, makeMultiStep(505, "28 × 9", 28 * 9, 36, "exact", "대", "보통",
      "4학년이 9개 반이고 한 반에 학생이 28명씩 있습니다. 36인승 버스에 나누어 타면 버스는 모두 몇 대가 꼭 필요할까요?",
      "전체 학생 수 구하기", "28 × 9 = 252명", "28명씩 9반이므로 전체 학생은 252명이에요.")),
    lv(3, makeMultiStep(506, "120 + 135", 120 + 135, 30, "roundup", "개", "보통",
      "도화지가 어제 120장, 오늘 135장 들어왔습니다. 이 도화지를 한 봉지에 30장씩 모두 넣으려면 봉지는 최소 몇 개 필요할까요?",
      "전체 도화지 수 구하기", "120 + 135 = 255장", "어제와 오늘 도화지를 더하면 120 더하기 135는 255장이에요.")),
    lv(3, makeMultiStep(507, "48 × 10", 48 * 10, 32, "exact", "명", "도전",
      "하루에 48mL씩 마실 수 있는 주스 병이 10병 있습니다. 한 사람에게 32mL씩 똑같이 나누어 주면 몇 명에게 딱 나누어 줄 수 있을까요?",
      "전체 주스 양 구하기", "48 × 10 = 480mL", "48mL씩 10병이므로 전체 주스는 480mL예요.")),
    lv(3, makeMultiStep(1226, "3m 20cm → 320cm", 320, 25, "rounddown", "도막", "도전", "줄넘기 줄 3m 20cm를 25cm씩 잘라 도막을 만들면 최대 몇 도막을 만들 수 있을까요?", "단위 바꾸기", "3m 20cm = 320cm", "1m가 100cm이니까 3m 20cm는 320cm예요.")),
    lv(3, makeMultiStep(1227, "5m 40cm → 540cm", 540, 36, "exact", "개", "도전", "리본 5m 40cm를 36cm씩 잘라 선물 포장을 하려고 합니다. 최대 몇 개를 만들 수 있을까요?", "단위 바꾸기", "5m 40cm = 540cm", "1m가 100cm이니까 5m 40cm는 540cm예요.")),
    lv(3, makeMultiStep(1228, "4L 500mL → 4500mL", 4500, 210, "rounddown", "컵", "도전", "주스 4L 500mL를 한 컵에 210mL씩 따르면 가득 찬 컵은 최대 몇 컵일까요?", "단위 바꾸기", "4L 500mL = 4500mL", "1L가 1000mL이니까 4L 500mL는 4500mL예요.")),
    lv(3, makeMultiStep(1229, "6L 200mL → 6200mL", 6200, 350, "roundup", "개", "도전", "물 6L 200mL를 350mL씩 병에 담으려면 병은 최소 몇 개 필요할까요?", "단위 바꾸기", "6L 200mL = 6200mL", "1L가 1000mL이니까 6L 200mL는 6200mL예요.")),
    lv(3, makeMultiStep(1230, "3L 750mL → 3750mL", 3750, 250, "exact", "명", "도전", "우유 3L 750mL를 한 사람에게 250mL씩 나누어 주려면 몇 명에게 줄 수 있을까요?", "단위 바꾸기", "3L 750mL = 3750mL", "1L가 1000mL이니까 3L 750mL는 3750mL예요.")),
    lv(3, makeMultiStep(1231, "2시간 30분 → 150분", 150, 25, "exact", "번", "도전", "2시간 30분 동안 읽은 책을 25분씩 나누어 읽으려면 몇 번에 나누어 읽을 수 있을까요?", "단위 바꾸기", "2시간 30분 = 150분", "1시간이 60분이니까 2시간 30분은 150분이에요.")),
    lv(3, makeMultiStep(1232, "2시간 20분 → 140분", 140, 35, "rounddown", "개", "도전", "영화 상영 시간이 2시간 20분입니다. 이 시간에 35분짜리 예고편을 넣는다면 최대 몇 개 넣을 수 있을까요?", "단위 바꾸기", "2시간 20분 = 140분", "1시간이 60분이니까 2시간 20분은 140분이에요.")),
    lv(3, makeMultiStep(1233, "3시간 15분 → 195분", 195, 45, "roundup", "번", "도전", "3시간 15분 동안 만든 공예품을 45분씩 나누어 만들려고 합니다. 모두 몇 번에 나누어 만들어야 할까요?", "단위 바꾸기", "3시간 15분 = 195분", "1시간이 60분이니까 3시간 15분은 195분이에요.")),
    lv(3, makeMultiStep(1234, "5kg 400g → 5400g", 5400, 400, "roundup", "개", "도전", "밀가루 5kg 400g을 400g씩 봉지에 담으려면 봉지는 최소 몇 개 필요할까요?", "단위 바꾸기", "5kg 400g = 5400g", "1kg이 1000g이니까 5kg 400g은 5400g이에요.")),
    lv(3, makeMultiStep(1235, "2kg 600g → 2600g", 2600, 350, "rounddown", "개", "도전", "소금 2kg 600g을 350g씩 통에 담으면 가득 찬 통은 최대 몇 개일까요?", "단위 바꾸기", "2kg 600g = 2600g", "1kg이 1000g이니까 2kg 600g은 2600g이에요.")),
    lv(3, makeMultiStep(1236, "3kg 250g → 3250g", 3250, 250, "exact", "조각", "도전", "케이크 3kg 250g을 250g씩 조각으로 자르면 모두 몇 조각이 될까요?", "단위 바꾸기", "3kg 250g = 3250g", "1kg이 1000g이니까 3kg 250g은 3250g이에요.")),
    /* --- 3단계 기본 문장제 (12문제: 기존 0 + 신규 12) --- */
    lv(3, makeBasicWord(1237, 480, 35, "도전", (a, b) => `줄넘기 줄 4m 80cm를 ${b}cm씩 자르면 몇 도막이 되고, 몇 cm가 남을까요?`, "도막", "cm")),
    lv(3, makeBasicWord(1238, 3500, 400, "도전", (a, b) => `물 3L 500mL를 한 컵에 ${b}mL씩 담으면 몇 컵이 되고, 몇 mL가 남을까요?`, "컵", "mL")),
    lv(3, makeBasicWord(1239, 2480, 350, "도전", (a, b) => `국수 2kg 480g을 한 봉지에 ${b}g씩 담으면 몇 봉지가 되고, 몇 g이 남을까요?`, "봉지", "g")),
    lv(3, makeBasicWord(1240, 5250, 250, "도전", (a, b) => `주스 5L 250mL를 한 병에 ${b}mL씩 담으면 몇 병이 되고, 몇 mL가 남을까요?`, "병", "mL")),
    lv(3, makeBasicWord(1241, 165, 30, "도전", (a, b) => `오븐에 2시간 45분 동안 구운 쿠키를 ${b}분씩 나누면 몇 번이 되고, 몇 분이 남을까요?`, "번", "분")),
    lv(3, makeBasicWord(1242, 630, 45, "도전", (a, b) => `리본 6m 30cm를 ${b}cm씩 자르면 몇 도막이 되고, 몇 cm가 남을까요?`, "도막", "cm")),
    lv(3, makeBasicWord(1243, 4900, 600, "도전", (a, b) => `쌀 4kg 900g을 한 봉지에 ${b}g씩 담으면 몇 봉지가 되고, 몇 g이 남을까요?`, "봉지", "g")),
    lv(3, makeBasicWord(1244, 7300, 800, "도전", (a, b) => `수돗물 7L 300mL를 한 양동이에 ${b}mL씩 담으면 몇 양동이가 되고, 몇 mL가 남을까요?`, "양동이", "mL")),
    lv(3, makeBasicWord(1245, 370, 28, "도전", (a, b) => `리본 3m 70cm를 ${b}cm씩 자르면 몇 도막이 되고, 몇 cm가 남을까요?`, "도막", "cm")),
    lv(3, makeBasicWord(1246, 4650, 210, "도전", (a, b) => `물 4L 650mL를 한 컵에 ${b}mL씩 담으면 몇 컵이 되고, 몇 mL가 남을까요?`, "컵", "mL")),
    lv(3, makeBasicWord(1247, 3800, 450, "도전", (a, b) => `밀가루 3kg 800g을 한 봉지에 ${b}g씩 담으면 몇 봉지가 되고, 몇 g이 남을까요?`, "봉지", "g")),
    lv(3, makeBasicWord(1248, 140, 15, "도전", (a, b) => `영상 2시간 20분을 ${b}분씩 나누면 몇 조각이 되고, 몇 분이 남을까요?`, "조각", "분")),

    /* =====================================================================
       4단계 · 심화 (100문제)
       ===================================================================== */
    /* --- 4단계 나머지 올림 (14문제: 기존 0 + 신규 14) --- */
    lv(4, makeLastBox(1249, 460, 40, "도전", (a, b) => `귤 ${a}개를 한 상자에 ${b}개씩 담았습니다. 마지막 상자에 귤이 몇 개가 더 있어야 꽉 찰까요?`, "개")),
    lv(4, makeLastBox(1250, 385, 30, "도전", (a, b) => `사과 ${a}개를 한 바구니에 ${b}개씩 담았습니다. 마지막 바구니가 꽉 차려면 사과가 몇 개가 더 필요할까요?`, "개")),
    lv(4, makeLastBox(1251, 270, 24, "도전", (a, b) => `빵 ${a}개를 한 봉지에 ${b}개씩 담았습니다. 마지막 봉지에는 빵이 몇 개가 덜 찼을까요?`, "개")),
    lv(4, makeLastBox(1252, 512, 45, "도전", (a, b) => `동화책 ${a}권을 한 상자에 ${b}권씩 담았습니다. 마지막 상자에 책이 몇 권이 더 있어야 가득 찰까요?`, "권")),
    lv(4, makeLastBox(1253, 700, 48, "도전", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담았습니다. 마지막 통에 연필이 몇 자루가 더 있어야 꽉 찰까요?`, "자루")),
    lv(4, makeLastBox(1254, 630, 55, "도전", (a, b) => `색종이 ${a}장을 한 묶음에 ${b}장씩 묶었습니다. 마지막 묶음에 색종이가 몇 장이 더 필요할까요?`, "장")),
    lv(4, makeRoundUp(1255, 364, 30, "도전", (a, b) => `한 상자에 26개씩 든 귤이 14상자 있습니다. 이 귤을 한 바구니에 ${b}개씩 모두 담으려면 바구니는 최소 몇 개 필요할까요?`, "개", "귤")),
    lv(4, makeRoundUp(1256, 360, 28, "도전", (a, b) => `하루에 15쪽씩 24일 동안 읽은 책을 하루에 ${b}쪽씩 읽는다면 며칠 만에 다 읽을 수 있을까요?`, "일", "책")),
    lv(4, makeRoundUp(1257, 216, 25, "도전", (a, b) => `연필이 한 통에 18자루씩 12통 있습니다. 이 연필을 한 묶음에 ${b}자루씩 다시 묶으려면 묶음은 최소 몇 개 필요할까요?`, "개", "연필")),
    lv(4, makeRoundUp(1258, 504, 43, "도전", (a, b) => `공책이 한 상자에 36권씩 14상자 있습니다. 이를 한 묶음에 ${b}권씩 다시 묶으려면 묶음은 최소 몇 개 필요할까요?`, "개", "공책")),
    lv(4, makeRoundUp(1259, 1250, 45, "도전", (a, b) => `농장에서 딴 사과 ${a}개를 한 상자에 ${b}개씩 모두 담으려면 상자는 최소 몇 개 필요할까요?`, "개", "사과")),
    lv(4, makeRoundUp(1260, 1000, 36, "도전", (a, b) => `체육관에 모인 사람 ${a}명을 한 줄에 ${b}명씩 세우려면 줄은 최소 몇 개 필요할까요?`, "개", "사람")),
    lv(4, makeRoundUp(1261, 2300, 65, "도전", (a, b) => `도서관 책 ${a}권을 한 서가에 ${b}권씩 꽂으려면 서가는 최소 몇 개 필요할까요?`, "개", "책")),
    lv(4, makeRoundUp(1262, 1500, 48, "도전", (a, b) => `식당에서 만두 ${a}개를 한 접시에 ${b}개씩 담으려면 접시는 최소 몇 개 필요할까요?`, "개", "만두")),
    /* --- 4단계 나머지 버림 (12문제: 기존 0 + 신규 12) --- */
    lv(4, makeRoundDown(1263, 2450, 65, "도전", (a, b) => `리본 ${a}cm를 ${b}cm씩 잘라 꽃다발을 만들면 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 ${r}cm로는 ${b}cm 리본을 하나 더 만들 수 없어요.`)),
    lv(4, makeRoundDown(1264, 5000, 75, "도전", (a, b) => `저금통에 든 ${a}원으로 한 자루에 ${b}원인 연필을 최대 몇 자루 살 수 있을까요?`, "자루", (r, b) => `남은 ${r}원으로는 ${b}원짜리 연필을 더 살 수 없어요.`)),
    lv(4, makeRoundDown(1265, 1200, 38, "도전", (a, b) => `구슬 ${a}개로 한 팔찌에 ${b}개씩 꿰면 팔찌는 최대 몇 개 만들 수 있을까요?`, "개", (r, b) => `남은 구슬 ${r}개로는 한 팔찌(${b}개)를 만들 수 없어요.`)),
    lv(4, makeRoundDown(1266, 1480, 42, "도전", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 포장하면 최대 몇 봉지가 될까요?`, "봉지", (r, b) => `남은 ${r}장으로는 한 봉지(${b}장)를 채울 수 없어요.`)),
    lv(4, makeRoundDown(1267, 9500, 320, "도전", (a, b) => `물 ${a}mL를 한 컵에 ${b}mL씩 가득 따르면 가득 찬 컵은 최대 몇 컵일까요?`, "컵", (r, b) => `남은 ${r}mL로는 한 컵(${b}mL)을 가득 채울 수 없어요.`)),
    lv(4, makeRoundDown(1268, 1860, 48, "도전", (a, b) => `빵집에서 구운 쿠키 ${a}개를 한 선물상자에 ${b}개씩 넣으면 선물상자는 최대 몇 개일까요?`, "개", (r, b) => `남은 쿠키 ${r}개는 ${b}개가 되지 않아 선물상자를 만들 수 없어요.`)),
    lv(4, makeRoundDown(1269, 1730, 55, "도전", (a, b) => `나무 막대 ${a}cm를 ${b}cm씩 잘라 액자 틀을 만들면 최대 몇 개 나올까요?`, "개", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 쓸 수 없어요.`)),
    lv(4, makeRoundDown(1270, 990, 28, "도전", (a, b) => `우표 ${a}장을 한 묶음에 ${b}장씩 묶으면 최대 몇 묶음일까요?`, "묶음", (r, b) => `남은 ${r}장은 ${b}장 묶음이 되지 않아요.`)),
    lv(4, makeRoundDown(1271, 2600, 75, "도전", (a, b) => `줄넘기 줄 ${a}cm를 ${b}cm씩 잘라 쓰면 최대 몇 줄을 만들 수 있을까요?`, "줄", (r, b) => `남은 ${r}cm는 ${b}cm보다 짧아서 줄로 쓸 수 없어요.`)),
    lv(4, makeRoundDown(1272, 8400, 320, "도전", (a, b) => `형준이는 ${a}원을 가지고 있습니다. 한 자루에 ${b}원인 연필을 최대 몇 자루 살 수 있을까요?`, "자루", (r, b) => `남은 ${r}원으로는 ${b}원짜리 연필을 더 살 수 없어요.`)),
    lv(4, makeRoundDown(1273, 1560, 42, "도전", (a, b) => `카드 ${a}장을 한 사람에게 ${b}장씩 나누어 주면 최대 몇 명에게 줄 수 있을까요?`, "명", (r, b) => `남은 ${r}장으로는 한 명에게 ${b}장을 다 줄 수 없어요.`)),
    lv(4, makeRoundDown(1274, 1320, 36, "도전", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 붙이면 최대 몇 쪽에 붙일 수 있을까요?`, "쪽", (r, b) => `남은 ${r}장은 한 쪽(${b}장)을 채우지 못해요.`)),
    /* --- 4단계 어떤 수 구하기 (14문제: 기존 3 + 신규 11) --- */
    lv(4, makeReverse(308, 14, 10, 8, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 이 어떤 수를 ${jEuro(k)} 다시 나누면 몫과 나머지는 얼마일까요?`, { kind: "thenDivideBy", k: 16 })),
    lv(4, makeReverse(309, 25, 11, 9, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 이 어떤 수를 ${jEuro(k)} 나누면 몫과 나머지는 각각 얼마일까요?`, { kind: "thenDivideBy", k: 20 })),
    lv(4, makeReverse(310, 32, 14, 11, "도전", (d, q, r, k) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${r}이었습니다. 같은 수를 ${jEuro(k)} 나누면 몫과 나머지는 얼마일까요?`, { kind: "thenDivideBy", k: 30 })),
    lv(4, makeWrongDivisor(1275, 42, 18, 7, 24, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누어야 할 것을 잘못하여 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산하면 몫과 나머지는 각각 얼마일까요?`)),
    lv(4, makeWrongDivisor(1276, 35, 14, 9, 18, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누어야 할 것을 실수로 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지로 ${jIGa(r)} 나왔습니다. 바르게 계산한 몫과 나머지를 구하세요.`)),
    lv(4, makeWrongDivisor(1277, 28, 23, 11, 36, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누려고 했는데 잘못하여 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산하면 몫과 나머지는 얼마일까요?`)),
    lv(4, makeWrongDivisor(1278, 54, 12, 31, 27, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누어야 할 것을 잘못하여 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 올바르게 계산한 몫과 나머지는 각각 얼마일까요?`)),
    lv(4, makeWrongDivisor(1279, 19, 32, 6, 45, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누어야 할 것을 잘못하여 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바르게 계산해 보세요.`)),
    lv(4, makeWrongDivisor(1280, 46, 17, 25, 32, "도전", (w, q, r, t) => `어떤 수를 ${jEuro(t)} 나누어야 할 것을 잘못하여 ${jEuro(w)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 바른 계산의 몫과 나머지는 얼마일까요?`)),
    lv(4, makeReverse(1281, 37, 24, 16, "도전", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수는 얼마일까요?`)),
    lv(4, makeReverse(1282, 45, 18, 29, "도전", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수인지 구하세요.`)),
    lv(4, makeReverse(1283, 52, 14, 41, "도전", (d, q, r) => `나누는 수가 ${d}, 몫이 ${q}, 나머지가 ${r}인 나눗셈의 나누어지는 수는 얼마일까요?`)),
    lv(4, makeReverse(1284, 28, 31, 17, "도전", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었더니 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 그 어떤 수는 얼마일까요?`)),
    lv(4, makeReverse(1285, 63, 12, 47, "도전", (d, q, r) => `어떤 수를 ${jEuro(d)} 나누었을 때 몫이 ${q}, 나머지가 ${jIeot(r)}습니다. 어떤 수를 구해 보세요.`)),
    /* --- 4단계 나머지 성질 (12문제: 기존 0 + 신규 12) --- */
    lv(4, makeFromMaxRem(1286, 37, 24, "도전", (mr, q) => `어떤 수로 나누었더니 몫이 ${q}, 가장 큰 나머지가 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(4, makeFromMaxRem(1287, 43, 17, "도전", (mr, q) => `어떤 수를 나누었더니 몫이 ${q}, 나올 수 있는 가장 큰 나머지가 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(4, makeFromMaxRem(1288, 28, 31, "도전", (mr, q) => `어떤 수로 나누었을 때 몫이 ${q}, 가장 큰 나머지로 ${jIGa(mr)} 나왔습니다. 나누어지는 수를 구하세요.`)),
    lv(4, makeFromMaxRem(1289, 56, 14, "도전", (mr, q) => `어떤 수를 나누었더니 몫이 ${q}, 나머지는 나올 수 있는 것 중 가장 큰 수인 ${jIeot(mr)}습니다. 나누어지는 수는 얼마일까요?`)),
    lv(4, makeSmallestDivisor(1290, 41, 19, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 가장 작은 나누어지는 수는 얼마일까요?`)),
    lv(4, makeSmallestDivisor(1291, 35, 22, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 나누어지는 수 중 가장 작은 수는 얼마일까요?`)),
    lv(4, makeSmallestDivisor(1292, 48, 16, "도전", (rem, q) => `어떤 수를 어떤 수로 나누었더니 몫이 ${q}, 나머지가 ${jIeot(rem)}습니다. 가능한 나누어지는 수 중 가장 작은 수는?`)),
    lv(4, makeSmallestDivisor(1293, 29, 27, "도전", (rem, q) => `어떤 수를 □로 나누었더니 몫이 ${q}, 나머지로 ${jIGa(rem)} 나왔습니다. 가장 작은 나누어지는 수를 구하세요.`)),
    lv(4, makeMaxUnderBound(1294, 32, 19, 600, "도전", (d, r, bound) => `어떤 수를 ${jEuro(d)} 나누었더니 나머지가 ${jIeot(r)}습니다. 나누어지는 수가 ${bound}보다 작을 때, 가장 큰 나누어지는 수는 얼마일까요?`)),
    lv(4, makeMaxUnderBound(1295, 24, 17, 500, "도전", (d, r, bound) => `어떤 수를 ${jEuro(d)} 나누었더니 나머지가 ${jIeot(r)}습니다. 나누어지는 수가 ${bound}보다 작다고 할 때 가장 큰 수는 얼마일까요?`)),
    lv(4, makeMaxUnderBound(1296, 45, 32, 800, "도전", (d, r, bound) => `어떤 수를 ${jEuro(d)} 나눈 나머지가 ${jIeot(r)}습니다. ${bound}보다 작은 나누어지는 수 중 가장 큰 수는 얼마일까요?`)),
    lv(4, makeMaxUnderBound(1297, 36, 25, 700, "도전", (d, r, bound) => `어떤 수를 ${jEuro(d)} 나누었더니 나머지로 ${jIGa(r)} 나왔습니다. 나누어지는 수가 ${bound}보다 작을 때 가장 큰 나누어지는 수를 구하세요.`)),
    /* --- 4단계 복합 응용 (30문제: 기존 5 + 신규 25) --- */
    lv(4, makeMultiStep(503, "35 × 12", 35 * 12, 40, "roundup", "개", "도전",
      "공장에서 하루에 인형을 35개씩 12일 동안 만들었습니다. 만든 인형을 한 상자에 40개씩 모두 담으려면 상자는 최소 몇 개 필요할까요?",
      "전체 인형 개수 구하기", "35 × 12 = 420개", "35개씩 12일이니까 모두 420개의 인형을 만들었어요.")),
    lv(4, makeMultiStep(504, "16 × 18", 16 * 18, 25, "rounddown", "묶음", "도전",
      "학급이 16모둠이고 한 모둠당 색연필이 18자루씩 있습니다. 이 색연필을 25자루씩 한 묶음으로 묶으면 최대 몇 묶음이 될까요?",
      "전체 색연필 수 구하기", "16 × 18 = 288자루", "16모둠에 18자루씩이므로 모두 288자루예요.")),
    lv(4, makeMultiStep(508, "320 − 65", 320 - 65, 25, "rounddown", "봉지", "도전",
      "딸기가 320개 있었는데 65개는 가족들과 먹었습니다. 남은 딸기를 한 봉지에 25개씩 담으면 최대 몇 봉지가 될까요?",
      "남은 딸기 개수 구하기", "320 − 65 = 255개", "먹은 65개를 빼면 320 빼기 65는 255개가 남아요.")),
    lv(4, makeMultiStep(509, "15 × 24", 15 * 24, 48, "roundup", "상자", "도전",
      "어린이집에 우유가 하루에 15팩씩 24일치 배달되었습니다. 한 상자에 48팩씩 모두 보관하려면 상자는 최소 몇 개 필요할까요?",
      "전체 우유 팩 수 구하기", "15 × 24 = 360팩", "15팩씩 24일이니까 360팩이에요.")),
    lv(4, makeMultiStep(510, "42 × 11", 42 * 11, 22, "exact", "줄", "도전",
      "의자 42개씩 놓인 구역이 11개 있습니다. 이 의자를 한 줄에 22개씩 똑같이 다시 놓으면 모두 몇 줄이 될까요?",
      "전체 의자 수 구하기", "42 × 11 = 462개", "42개씩 11구역이므로 의자는 모두 462개예요.")),
    lv(4, makeAreaPerimeter(1298, 336, 16, "도전", (ar, sd) => `직사각형 모양 종이의 넓이가 ${ar}cm²이고 한 변이 ${sd}cm입니다. 이 종이의 둘레는 몇 cm일까요?`)),
    lv(4, makeAreaPerimeter(1299, 432, 18, "도전", (ar, sd) => `직사각형 모양 모형 화단의 넓이가 ${ar}cm²이고 한 변이 ${sd}cm입니다. 화단의 둘레는 몇 cm일까요?`)),
    lv(4, makeAreaPerimeter(1300, 525, 21, "도전", (ar, sd) => `가로가 ${sd}cm이고 넓이가 ${ar}cm²인 직사각형이 있습니다. 이 직사각형의 둘레는 몇 cm일까요?`)),
    lv(4, makeAreaPerimeter(1301, 684, 36, "도전", (ar, sd) => `넓이가 ${ar}cm²이고 세로가 ${sd}cm인 직사각형의 둘레는 몇 cm일까요?`)),
    lv(4, makeAreaPerimeter(1302, 832, 26, "도전", (ar, sd) => `넓이가 ${ar}cm²인 직사각형 모양 액자의 한 변이 ${sd}cm입니다. 액자의 둘레는 몇 cm일까요?`)),
    lv(4, makeAreaPerimeter(1303, 945, 27, "도전", (ar, sd) => `넓이가 ${ar}cm²인 직사각형 모양 돗자리의 한 변이 ${sd}cm일 때, 돗자리의 둘레는 몇 cm일까요?`)),
    lv(4, makeRatioSum(1304, 96, 2, "도전", (tot, k) => `형과 동생이 가진 구슬은 모두 ${tot}개입니다. 형의 구슬이 동생의 구슬의 ${k}배라면 동생의 구슬은 몇 개일까요?`, "small")),
    lv(4, makeRatioSum(1305, 135, 2, "도전", (tot, k) => `사탕 ${tot}개를 형과 동생이 나누어 가지려고 합니다. 형이 동생의 ${k}배를 가진다면 동생은 몇 개를 가질까요?`, "small")),
    lv(4, makeRatioSum(1306, 168, 3, "도전", (tot, k) => `어머니와 딸이 색종이 ${tot}장을 나누어 가집니다. 어머니가 딸의 ${k}배를 가진다면 어머니는 몇 장을 가질까요?`, "large")),
    lv(4, makeRatioSum(1307, 180, 3, "도전", (tot, k) => `책 ${tot}권이 두 서가에 나뉘어 꽂혀 있습니다. 큰 서가가 작은 서가의 ${k}배라면 큰 서가에는 몇 권일까요?`, "large")),
    lv(4, makeRatioDiff(1308, 48, 3, "도전", (df, k) => `형과 동생이 가진 구슬의 차이는 ${df}개입니다. 형이 동생의 ${k}배라면 동생의 구슬은 몇 개일까요?`, "small")),
    lv(4, makeRatioDiff(1309, 60, 4, "도전", (df, k) => `언니가 가진 스티커가 동생보다 ${df}장 더 많고, 언니가 동생의 ${k}배입니다. 언니는 몇 장 가지고 있을까요?`, "large")),
    lv(4, makeRatioDiff(1310, 75, 4, "도전", (df, k) => `사과가 든 상자 두 개의 사과 수 차이는 ${df}개이고, 많은 상자에는 적은 상자의 ${k}배가 들어 있습니다. 적은 상자에는 몇 개일까요?`, "small")),
    lv(4, makeRatioDiff(1311, 900, 3, "도전", (df, k) => `형과 동생의 용돈은 ${df}원 차이가 나고 형의 용돈이 동생의 ${k}배입니다. 형의 용돈은 몇 원일까요?`, "large")),
    lv(4, makeMultiStep(1312, "24 × 12 − 58", 230, 25, "roundup", "개", "도전", "한 상자에 사과가 24개씩 12상자 있었습니다. 이 중 58개를 먹고 남은 사과를 25개씩 바구니에 담으려면 바구니는 최소 몇 개 필요할까요?", "전체 사과 수 구하고 먹은 것 빼기", "24 × 12 − 58 = 230개", "24개씩 12상자면 288개이고, 58개를 먹으면 230개가 남아요.")),
    lv(4, makeMultiStep(1313, "32 × 14 − 45", 403, 28, "roundup", "일", "도전", "하루에 32쪽씩 14일 동안 읽은 책의 전체 쪽수를 구했습니다. 그중 45쪽은 이미 요약했고, 남은 쪽을 하루에 28쪽씩 읽으려면 다 읽는 데 최소 며칠이 걸릴까요?", "전체 쪽수 구하고 요약한 것 빼기", "32 × 14 − 45 = 403쪽", "32쪽씩 14일이면 448쪽이고, 45쪽을 빼면 403쪽이에요.")),
    lv(4, makeMultiStep(1314, "45 × 16 − 36", 684, 25, "roundup", "개", "도전", "공장에서 하루에 인형을 45개씩 16일 동안 만들었습니다. 불량품 36개를 빼고 남은 인형을 한 상자에 25개씩 담으려면 상자는 최소 몇 개 필요할까요?", "전체 인형 수 구하고 불량품 빼기", "45 × 16 − 36 = 684개", "45개씩 16일이면 720개이고, 불량품 36개를 빼면 684개예요.")),
    lv(4, makeMultiStep(1315, "18 × 10 − 42", 138, 24, "roundup", "개", "도전", "쿠키가 한 상자에 18개씩 10상자 있습니다. 42개를 선물로 주고 남은 쿠키를 한 봉지에 24개씩 담으려면 봉지는 최소 몇 개 필요할까요?", "전체 쿠키 수 구하고 준 것 빼기", "18 × 10 − 42 = 138개", "18개씩 10상자면 180개이고, 42개를 주면 138개가 남아요.")),
    lv(4, makeMultiStep(1316, "146 + 189 − 35", 300, 24, "roundup", "봉지", "도전", "딸기가 어제 146개, 오늘 189개 들어왔습니다. 그중 35개는 상해서 버리고, 남은 딸기를 한 봉지에 24개씩 담으려면 봉지는 최소 몇 개 필요할까요?", "전체 딸기 수 구하고 버린 것 빼기", "146 + 189 − 35 = 300개", "146개와 189개를 더하면 335개이고, 35개를 빼면 300개예요.")),
    lv(4, makeMultiStep(1317, "174 + 59 − 43", 190, 32, "roundup", "개", "도전", "도서관에 새 책 174권이 들어왔고 오늘 59권이 더 들어왔습니다. 그중 43권을 다른 도서관에 보내면 남은 책을 한 서가에 32권씩 꽂을 때 서가는 최소 몇 개 필요할까요?", "전체 책 수 구하고 보낸 것 빼기", "174 + 59 − 43 = 190권", "174권과 59권을 더하면 233권이고, 43권을 빼면 190권이에요.")),
    lv(4, makeMultiStep(1318, "126 + 14 − 12", 128, 32, "exact", "대", "도전", "체험 학습에 학생 126명과 선생님 14명이 참가했습니다. 그중 12명이 빠지고 남은 사람이 32인승 버스를 나누어 타려면 버스는 최소 몇 대 필요할까요?", "전체 인원 구하고 빠진 사람 빼기", "126 + 14 − 12 = 128명", "학생 126명과 선생님 14명을 더하면 140명이고, 12명을 빼면 128명이에요.")),
    lv(4, makeMultiStep(1319, "16 × 18", 288, 24, "exact", "일", "도전", "지우는 하루에 16쪽씩 18일 동안 읽으면 다 읽는 책을 가지고 있습니다. 이 책을 하루에 24쪽씩 읽는다면 며칠 만에 다 읽을 수 있을까요?", "전체 쪽수 구하기", "16 × 18 = 288쪽", "하루 16쪽씩 18일이니까 16 곱하기 18은 288쪽이에요.")),
    lv(4, makeMultiStep(1320, "20 × 15", 300, 25, "exact", "일", "도전", "영어 단어를 하루에 20개씩 15일 동안 외우면 다 외우는 단어장이 있습니다. 하루에 25개씩 외운다면 며칠 만에 다 외울 수 있을까요?", "전체 단어 수 구하기", "20 × 15 = 300개", "하루 20개씩 15일이니까 모두 300개예요.")),
    lv(4, makeMultiStep(1321, "20 × 12 × 250", 60000, 8, "exact", "원", "도전", "쿠키가 한 상자에 20개씩 들어 있습니다. 이런 쿠키 12상자를 1개에 250원씩 팔았습니다. 번 돈을 8명이 똑같이 나누면 한 사람은 몇 원일까요?", "판 돈 구하기", "20 × 12 × 250 = 60000원", "한 상자에 20개씩 12상자면 240개이고, 250원씩 팔면 60000원이에요.")),
    lv(4, makeMultiStep(1322, "3200 × 10", 32000, 8, "exact", "원", "도전", "빵이 한 봉지에 16개씩 들어 있고, 한 봉지는 3200원입니다. 빵 10봉지를 사서 8명이 똑같이 나누어 낼 때 한 사람은 얼마를 내야 할까요?", "전체 가격 구하기", "3200 × 10 = 32000원", "한 봉지 3200원짜리 10봉지면 모두 32000원이에요.")),
    /* --- 4단계 기본 문장제 (18문제: 기존 0 + 신규 18) --- */
    lv(4, makeBasicWord(1323, 1250, 48, "도전", (a, b) => `구슬 ${a}개를 한 주머니에 ${b}개씩 담으려고 합니다. 몇 주머니에 담을 수 있고, 몇 개가 남을까요?`, "주머니", "개")),
    lv(4, makeBasicWord(1324, 1036, 34, "도전", (a, b) => `사탕 ${a}개를 친구들에게 ${b}개씩 똑같이 나누어 주려고 합니다. 몇 명에게 줄 수 있고, 몇 개가 남을까요?`, "명", "개")),
    lv(4, makeBasicWord(1325, 1442, 46, "도전", (a, b) => `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 몇 묶음이 되고, 몇 권이 남을까요?`, "묶음", "권")),
    lv(4, makeBasicWord(1326, 910, 25, "도전", (a, b) => `연필 ${a}자루를 한 통에 ${b}자루씩 담으려고 합니다. 몇 통이 되고, 몇 자루가 남을까요?`, "통", "자루")),
    lv(4, makeBasicWord(1327, 1153, 38, "도전", (a, b) => `초콜릿 ${a}개를 한 봉지에 ${b}개씩 포장하려고 합니다. 몇 봉지가 되고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(4, makeBasicWord(1328, 968, 44, "도전", (a, b) => `딸기 ${a}개를 한 접시에 ${b}개씩 담으려고 합니다. 몇 접시에 담을 수 있고, 몇 개가 남을까요?`, "접시", "개")),
    lv(4, makeBasicWord(1329, 1320, 48, "도전", (a, b) => `색종이 ${a}장을 한 봉지에 ${b}장씩 넣으려고 합니다. 몇 봉지가 되고, 몇 장이 남을까요?`, "봉지", "장")),
    lv(4, makeBasicWord(1330, 1175, 47, "도전", (a, b) => `우유팩 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(4, makeBasicWord(1331, 1286, 32, "도전", (a, b) => `바둑돌 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(4, makeBasicWord(1332, 1008, 28, "도전", (a, b) => `종이학 ${a}마리를 한 병에 ${b}마리씩 넣으려고 합니다. 몇 병이 되고, 몇 마리가 남을까요?`, "병", "마리")),
    lv(4, makeBasicWord(1333, 1113, 53, "도전", (a, b) => `호두 ${a}개를 한 봉지에 ${b}개씩 담으려고 합니다. 몇 봉지에 담을 수 있고, 몇 개가 남을까요?`, "봉지", "개")),
    lv(4, makeBasicWord(1334, 1470, 35, "도전", (a, b) => `단추 ${a}개를 한 통에 ${b}개씩 담으려고 합니다. 몇 통이 되고, 몇 개가 남을까요?`, "통", "개")),
    lv(4, makeBasicWord(1335, 1254, 29, "도전", (a, b) => `사진 ${a}장을 한 쪽에 ${b}장씩 붙이려고 합니다. 몇 쪽에 붙일 수 있고, 몇 장이 남을까요?`, "쪽", "장")),
    lv(4, makeBasicWord(1336, 1032, 24, "도전", (a, b) => `빵 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(4, makeBasicWord(1337, 1450, 48, "도전", (a, b) => `우유 ${a}팩을 한 상자에 ${b}팩씩 담으려고 합니다. 몇 상자가 되고, 몇 팩이 남을까요?`, "상자", "팩")),
    lv(4, makeBasicWord(1338, 1280, 40, "도전", (a, b) => `도토리 ${a}개를 한 바구니에 ${b}개씩 담으려고 합니다. 몇 바구니에 담을 수 있고, 몇 개가 남을까요?`, "바구니", "개")),
    lv(4, makeBasicWord(1339, 1369, 45, "도전", (a, b) => `사과 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 몇 상자가 되고, 몇 개가 남을까요?`, "상자", "개")),
    lv(4, makeBasicWord(1340, 1386, 33, "도전", (a, b) => `열매 ${a}개를 한 봉지에 ${b}개씩 담으려고 합니다. 몇 봉지에 담을 수 있고, 몇 개가 남을까요?`, "봉지", "개")),
  ];

  window.APPLIED_DIVISION_BANK = APPLIED_BANK;
})();
