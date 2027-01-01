/* ============================================================================
   초등 4학년 수학 계산·규칙 5단원 500문제 은행 (100% 오리지널 · 코드 자동 검증)
   ■ 5개 단원 × 4단계 × 25문제 = 500문제
      - big_numbers    (큰 수)                    : 억·조 읽기/쓰기, 자릿값, 뛰어 세기, 크기 비교, 응용
      - multiplication (곱셈)                     : (세 자리)×(몇십), (세 자리)×(두 자리), 응용, 되돌리기, 두 단계
      - fractions      (분수의 덧셈과 뺄셈)        : 동분모 진분수/대분수 덧셈·뺄셈, 받아올림/받아내림, 문장제
      - decimals       (소수의 덧셈과 뺄셈)        : 소수 첫째/둘째 자리 비교, 덧셈·뺄셈, 단위 변환, 응용
      - patterns       (규칙 찾기)                 : 수 배열, 계산식, 도형/타일, 빈칸 추론
   ■ 공개 API (정적 브라우저, ES 모듈 없이 동작)
      - window.MATH_CALC_BANK : 문제 객체 배열 (500개)
      - window.MATH_CALC_TWINS.generate(unit, level) : 모든 단원×단계 절차적 쌍둥이 문제 생성기
   ■ 모든 정답은 코드로 계산하며, 별도 Node 검증 스크립트로 전수 검산합니다.
   ============================================================================ */
(function () {
  "use strict";

  var UNIT_LABELS = {
    big_numbers: "큰 수",
    multiplication: "곱셈",
    fractions: "분수의 덧셈과 뺄셈",
    decimals: "소수의 덧셈과 뺄셈",
    patterns: "규칙 찾기"
  };
  var LEVEL_LABELS = {
    1: "1단계 초급",
    2: "2단계 중급",
    3: "3단계 응용",
    4: "4단계 심화"
  };
  var UNIT_PREFIX = {
    big_numbers: "bn",
    multiplication: "mul",
    fractions: "frac",
    decimals: "dec",
    patterns: "pat"
  };
  var UNIT_ORDER = ["big_numbers", "multiplication", "fractions", "decimals", "patterns"];

  /* ------------------------------------------------------------------ RNG */
  function hashSeed(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randInt(rng, a, b) {
    return a + Math.floor(rng() * (b - a + 1));
  }
  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }
  function shuffle(rng, arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  function sum(arr) {
    var s = 0;
    for (var i = 0; i < arr.length; i++) s += arr[i];
    return s;
  }
  function range(a, b) {
    var out = [];
    for (var i = a; i <= b; i++) out.push(i);
    return out;
  }
  function uniquePush(list, seen, v) {
    var s = String(v);
    if (!seen[s]) { seen[s] = true; list.push(s); }
  }

  /* --------------------------------------------------- 숫자 표기 / 한글 읽기 */
  function fmtComma(n) {
    var neg = n < 0;
    var s = String(Math.abs(Math.floor(n)));
    s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return neg ? "-" + s : s;
  }

  var KO_DIGIT = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
  var KO_SMALL_UNIT = ["천", "백", "십", ""];
  var KO_BIG_UNIT = ["", "만", "억", "조", "경"];

  function koreanGroup(g) {
    var d = [Math.floor(g / 1000) % 10, Math.floor(g / 100) % 10, Math.floor(g / 10) % 10, g % 10];
    var s = "";
    for (var i = 0; i < 4; i++) {
      if (d[i] === 0) continue;
      if (i < 3 && d[i] === 1) s += KO_SMALL_UNIT[i];
      else s += KO_DIGIT[d[i]] + KO_SMALL_UNIT[i];
    }
    return s;
  }

  // 0 < n < 1e16 범위에서 표준 한글 읽기 (네 자리씩 끊어 읽기)
  // 큰 단위(만/억/조)의 값이 1인 경우는 생성기에서 피하고, 아래는 일반 규칙을 따른다.
  function koreanNumber(n) {
    n = Math.floor(n);
    if (n === 0) return "영";
    var groups = [];
    var t = n;
    while (t > 0) {
      groups.push(t % 10000);
      t = Math.floor(t / 10000);
    }
    var parts = [];
    for (var i = groups.length - 1; i >= 0; i--) {
      var g = groups[i];
      if (g === 0) continue;
      if (g === 1 && i >= 1) {
        if (i === 1) parts.push("만");
        else parts.push("일" + KO_BIG_UNIT[i]);
      } else {
        parts.push(koreanGroup(g) + KO_BIG_UNIT[i]);
      }
    }
    return parts.join(" ");
  }

  var PLACE_NAMES = [
    "일의 자리", "십의 자리", "백의 자리", "천의 자리",
    "만의 자리", "십만의 자리", "백만의 자리", "천만의 자리",
    "억의 자리", "십억의 자리", "백억의 자리", "천억의 자리",
    "조의 자리", "십조의 자리", "백조의 자리", "천조의 자리"
  ];
  var PLACE_VALUES = [
    1, 10, 100, 1000,
    10000, 100000, 1000000, 10000000,
    100000000, 1000000000, 10000000000, 100000000000,
    1000000000000, 10000000000000, 100000000000000, 1000000000000000
  ];
  function digitAt(n, p) {
    return Math.floor(n / PLACE_VALUES[p]) % 10;
  }
  function countDigit(n, d) {
    var s = String(n), c = 0;
    for (var i = 0; i < s.length; i++) if (s.charAt(i) === String(d)) c++;
    return c;
  }
  function numDigits(n) {
    return String(Math.floor(n)).length;
  }

  // 자릿수를 조금 바꾸거나 두 자리를 맞바꾼, 모양이 비슷한 다른 수 만들기
  function mutateDigits(rng, n) {
    var s = String(Math.floor(n));
    for (var attempt = 0; attempt < 30; attempt++) {
      var arr = s.split("");
      if (rng() < 0.6) {
        var idx = randInt(rng, 0, arr.length - 1);
        var options = [];
        for (var d = 0; d <= 9; d++) {
          var ch = String(d);
          if (ch === arr[idx]) continue;
          if (idx === 0 && d === 0) continue;
          options.push(ch);
        }
        arr[idx] = pick(rng, options);
      } else {
        if (arr.length < 2) continue;
        var i = randInt(rng, 0, arr.length - 1);
        var j = randInt(rng, 0, arr.length - 1);
        if (i === j) j = (j + 1) % arr.length;
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        if (arr[0] === "0") continue;
      }
      var m = Number(arr.join(""));
      if (isFinite(m) && m !== n && String(m).length === s.length) return m;
    }
    return n + 1;
  }

  function makeMutatedSet(rng, n, count) {
    var out = [], seen = {};
    seen[String(n)] = true;
    var guard = 0;
    while (out.length < count && guard < 200) {
      guard++;
      var m = mutateDigits(rng, n);
      if (!seen[String(m)]) { seen[String(m)] = true; out.push(m); }
    }
    return out;
  }

  /* --------------------------------------------------------------- 분수 도구 */
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function fr(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function frAdd(a, b) { return fr(a.n * b.d + b.n * a.d, a.d * b.d); }
  function frSub(a, b) { return fr(a.n * b.d - b.n * a.d, a.d * b.d); }
  function frCmp(a, b) { return a.n * b.d - b.n * a.d; }
  function frStr(f) {
    if (f.n === 0) return "0";
    if (f.d === 1) return String(f.n);
    if (f.n < f.d) return f.n + "/" + f.d;
    var w = Math.floor(f.n / f.d), r = f.n % f.d;
    if (r === 0) return String(w);
    return w + josSuffix(w, "과", "와") + " " + r + "/" + f.d;
  }
  // 대분수 표기 문자열 만들기: 예) 1과 3/4
  function mixedStr(w, n, d) {
    if (n === 0) return String(w);
    if (w === 0) return frStr(fr(n, d));
    return w + josSuffix(w, "과", "와") + " " + frStr(fr(n, d));
  }
  function fracChoices(rng, answerF, candFracs) {
    var ans = frStr(answerF);
    var seen = {}; seen[ans] = true;
    var pool = [];
    for (var i = 0; i < candFracs.length; i++) {
      var f = candFracs[i];
      if (!f || !isFinite(f.n) || !isFinite(f.d) || f.d <= 0 || f.n < 0) continue;
      var s = frStr(fr(f.n, f.d));
      if (seen[s]) continue;
      seen[s] = true; pool.push(s);
    }
    var guard = 0;
    while (pool.length < 3 && guard < 300) {
      guard++;
      var den = randInt(rng, 2, 12);
      var num = randInt(rng, 0, den * 2 - 1);
      var s2 = frStr(fr(num, den));
      if (!seen[s2]) { seen[s2] = true; pool.push(s2); }
    }
    if (pool.length < 3) throw new Error("fracChoices: 풀이 부족 (" + ans + ")");
    var chosen = shuffle(rng, pool).slice(0, 3);
    return { choices: shuffle(rng, [ans].concat(chosen)), answer: ans };
  }

  /* --------------------------------------------------------------- 소수 도구 */
  // h: 소수 둘째 자리까지를 100배 한 정수 (예: 3.45 -> 345)
  function dstr(h) {
    if (h < 0) return "-" + dstr(-h);
    var whole = Math.floor(h / 100), frac = h % 100;
    if (frac === 0) return String(whole);
    if (frac % 10 === 0) return whole + "." + (frac / 10);
    return whole + "." + (frac < 10 ? "0" + frac : String(frac));
  }

  /* ------------------------------------------------------------ 선택지 도구 */
  function buildChoice(rng, answer, candidates) {
    answer = String(answer);
    var seen = {}; seen[answer] = true;
    var pool = [];
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] === undefined || candidates[i] === null) continue;
      var s = String(candidates[i]);
      if (s === "NaN" || s === "undefined" || s === "Infinity" || s.indexOf("${") >= 0) continue;
      if (seen[s]) continue;
      seen[s] = true; pool.push(s);
    }
    if (pool.length < 3) throw new Error("buildChoice: 오답 후보 부족 (" + answer + ", 후보 " + pool.length + ")");
    var chosen = shuffle(rng, pool).slice(0, 3);
    return { choices: shuffle(rng, [answer].concat(chosen)), answer: answer };
  }

  /* ------------------------------------------------------ 템플릿 등록 저장소 */
  var T = {}; // T[unit][level] = [{ fn: function(rng), n: 문제 수 }]
  function reg(unit, level, specs) {
    if (!T[unit]) T[unit] = {};
    T[unit][level] = specs;
  }

  /* ======================================================================
     단원 1. 큰 수 (big_numbers) — 4단계 × 25문제 = 100문제
     ====================================================================== */

  function josaNum(n, withB, withoutB) {
    var last = Math.abs(Math.floor(n)) % 10;
    var has = [0, 1, 3, 6, 7, 8].indexOf(last) >= 0;
    if (withB === "으로" && [1, 7, 8].indexOf(last) >= 0) has = false;
    return n + (has ? withB : withoutB);
  }
  function josSuffix(n, withB, withoutB) {
    var s = String(n);
    return josaNum(n, withB, withoutB).slice(s.length);
  }
  function josaWord(w, withB, withoutB) {
    var c = w.charCodeAt(w.length - 1);
    var has = (c >= 0xAC00 && c <= 0xD7A3) ? ((c - 0xAC00) % 28 !== 0) : false;
    return w + (has ? withB : withoutB);
  }

  function groupWordsForRead(n) {
    var groups = [];
    var t = Math.floor(n);
    var i = 0;
    while (t > 0) {
      var g = t % 10000;
      if (g > 0) {
        var w;
        if (g === 1 && i === 1) w = "만";
        else if (g === 1 && i >= 2) w = "일" + KO_BIG_UNIT[i];
        else w = koreanGroup(g) + KO_BIG_UNIT[i];
        groups.unshift(w);
      }
      t = Math.floor(t / 10000);
      i++;
    }
    return groups;
  }

  function bnSmallNumberL1(rng) {
    var man = randInt(rng, 2, 9999);
    var low = randInt(rng, 0, 9999);
    return man * 10000 + low;
  }

  // 억·조 단위가 섞인 큰 수 (각 단위 묶음이 1인 경우는 피해 읽기 ambiguity 제거)
  function bnBigNumber(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var hasJo = rng() < 0.5;
      var g0 = rng() < 0.8 ? randInt(rng, 1, 9999) : 0;
      var g1 = rng() < 0.85 ? randInt(rng, 2, 9999) : 0;
      var g2 = rng() < 0.75 ? randInt(rng, 2, 9999) : 0;
      var g3 = hasJo ? randInt(rng, 2, 999) : 0;
      if (g3 === 0 && g2 === 0) g2 = randInt(rng, 2, 9999);
      var nonzero = (g0 > 0 ? 1 : 0) + (g1 > 0 ? 1 : 0) + (g2 > 0 ? 1 : 0) + (g3 > 0 ? 1 : 0);
      var n = g3 * 1000000000000 + g2 * 100000000 + g1 * 10000 + g0;
      if (nonzero >= 2 && n >= 100000000 && n <= 999999999999999) return n;
    }
    return 123456789012;
  }

  function bnMakeSameLengthSet(rng, len, count) {
    var lo = Math.pow(10, len - 1);
    var hi = Math.pow(10, len) - 1;
    var base = randInt(rng, Math.floor(lo + (hi - lo) * 0.1), Math.floor(lo + (hi - lo) * 0.85));
    var nums = [base];
    var seen = {};
    seen[String(base)] = true;
    var guard = 0;
    while (nums.length < count && guard < 500) {
      guard++;
      var m = mutateDigits(rng, base);
      if (numDigits(m) !== len || m > hi || m < lo) continue;
      if (!seen[String(m)]) { seen[String(m)] = true; nums.push(m); }
    }
    return nums;
  }

  /* ---------------------------- 큰 수 · 1단계 (초급) ---------------------------- */

  function bnL1Read(rng) {
    var n = bnSmallNumberL1(rng);
    var ans = koreanNumber(n);
    var muts = makeMutatedSet(rng, n, 6);
    var ch = buildChoice(rng, ans, muts.map(koreanNumber));
    return {
      prompt: "다음 수를 바르게 읽은 것은?\n" + fmtComma(n),
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "오른쪽부터 네 자리씩 끊어 만 단위와 만 아래의 수를 차례로 읽습니다.",
      steps: [
        "오른쪽부터 네 자리씩 끊어 각 묶음을 읽으면 " + groupWordsForRead(n).join(" / ") + "입니다.",
        "각 묶음에 만 단위를 붙여 높은 단위부터 이어서 읽습니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function bnL1Write(rng) {
    var n = bnSmallNumberL1(rng);
    var word = koreanNumber(n);
    var muts = makeMutatedSet(rng, n, 6);
    var ch = buildChoice(rng, String(n), muts.map(String));
    return {
      prompt: "다음 수를 숫자로 바르게 나타낸 것은?\n\"" + word + "\"",
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "만 단위와 만 아래의 수를 나누어, 각 숫자가 어느 자리에 오는지 생각합니다.",
      steps: [
        "읽은 수를 네 자리씩 끊으면 " + groupWordsForRead(n).join(" / ") + "입니다.",
        "각 묶음을 자릿값에 맞추어 숫자로 이어 쓰면 " + fmtComma(n) + "입니다.",
        "정답 및 검산: " + n
      ]
    };
  }

  function bnL1PlaceValue(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var n = randInt(rng, 1000000, 9999999);
      var p = randInt(rng, 1, 6);
      var d = digitAt(n, p);
      if (d === 0 || countDigit(n, d) !== 1) continue;
      var val = d * PLACE_VALUES[p];
      return {
        prompt: "수 " + fmtComma(n) + "에서 숫자 " + josaNum(d, "이", "가") + " 나타내는 값은 얼마입니까?",
        inputType: "text",
        answer: String(val),
        hint: "어떤 자리 숫자가 나타내는 값은 그 숫자에 그 자리의 값을 곱한 것과 같습니다.",
        steps: [
          "숫자 " + josaNum(d, "은", "는") + " " + PLACE_NAMES[p] + "에 있습니다.",
          PLACE_NAMES[p] + "의 값은 " + fmtComma(PLACE_VALUES[p]) + "이므로 " + d + " × " + fmtComma(PLACE_VALUES[p]) + " = " + fmtComma(val) + "입니다.",
          "정답 및 검산: " + val
        ]
      };
    }
    throw new Error("bnL1PlaceValue generation failed");
  }

  function bnL1PlaceName(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var n = randInt(rng, 1000000, 9999999);
      var p = randInt(rng, 0, 6);
      var d = digitAt(n, p);
      if (d === 0 || countDigit(n, d) !== 1) continue;
      var ans = PLACE_NAMES[p];
      var cand = [];
      for (var q = 0; q <= 6; q++) if (q !== p) cand.push(PLACE_NAMES[q]);
      var ch = buildChoice(rng, ans, cand);
      return {
        prompt: "수 " + fmtComma(n) + "에서 숫자 " + josaNum(d, "이", "가") + " 있는 자리는 어느 자리입니까?",
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "오른쪽 끝자리부터 일, 십, 백, 천, 만, 십만, 백만의 자리로 차례로 올라갑니다.",
        steps: [
          "오른쪽 끝자리부터 자리를 세어 숫자 " + josaNum(d, "이", "가") + " 어느 자리에 있는지 확인합니다.",
          "숫자 " + josaNum(d, "은", "는") + " " + PLACE_NAMES[p] + "에 있습니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("bnL1PlaceName generation failed");
  }

  function bnL1Jump(rng) {
    var step = pick(rng, [1000, 10000, 100000]);
    var k = randInt(rng, 2, 5);
    var start = randInt(rng, 20, 990) * step;
    var ans = start + k * step;
    return {
      prompt: "수 " + fmtComma(start) + "에서 " + fmtComma(step) + "씩 " + k + "번 뛰어 세면 얼마가 됩니까?",
      inputType: "text",
      answer: String(ans),
      hint: "뛰어 세는 간격과 뛰어 세는 횟수를 곱한 만큼 수가 커집니다.",
      steps: [
        fmtComma(step) + " × " + k + " = " + fmtComma(k * step) + "만큼 커집니다.",
        fmtComma(start) + " + " + fmtComma(k * step) + " = " + fmtComma(ans) + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  /* ---------------------------- 큰 수 · 2단계 (중급) ---------------------------- */

  function bnL2Read(rng) {
    var n = bnBigNumber(rng);
    var ans = koreanNumber(n);
    var muts = makeMutatedSet(rng, n, 6);
    var ch = buildChoice(rng, ans, muts.map(koreanNumber));
    return {
      prompt: "다음 수를 바르게 읽은 것은?\n" + fmtComma(n),
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "오른쪽부터 네 자리씩 끊어 각 묶음을 만, 억, 조 단위와 함께 읽습니다.",
      steps: [
        "오른쪽부터 네 자리씩 끊어 각 묶음을 읽으면 " + groupWordsForRead(n).join(" / ") + "입니다.",
        "각 묶음에 만·억·조 단위를 붙여 높은 단위부터 이어서 읽습니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function bnL2Write(rng) {
    var n = bnBigNumber(rng);
    var word = koreanNumber(n);
    var muts = makeMutatedSet(rng, n, 6);
    var ch = buildChoice(rng, String(n), muts.map(String));
    return {
      prompt: "다음 수를 숫자로 바르게 나타낸 것은?\n\"" + word + "\"",
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "조, 억, 만 단위마다 네 자리씩 숫자를 채워 넣고, 비어 있는 자리는 0으로 씁니다.",
      steps: [
        "읽은 수를 네 자리씩 끊으면 " + groupWordsForRead(n).join(" / ") + "입니다.",
        "각 단위를 자릿값에 맞추어 이어 쓰면 " + fmtComma(n) + "입니다.",
        "정답 및 검산: " + n
      ]
    };
  }

  function bnL2Compare(rng, wantMax) {
    var len = randInt(rng, 8, 11);
    var nums = bnMakeSameLengthSet(rng, len, 4);
    var best = wantMax ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
    var ans = fmtComma(best);
    var choices = shuffle(rng, nums.map(fmtComma));
    var list = nums.map(fmtComma).join(", ");
    return {
      prompt: "다음 수 중에서 " + (wantMax ? "가장 큰 수" : "가장 작은 수") + "는 어느 것입니까?\n" + list,
      inputType: "choice",
      choices: choices,
      answer: ans,
      hint: "자릿수가 같으면 가장 높은 자리의 숫자부터 차례로 비교합니다.",
      steps: [
        "네 수는 모두 " + len + "자리 수이므로 맨 앞자리 숫자부터 차례로 비교합니다.",
        "같은 자리의 숫자가 다를 때 더 " + (wantMax ? "큰" : "작은") + " 숫자가 있는 수가 더 " + (wantMax ? "큰" : "작은") + " 수입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }
  function bnL2CompareMax(rng) { return bnL2Compare(rng, true); }
  function bnL2CompareMin(rng) { return bnL2Compare(rng, false); }

  function bnL2Jump(rng) {
    var step = pick(rng, [100000, 1000000, 10000000, 100000000]);
    var k = randInt(rng, 2, 4);
    var up = rng() < 0.55;
    var start = randInt(rng, 20, 900) * step;
    var ans = up ? start + k * step : start - k * step;
    return {
      prompt: "수 " + fmtComma(start) + "에서 " + fmtComma(step) + "씩 " + k + "번 " + (up ? "뛰어 세면" : "거꾸로 뛰어 세면") + " 얼마가 됩니까?",
      inputType: "text",
      answer: String(ans),
      hint: (up ? "커지는" : "작아지는") + " 만큼을 간격과 횟수의 곱으로 구한 뒤 처음 수에 반영합니다.",
      steps: [
        fmtComma(step) + " × " + k + " = " + fmtComma(k * step) + "만큼 " + (up ? "커집니다" : "작아집니다") + ".",
        fmtComma(start) + (up ? " + " : " − ") + fmtComma(k * step) + " = " + fmtComma(ans) + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function bnL2DigitPos(rng) {
    for (var attempt = 0; attempt < 100; attempt++) {
      var n = bnBigNumber(rng);
      var len = numDigits(n);
      var p1 = randInt(rng, 4, len - 1);
      var p2 = randInt(rng, 4, len - 1);
      if (p1 === p2) continue;
      var d1 = digitAt(n, p1), d2 = digitAt(n, p2);
      var total = d1 + d2;
      if (total === 0) continue;
      return {
        prompt: "수 " + fmtComma(n) + "에서 " + PLACE_NAMES[p1] + " 숫자와 " + PLACE_NAMES[p2] + " 숫자의 합은 얼마입니까?",
        inputType: "text",
        answer: String(total),
        hint: "오른쪽 끝에서부터 자리를 세어 각 자리의 숫자를 찾습니다.",
        steps: [
          PLACE_NAMES[p1] + "의 숫자는 " + d1 + ", " + PLACE_NAMES[p2] + "의 숫자는 " + d2 + "입니다.",
          d1 + " + " + d2 + " = " + total + "입니다.",
          "정답 및 검산: " + total
        ]
      };
    }
    throw new Error("bnL2DigitPos generation failed");
  }

  /* ---------------------------- 큰 수 · 3단계 (응용) ---------------------------- */

  function bnL3Order(rng) {
    var len = randInt(rng, 8, 11);
    var nums = bnMakeSameLengthSet(rng, len, 4);
    var desc = rng() < 0.6;
    var sep = desc ? " > " : " < ";
    var ordered = nums.slice().sort(function (a, b) { return desc ? b - a : a - b; });
    var ans = ordered.map(fmtComma).join(sep);
    var pool = [];
    var guard = 0;
    while (pool.length < 8 && guard < 100) {
      guard++;
      var s = shuffle(rng, nums).map(fmtComma).join(sep);
      if (s !== ans) pool.push(s);
    }
    var ch = buildChoice(rng, ans, pool);
    return {
      prompt: "다음 네 수를 " + (desc ? "큰 수부터" : "작은 수부터") + " 차례대로 늘어놓은 것은?\n" + nums.map(fmtComma).join(", "),
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "자릿수가 같으므로 높은 자리 숫자부터 차례로 비교하여 순서를 정합니다.",
      steps: [
        "네 수의 자릿수가 같으므로 맨 앞자리 숫자부터 차례로 비교합니다.",
        "비교한 순서대로 늘어놓으면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function bnL3MakeNumber(rng) {
    for (var attempt = 0; attempt < 100; attempt++) {
      var digits = shuffle(rng, range(0, 9)).slice(0, 5);
      var nz = digits.filter(function (d) { return d > 0; }).length;
      if (nz < 2) continue;
      var wantMax = rng() < 0.55;
      var maxVal = Number(digits.slice().sort(function (a, b) { return b - a; }).join(""));
      var asc = digits.slice().sort(function (a, b) { return a - b; });
      var minDigits = asc.slice();
      if (asc[0] === 0) {
        var k = 0;
        while (asc[k] === 0) k++;
        minDigits = [asc[k]].concat(asc.slice(0, k)).concat(asc.slice(k + 1));
      }
      var minVal = Number(minDigits.join(""));
      var correct = wantMax ? maxVal : minVal;
      if (numDigits(correct) !== 5) continue;
      var ans = fmtComma(correct);
      var cand = [];
      for (var t = 0; t < 40; t++) {
        var perm = shuffle(rng, digits);
        if (perm[0] === 0) continue;
        var v = Number(perm.join(""));
        if (v !== correct) cand.push(fmtComma(v));
      }
      var ch = buildChoice(rng, ans, cand);
      return {
        prompt: "숫자 카드 " + digits.join(", ") + josSuffix(digits[4], "을", "를") + " 한 번씩만 써서 만들 수 있는 가장 " + (wantMax ? "큰" : "작은") + " 수는 어느 것입니까?",
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: wantMax ? "큰 숫자부터 차례로 높은 자리에 놓습니다." : "0이 아닌 가장 작은 숫자를 맨 앞에 놓고 나머지는 작은 숫자부터 높은 자리에 놓습니다.",
        steps: [
          "숫자 카드를 크기순으로 늘어놓으면 " + asc.join(", ") + "입니다.",
          wantMax ? "가장 큰 수는 큰 숫자부터 차례로 놓아 " + fmtComma(maxVal) + "입니다." : "가장 작은 수는 0이 아닌 가장 작은 숫자를 맨 앞에 놓아 " + fmtComma(minVal) + "입니다.",
          "정답 및 검산: " + ans + " (가장 큰 수 " + fmtComma(maxVal) + ", 가장 작은 수 " + fmtComma(minVal) + ")"
        ]
      };
    }
    throw new Error("bnL3MakeNumber generation failed");
  }

  function bnL3JumpMixed(rng) {
    var steps = [100000000, 10000000, 1000000, 100000];
    var stepA = pick(rng, steps);
    var stepB = pick(rng, steps);
    if (stepB === stepA) stepB = steps[(steps.indexOf(stepA) + 1) % steps.length];
    var kA = randInt(rng, 2, 4);
    var kB = randInt(rng, 2, 5);
    var start = randInt(rng, 30, 900) * Math.max(stepA, stepB);
    var addA = kA * stepA, addB = kB * stepB;
    var ans = start + addA + addB;
    return {
      prompt: "수 " + fmtComma(start) + "에서 " + fmtComma(stepA) + "씩 " + kA + "번 뛰어 세고, 다시 그 수에서 " + fmtComma(stepB) + "씩 " + kB + "번 더 뛰어 세면 얼마가 됩니까?",
      inputType: "text",
      answer: String(ans),
      hint: "두 번 뛰어 세는 만큼을 각각 구한 뒤 처음 수에 차례로 더합니다.",
      steps: [
        fmtComma(stepA) + " × " + kA + " = " + fmtComma(addA) + "만큼 먼저 커집니다.",
        fmtComma(stepB) + " × " + kB + " = " + fmtComma(addB) + "만큼 더 커집니다.",
        "정답 및 검산: " + fmtComma(start) + " + " + fmtComma(addA) + " + " + fmtComma(addB) + " = " + fmtComma(ans) + " → " + ans
      ]
    };
  }

  function bnL3Word(rng) {
    var kind = randInt(rng, 1, 5);
    var x = randInt(rng, 12000000, 980000000);
    var y = randInt(rng, 12000000, 980000000);
    if (x === y) y = x + randInt(rng, 1000000, 9000000);
    var big = Math.max(x, y), small = Math.min(x, y), diff = big - small, tot = x + y;
    var prompt, ans, steps;
    if (kind === 1) {
      prompt = "어느 고을의 인구는 " + fmtComma(x) + "명이고, 이웃 고을의 인구는 " + fmtComma(y) + "명입니다. 두 고을의 인구를 모두 합하면 몇 명입니까?";
      ans = tot;
      steps = [
        "두 고을의 인구를 더하는 식을 세웁니다: " + fmtComma(x) + " + " + fmtComma(y),
        "같은 자리끼리 더하면 " + fmtComma(tot) + "명입니다.",
        "정답 및 검산: " + tot + "명"
      ];
    } else if (kind === 2) {
      prompt = "어느 고을의 인구는 " + fmtComma(x) + "명이고, 이웃 고을의 인구는 " + fmtComma(y) + "명입니다. 인구가 많은 고을은 적은 고을보다 몇 명 더 많습니까?";
      ans = diff;
      steps = [
        "두 인구 중 더 큰 수에서 작은 수를 뺍니다: " + fmtComma(big) + " − " + fmtComma(small),
        "같은 자리끼리 빼면 " + fmtComma(diff) + "명입니다.",
        "정답 및 검산: " + diff + "명"
      ];
    } else if (kind === 3) {
      prompt = "도서관에 새 책이 " + fmtComma(x) + "권 들어왔고, 지난주에는 " + fmtComma(y) + "권 들어왔습니다. 지난주와 이번 주에 들어온 새 책은 모두 몇 권입니까?";
      ans = tot;
      steps = [
        "두 주에 들어온 책의 수를 더합니다: " + fmtComma(x) + " + " + fmtComma(y),
        "자릿값에 맞추어 더하면 " + fmtComma(tot) + "권입니다.",
        "정답 및 검산: " + tot + "권"
      ];
    } else if (kind === 4) {
      prompt = "지난달에 " + fmtComma(x) + "원을 저금하고 이번 달에 " + fmtComma(y) + "원을 더 저금했습니다. 두 달 동안 저금한 돈은 모두 얼마입니까?";
      ans = tot;
      steps = [
        "지난달과 이번 달에 저금한 돈을 더합니다: " + fmtComma(x) + " + " + fmtComma(y),
        "같은 자리끼리 더하면 " + fmtComma(tot) + "원입니다.",
        "정답 및 검산: " + tot + "원"
      ];
    } else {
      prompt = "어느 우주선이 지구에서 " + fmtComma(big) + " km 떨어진 곳까지 갔다가, 지구에서 " + fmtComma(small) + " km 떨어진 곳으로 돌아왔습니다. 처음 간 곳이 돌아온 곳보다 몇 km 더 멉니까?";
      ans = diff;
      steps = [
        "두 거리의 차를 구합니다: " + fmtComma(big) + " − " + fmtComma(small),
        "같은 자리끼리 빼면 " + fmtComma(diff) + " km입니다.",
        "정답 및 검산: " + diff + " km"
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "문제에서 구하는 것이 합인지 차인지 확인한 뒤, 자릿값을 맞추어 계산합니다.",
      steps: steps
    };
  }

  function bnL3SwapDigit(rng) {
    for (var attempt = 0; attempt < 400; attempt++) {
      var n = randInt(rng, 10000000, 999999999);
      var len = numDigits(n);
      var p1 = randInt(rng, 2, len - 1);
      var p2 = randInt(rng, 1, len - 1);
      if (p1 === p2) continue;
      var arr = String(n).split("");
      var i1 = len - 1 - p1, i2 = len - 1 - p2;
      var d1 = Number(arr[i1]), d2 = Number(arr[i2]);
      if (d1 === d2) continue;
      var tmp = arr[i1]; arr[i1] = arr[i2]; arr[i2] = tmp;
      if (arr[0] === "0") continue;
      var newN = Number(arr.join(""));
      if (!(newN > n)) continue;
      var diff = newN - n;
      return {
        prompt: "수 " + fmtComma(n) + "에서 " + PLACE_NAMES[p1] + "의 숫자와 " + PLACE_NAMES[p2] + "의 숫자의 자리를 서로 바꾸었습니다. 바뀐 수는 처음 수보다 얼마나 큽니까?",
        inputType: "text",
        answer: String(diff),
        hint: "두 자리의 숫자가 바뀌면서 각 자리의 값이 얼마나 달라지는지 생각합니다.",
        steps: [
          PLACE_NAMES[p1] + "의 숫자는 " + d1 + "이고 " + PLACE_NAMES[p2] + "의 숫자는 " + d2 + "입니다.",
          "두 자리를 바꾸면 바뀐 수는 " + fmtComma(newN) + "이므로 " + fmtComma(newN) + " − " + fmtComma(n) + " = " + fmtComma(diff) + "입니다.",
          "정답 및 검산: " + diff
        ]
      };
    }
    throw new Error("bnL3SwapDigit generation failed");
  }

  /* ---------------------------- 큰 수 · 4단계 (심화) ---------------------------- */

  function bnCardExtremes(digits) {
    var maxVal = Number(digits.slice().sort(function (a, b) { return b - a; }).join(""));
    var asc = digits.slice().sort(function (a, b) { return a - b; });
    var minDigits = asc.slice();
    if (asc[0] === 0) {
      var k = 0;
      while (asc[k] === 0) k++;
      minDigits = [asc[k]].concat(asc.slice(0, k)).concat(asc.slice(k + 1));
    }
    return { maxVal: maxVal, minVal: Number(minDigits.join("")) };
  }

  function bnL4CardDiff(rng) {
    for (var attempt = 0; attempt < 100; attempt++) {
      var digits = shuffle(rng, range(0, 9)).slice(0, 5);
      var nz = digits.filter(function (d) { return d > 0; }).length;
      if (nz < 2) continue;
      var ext = bnCardExtremes(digits);
      var diff = ext.maxVal - ext.minVal;
      return {
        prompt: "숫자 카드 " + digits.join(", ") + josSuffix(digits[4], "을", "를") + " 한 번씩만 써서 가장 큰 수와 가장 작은 수를 만들었습니다. 두 수의 차는 얼마입니까?",
        inputType: "text",
        answer: String(diff),
        hint: "가장 큰 수는 큰 숫자부터, 가장 작은 수는 0이 아닌 가장 작은 숫자를 맨 앞에 놓아 만듭니다.",
        steps: [
          "가장 큰 수는 숫자를 큰 것부터 차례로 놓아 " + fmtComma(ext.maxVal) + "입니다.",
          "가장 작은 수는 0이 아닌 가장 작은 숫자를 맨 앞에 놓아 " + fmtComma(ext.minVal) + "입니다.",
          "정답 및 검산: " + fmtComma(ext.maxVal) + " − " + fmtComma(ext.minVal) + " = " + fmtComma(diff) + " → " + diff
        ]
      };
    }
    throw new Error("bnL4CardDiff generation failed");
  }

  function bnL4Condition(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var len = randInt(rng, 10, 12);
      var pA = randInt(rng, 5, len - 2);
      var pB = randInt(rng, 2, len - 2);
      if (pA === pB) continue;
      if (pA < pB) { var tp = pA; pA = pB; pB = tp; }
      var dA = randInt(rng, 1, 9), dB = randInt(rng, 1, 9);
      if (dA === dB) continue;
      var baseDigits = [];
      for (var i = 0; i < len; i++) baseDigits.push(randInt(rng, i === 0 ? 1 : 0, 9));
      var iA = len - 1 - pA, iB = len - 1 - pB;
      baseDigits[iA] = dA; baseDigits[iB] = dB;
      var correct = Number(baseDigits.join(""));

      function makeCandidate(changePos, newDigit) {
        var a = baseDigits.slice();
        a[len - 1 - changePos] = newDigit;
        return Number(a.join(""));
      }
      var wrong1 = makeCandidate(pA, (dA % 9) + 1 === dA ? dA + 1 : (dA % 9) + 1);
      var wrong2 = makeCandidate(pB, (dB % 9) + 1 === dB ? dB + 1 : (dB % 9) + 1);
      var both = baseDigits.slice();
      both[iA] = (dA % 9) + 1 === dA ? dA + 1 : (dA % 9) + 1;
      both[iB] = (dB % 9) + 1 === dB ? dB + 1 : (dB % 9) + 1;
      var wrong3 = Number(both.join(""));
      var nums = [correct, wrong1, wrong2, wrong3];
      var seen = {}, uniq = [];
      for (var j = 0; j < nums.length; j++) if (!seen[String(nums[j])]) { seen[String(nums[j])] = true; uniq.push(nums[j]); }
      var guard = 0;
      while (uniq.length < 4 && guard < 50) {
        guard++;
        var rp = pick(rng, [pA, pB]);
        var rv = randInt(rng, 0, 9);
        if (rp === pA && rv === dA) continue;
        if (rp === pB && rv === dB) continue;
        var w = makeCandidate(rp, rv);
        if (!seen[String(w)]) { seen[String(w)] = true; uniq.push(w); }
      }
      if (uniq.length < 4) continue;
      var list = uniq.map(fmtComma);
      var ch = buildChoice(rng, fmtComma(correct), list.filter(function (s) { return s !== fmtComma(correct); }));
      return {
        prompt: "다음 중 " + PLACE_NAMES[pA] + " 숫자가 " + dA + "이고 " + PLACE_NAMES[pB] + " 숫자가 " + dB + "인 수는 어느 것입니까?\n" + list.join(", "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "주어진 수에서 각 자리의 위치를 찾아 두 조건을 모두 만족하는지 확인합니다.",
        steps: [
          "조건에 맞는 수를 찾으려면 " + PLACE_NAMES[pA] + " 숫자가 " + dA + "인지 먼저 확인합니다.",
          "그다음 " + PLACE_NAMES[pB] + " 숫자가 " + dB + "인지 확인합니다. 두 조건을 모두 만족하는 수는 " + fmtComma(correct) + "입니다.",
          "정답 및 검산: " + fmtComma(correct)
        ]
      };
    }
    throw new Error("bnL4Condition generation failed");
  }

  function bnL4WordTwoStep(rng) {
    var kind = randInt(rng, 1, 3);
    var x = randInt(rng, 15000000, 950000000);
    var y = randInt(rng, 1200000, Math.min(90000000, Math.floor(x / 3)));
    if (y < 100000) y = 100000;
    var prompt, ans, steps;
    if (kind === 1) {
      ans = 2 * x + y;
      prompt = "A 회사의 매출은 " + fmtComma(x) + "원이고, B 회사의 매출은 A 회사보다 " + fmtComma(y) + "원 많습니다. 두 회사의 매출을 모두 합하면 얼마입니까?";
      steps = [
        "B 회사의 매출은 " + fmtComma(x) + " + " + fmtComma(y) + " = " + fmtComma(x + y) + "원입니다.",
        "두 회사의 매출을 더하면 " + fmtComma(x) + " + " + fmtComma(x + y) + " = " + fmtComma(ans) + "원입니다.",
        "정답 및 검산: " + ans + "원"
      ];
    } else if (kind === 2) {
      ans = 2 * x - y;
      prompt = "박물관에 토요일에는 " + fmtComma(x) + "명이 왔고, 일요일에는 토요일보다 " + fmtComma(y) + "명 적게 왔습니다. 이틀 동안 박물관에 온 사람은 모두 몇 명입니까?";
      steps = [
        "일요일에 온 사람은 " + fmtComma(x) + " − " + fmtComma(y) + " = " + fmtComma(x - y) + "명입니다.",
        "이틀 동안 온 사람은 " + fmtComma(x) + " + " + fmtComma(x - y) + " = " + fmtComma(ans) + "명입니다.",
        "정답 및 검산: " + ans + "명"
      ];
    } else {
      var z = randInt(rng, 100000, Math.floor(x / 4));
      ans = x + y - z;
      prompt = "도서관에 책이 " + fmtComma(x) + "권 있었습니다. 새 책 " + fmtComma(y) + "권을 더 들여오고, 그중 " + fmtComma(z) + "권을 대출했습니다. 지금 도서관에 있는 책은 모두 몇 권입니까?";
      steps = [
        "새 책을 들여온 뒤의 책은 " + fmtComma(x) + " + " + fmtComma(y) + " = " + fmtComma(x + y) + "권입니다.",
        "대출한 책을 빼면 " + fmtComma(x + y) + " − " + fmtComma(z) + " = " + fmtComma(ans) + "권입니다.",
        "정답 및 검산: " + ans + "권"
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "문제를 두 단계로 나누어 무엇을 먼저 구해야 하는지 생각하고, 차례대로 계산합니다.",
      steps: steps
    };
  }

  function bnL4Between(rng) {
    for (var attempt = 0; attempt < 100; attempt++) {
      var len = randInt(rng, 8, 11);
      var lo = Math.pow(10, len - 1);
      var L = randInt(rng, Math.floor(lo * 1.3), Math.floor(lo * 5.5));
      var gap = randInt(rng, Math.floor(lo * 0.05), Math.floor(lo * 0.6));
      var U = L + gap;
      if (numDigits(U) !== len) continue;
      var correct = L + randInt(rng, 1, gap - 1);
      var cand = [correct];
      var c1 = L - randInt(rng, 1, Math.max(2, Math.floor(gap / 2)));
      var c2 = U + randInt(rng, 1, Math.max(2, Math.floor(gap / 2)));
      var c3 = U + gap + randInt(rng, 1, 1000);
      if (c1 > 0) cand.push(c1);
      cand.push(c2, c3);
      var seen = {}, list = [];
      for (var i = 0; i < cand.length; i++) {
        var s = fmtComma(cand[i]);
        if (!seen[s]) { seen[s] = true; list.push(s); }
      }
      if (list.length < 4) continue;
      list = shuffle(rng, list);
      var ch = buildChoice(rng, fmtComma(correct), list);
      return {
        prompt: "다음 수 중에서 " + fmtComma(L) + "보다 크고 " + fmtComma(U) + "보다 작은 수는 어느 것입니까?\n" + list.join(", "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "두 기준 수보다 큰지 작은지를 자릿수와 높은 자리 숫자부터 비교하여 확인합니다.",
        steps: [
          "찾는 수는 " + fmtComma(L) + "보다 크고 " + fmtComma(U) + "보다 작아야 합니다.",
          "보기 중에서 이 두 조건을 모두 만족하는 수는 " + fmtComma(correct) + "입니다.",
          "정답 및 검산: " + fmtComma(correct)
        ]
      };
    }
    throw new Error("bnL4Between generation failed");
  }

  function bnL4JumpReverse(rng) {
    var stepA = pick(rng, [100000000, 10000000, 1000000]);
    var stepB = pick(rng, [10000000, 1000000, 100000]);
    if (stepA === stepB) stepB = stepA / 10;
    var kA = randInt(rng, 2, 4);
    var kB = randInt(rng, 2, 5);
    var start = randInt(rng, 40, 900) * Math.max(stepA, stepB);
    var subA = kA * stepA, subB = kB * stepB;
    var ans = start - subA - subB;
    if (ans <= 0) return bnL4JumpReverse(rng);
    return {
      prompt: "수 " + fmtComma(start) + "에서 " + fmtComma(stepA) + "씩 " + kA + "번 뛰어 내려가고, 그 수에서 다시 " + fmtComma(stepB) + "씩 " + kB + "번 더 뛰어 내려가면 얼마가 됩니까?",
      inputType: "text",
      answer: String(ans),
      hint: "뛰어 내려가는 만큼을 각각 구하여 처음 수에서 차례로 뺍니다.",
      steps: [
        fmtComma(stepA) + " × " + kA + " = " + fmtComma(subA) + "만큼 먼저 내려갑니다.",
        fmtComma(stepB) + " × " + kB + " = " + fmtComma(subB) + "만큼 더 내려갑니다.",
        "정답 및 검산: " + fmtComma(start) + " − " + fmtComma(subA) + " − " + fmtComma(subB) + " = " + fmtComma(ans) + " → " + ans
      ]
    };
  }

  reg("big_numbers", 1, [
    { fn: bnL1Read, n: 6 },
    { fn: bnL1Write, n: 5 },
    { fn: bnL1PlaceValue, n: 5 },
    { fn: bnL1PlaceName, n: 4 },
    { fn: bnL1Jump, n: 5 }
  ]);
  reg("big_numbers", 2, [
    { fn: bnL2Read, n: 5 },
    { fn: bnL2Write, n: 4 },
    { fn: bnL2CompareMax, n: 5 },
    { fn: bnL2Jump, n: 4 },
    { fn: bnL2DigitPos, n: 4 },
    { fn: bnL2CompareMin, n: 3 }
  ]);
  reg("big_numbers", 3, [
    { fn: bnL3Order, n: 5 },
    { fn: bnL3MakeNumber, n: 5 },
    { fn: bnL3JumpMixed, n: 4 },
    { fn: bnL3Word, n: 6 },
    { fn: bnL3SwapDigit, n: 5 }
  ]);
  reg("big_numbers", 4, [
    { fn: bnL4CardDiff, n: 5 },
    { fn: bnL4Condition, n: 5 },
    { fn: bnL4WordTwoStep, n: 6 },
    { fn: bnL4Between, n: 5 },
    { fn: bnL4JumpReverse, n: 4 }
  ]);

  /* ======================================================================
     단원 2. 곱셈 (multiplication) — 4단계 × 25문제 = 100문제
     ====================================================================== */

  function mulL1ThreeByTens(rng) {
    var a = randInt(rng, 112, 989);
    var t = randInt(rng, 2, 9);
    var b = t * 10;
    var ans = a * b;
    return {
      prompt: "계산해 보시오.\n" + a + " × " + b,
      inputType: "text",
      answer: String(ans),
      hint: "몇십을 몇 × 10으로 보고, 먼저 몇을 곱한 뒤 10을 곱합니다.",
      steps: [
        a + " × " + t + " = " + (a * t) + "입니다.",
        (a * t) + " × 10 = " + ans + "입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + ans
      ]
    };
  }

  function mulL1TwoByTens(rng) {
    var a = randInt(rng, 12, 99);
    var t = randInt(rng, 2, 9);
    var b = t * 10;
    var ans = a * b;
    return {
      prompt: "계산해 보시오.\n" + a + " × " + b,
      inputType: "text",
      answer: String(ans),
      hint: "몇십은 몇 × 10이므로 먼저 몇을 곱하고 10을 곱합니다.",
      steps: [
        a + " × " + t + " = " + (a * t) + "입니다.",
        (a * t) + " × 10 = " + ans + "입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + ans
      ]
    };
  }

  function mulL1HundredsByTens(rng) {
    var h = randInt(rng, 2, 9);
    var t = randInt(rng, 2, 9);
    var a = h * 100, b = t * 10;
    var ans = a * b;
    return {
      prompt: "계산해 보시오.\n" + a + " × " + b,
      inputType: "text",
      answer: String(ans),
      hint: "0이 아닌 부분끼리 곱한 뒤, 두 수에 붙은 0의 개수만큼 0을 붙입니다.",
      steps: [
        josaNum(a, "은", "는") + " " + h + "×100, " + josaNum(b, "은", "는") + " " + t + "×10입니다.",
        h + " × " + t + " = " + (h * t) + "이므로 0을 모두 합쳐 " + ((String(a).length - String(h).length) + (String(b).length - String(t).length)) + "개 붙입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + ans
      ]
    };
  }

  function mulL1Missing(rng) {
    var a = randInt(rng, 102, 489);
    var t = randInt(rng, 2, 9);
    var b = t * 10;
    var prod = a * b;
    return {
      prompt: "□ 안에 알맞은 수는 얼마입니까?\n" + a + " × □ = " + prod,
      inputType: "text",
      answer: String(b),
      hint: "곱한 결과를 한 자리 수와 곱한 값으로 나누어 몇십인지 알아봅니다.",
      steps: [
        "□를 " + t + "×10이라고 생각하면 " + a + " × " + t + " = " + (a * t) + "입니다.",
        prod + " ÷ " + a + " = " + b + "이므로 □는 " + b + "입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + prod
      ]
    };
  }

  function mulL1Word(rng) {
    var items = [
      ["사과", "개"], ["연필", "자루"], ["초콜릿", "개"], ["공책", "권"], ["귤", "개"], ["딱지", "장"]
    ];
    var it = pick(rng, items);
    var noun = it[0], unit = it[1];
    var a = randInt(rng, 102, 480);
    var t = randInt(rng, 2, 9);
    var b = t * 10;
    var ans = a * b;
    return {
      prompt: "한 상자에 " + noun + " " + a + unit + "씩 들어 있는 상자가 " + b + "상자 있습니다. " + josaWord(noun, "은", "는") + " 모두 몇 " + unit + "입니까?",
      inputType: "text",
      answer: String(ans),
      hint: "한 상자에 든 수와 상자의 수를 곱하면 전체 수를 구할 수 있습니다.",
      steps: [
        "한 상자에 " + a + unit + "씩 " + b + "상자이므로 " + a + " × " + josaNum(b, "을", "를") + " 계산합니다.",
        a + " × " + t + " = " + (a * t) + "이고, 10을 곱하면 " + ans + "입니다.",
        "정답 및 검산: " + ans + unit
      ]
    };
  }

  function mulL2ThreeByTwo(rng) {
    var a = randInt(rng, 112, 989);
    var b = randInt(rng, 12, 98);
    if (b % 10 === 0) b += 1;
    var ans = a * b;
    var tens = Math.floor(b / 10), ones = b % 10;
    return {
      prompt: "계산해 보시오.\n" + a + " × " + b,
      inputType: "text",
      answer: String(ans),
      hint: "곱하는 수의 십의 자리와 일의 자리를 나누어 각각 곱한 뒤 더합니다.",
      steps: [
        a + " × " + (tens * 10) + " = " + (a * tens * 10) + ", " + a + " × " + ones + " = " + (a * ones) + "입니다.",
        (a * tens * 10) + " + " + (a * ones) + " = " + ans + "입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + ans
      ]
    };
  }

  function mulL2TwoByTwo(rng) {
    var a = randInt(rng, 12, 98);
    var b = randInt(rng, 12, 98);
    var ans = a * b;
    var tens = Math.floor(b / 10), ones = b % 10;
    return {
      prompt: "계산해 보시오.\n" + a + " × " + b,
      inputType: "text",
      answer: String(ans),
      hint: "두 자리 수 × 두 자리 수도 십의 자리와 일의 자리를 나누어 곱해 더합니다.",
      steps: [
        a + " × " + (tens * 10) + " = " + (a * tens * 10) + "이고, " + a + " × " + ones + " = " + (a * ones) + "입니다.",
        (a * tens * 10) + " + " + (a * ones) + " = " + ans + "입니다.",
        "정답 및 검산: " + a + " × " + b + " = " + ans
      ]
    };
  }

  function mulL2Word(rng) {
    var kind = randInt(rng, 1, 4);
    var a, b, ans, prompt, unit;
    if (kind === 1) {
      a = randInt(rng, 105, 240); b = randInt(rng, 12, 36); ans = a * b; unit = "km";
      prompt = "시속 " + a + " km로 달리는 기차가 " + b + "시간 동안 달렸습니다. 달린 거리는 몇 km입니까?";
    } else if (kind === 2) {
      a = randInt(rng, 105, 895); b = randInt(rng, 12, 45); ans = a * b; unit = "원";
      prompt = "1개에 " + a + "원인 물건을 " + b + "개 샀습니다. 모두 얼마입니까?";
    } else if (kind === 3) {
      a = randInt(rng, 105, 340); b = randInt(rng, 12, 48); ans = a * b; unit = "개";
      prompt = "강당에 의자가 한 줄에 " + a + "개씩 " + b + "줄 놓여 있습니다. 의자는 모두 몇 개입니까?";
    } else {
      a = randInt(rng, 105, 380); b = randInt(rng, 12, 48); ans = a * b; unit = "쪽";
      prompt = "하루에 " + a + "쪽씩 책을 읽어 " + b + "일 동안 다 읽었습니다. 읽은 책은 모두 몇 쪽입니까?";
    }
    var tens = Math.floor(b / 10), ones = b % 10;
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "한 단위에 해당하는 수와 단위의 수를 곱하면 전체 양을 구할 수 있습니다.",
      steps: [
        a + " × " + josaNum(b, "을", "를") + " 계산합니다: " + a + " × " + (tens * 10) + " = " + (a * tens * 10) + ", " + a + " × " + ones + " = " + (a * ones) + ".",
        (a * tens * 10) + " + " + (a * ones) + " = " + ans + "입니다.",
        "정답 및 검산: " + ans + unit
      ]
    };
  }

  function mulL2ErrorFind(rng) {
    var eqs = [];
    var seenEq = {};
    var wrongIndex = randInt(rng, 0, 3);
    var wrongEq = "", correctOfWrong = 0, wrongValShown = 0;
    for (var i = 0; i < 4; i++) {
      var eq = "", a, b, trueVal, shown;
      var guard = 0;
      do {
        guard++;
        a = randInt(rng, 112, 489);
        b = randInt(rng, 12, 48);
        if (b % 10 === 0) b += 1;
        trueVal = a * b;
        shown = trueVal;
        if (i === wrongIndex) {
          var deltas = [a, -a, 10 * a, -10 * a, a + 10, -(a + 10), 100, -100];
          var delta = pick(rng, deltas);
          shown = trueVal + delta;
          if (shown <= 0 || shown === trueVal) shown = trueVal + a;
        }
        eq = a + " × " + b + " = " + shown;
      } while (seenEq[eq] && guard < 50);
      seenEq[eq] = true;
      eqs.push(eq);
      if (i === wrongIndex) { wrongEq = eq; correctOfWrong = trueVal; wrongValShown = shown; }
    }
    var ch = buildChoice(rng, wrongEq, eqs);
    return {
      prompt: "다음 계산 중 결과가 바르지 않은 것은?\n" + eqs.join(" / "),
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "네 식을 각각 바르게 계산하여 제시된 결과와 비교해 봅니다.",
      steps: [
        "네 곱셈을 각각 바르게 계산하여 식에 적힌 값과 비교합니다.",
        wrongEq + "은 바르게 계산하면 " + correctOfWrong + "이므로 " + wrongValShown + "은 잘못된 결과입니다.",
        "정답 및 검산: " + wrongEq
      ]
    };
  }

  function mulL2Missing(rng) {
    var a = randInt(rng, 112, 489);
    var b = randInt(rng, 12, 48);
    if (b % 10 === 0) b += 1;
    var prod = a * b;
    var tens = Math.floor(b / 10), ones = b % 10;
    return {
      prompt: "□ 안에 알맞은 수는 얼마입니까?\n" + a + " × □ = " + prod,
      inputType: "text",
      answer: String(b),
      hint: "곱한 결과를 주어진 수로 나누면 □를 구할 수 있습니다.",
      steps: [
        prod + " ÷ " + a + " = " + b + "입니다.",
        "검산하면 " + a + " × " + (tens * 10) + " = " + (a * tens * 10) + ", " + a + " × " + ones + " = " + (a * ones) + "이고 두 값의 합은 " + prod + "입니다.",
        "정답 및 검산: □ = " + b
      ]
    };
  }

  function mulL3Real(rng) {
    var kind = randInt(rng, 1, 5);
    var a, b, ans, prompt, unit;
    if (kind === 1) {
      a = randInt(rng, 108, 460); b = randInt(rng, 12, 38); ans = a * b; unit = "개";
      prompt = "한 대에 " + a + "개씩 실을 수 있는 트럭 " + b + "대에 짐을 실었습니다. 실은 짐은 모두 몇 개입니까?";
    } else if (kind === 2) {
      a = randInt(rng, 108, 395); b = randInt(rng, 12, 32); ans = a * b; unit = "개";
      prompt = "가게에서 하루에 " + a + "개씩 팔리는 빵이 " + b + "일 동안 팔렸습니다. 팔린 빵은 모두 몇 개입니까?";
    } else if (kind === 3) {
      a = randInt(rng, 105, 280); b = randInt(rng, 15, 55); ans = a * b; unit = "m";
      prompt = "1초에 " + a + " m씩 달리는 자동차가 " + b + "초 동안 달렸습니다. 달린 거리는 몇 m입니까?";
    } else if (kind === 4) {
      a = randInt(rng, 105, 280); b = randInt(rng, 12, 45); ans = a * b; unit = "송이";
      prompt = "정원에 꽃을 한 줄에 " + a + "송이씩 " + b + "줄 심었습니다. 심은 꽃은 모두 몇 송이입니까?";
    } else {
      a = randInt(rng, 108, 360); b = randInt(rng, 14, 42); ans = a * b; unit = "개";
      prompt = "기계가 1분에 " + a + "개씩 " + b + "분 동안 물건을 만들었습니다. 만든 물건은 모두 몇 개입니까?";
    }
    var tens = Math.floor(b / 10), ones = b % 10;
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "단위 시간·단위 수량에 해당하는 수와 전체 수를 곱하여 구합니다.",
      steps: [
        a + " × " + (tens * 10) + " = " + (a * tens * 10) + "이고, " + a + " × " + ones + " = " + (a * ones) + "입니다.",
        "두 값을 더하면 " + (a * tens * 10) + " + " + (a * ones) + " = " + ans + "입니다.",
        "정답 및 검산: " + ans + unit
      ]
    };
  }

  function mulL3Reverse(rng) {
    var kind = randInt(rng, 1, 3);
    var a, b, wrongMul, y, ans, prompt, steps;
    if (kind === 1) {
      var t = randInt(rng, 2, 9), u = randInt(rng, 2, 9);
      b = t * 10 + u;
      wrongMul = u;
      a = randInt(rng, 112, 489);
      y = a * wrongMul;
      ans = a * b;
      prompt = "어떤 수에 " + josaNum(b, "을", "를") + " 곱해야 할 것을 잘못하여 " + u + "만 곱했더니 " + josaNum(y, "이", "가") + " 되었습니다. 바르게 계산한 값은 얼마입니까?";
      steps = [
        "잘못 계산한 값 " + josaNum(y, "을", "를") + " " + josaNum(u, "으로", "로") + " 나누면 어떤 수는 " + a + "입니다.",
        "바르게 계산하면 " + a + " × " + b + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      var t2 = randInt(rng, 2, 9), u2 = randInt(rng, 1, 9);
      b = t2 * 10 + u2;
      wrongMul = b - 10;
      a = randInt(rng, 112, 489);
      y = a * wrongMul;
      ans = a * b;
      prompt = "어떤 수에 " + josaNum(b, "을", "를") + " 곱해야 할 것을 잘못하여 " + josaNum(wrongMul, "을", "를") + " 곱했더니 " + josaNum(y, "이", "가") + " 되었습니다. 바르게 계산한 값은 얼마입니까?";
      steps = [
        "잘못 계산한 값 " + josaNum(y, "을", "를") + " " + josaNum(wrongMul, "으로", "로") + " 나누면 어떤 수는 " + a + "입니다.",
        "바르게 계산하면 " + a + " × " + b + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      var t3 = randInt(rng, 2, 9), u3 = randInt(rng, 1, 9);
      while (u3 === t3) u3 = randInt(rng, 1, 9);
      b = t3 * 10 + u3;
      wrongMul = u3 * 10 + t3;
      a = randInt(rng, 112, 389);
      y = a * wrongMul;
      ans = a * b;
      prompt = "어떤 수에 " + josaNum(b, "을", "를") + " 곱해야 할 것을 잘못하여 " + josaNum(wrongMul, "을", "를") + " 곱했더니 " + josaNum(y, "이", "가") + " 되었습니다. 바르게 계산한 값은 얼마입니까?";
      steps = [
        "잘못 계산한 값 " + josaNum(y, "을", "를") + " " + josaNum(wrongMul, "으로", "로") + " 나누면 어떤 수는 " + a + "입니다.",
        "바르게 계산하면 " + a + " × " + b + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "잘못 계산한 결과에서 거꾸로 나누어 처음 수를 먼저 구합니다.",
      steps: steps
    };
  }

  function mulL3TwoStep(rng) {
    var kind = randInt(rng, 1, 4);
    var a, b, c, ans, prompt, steps, unit;
    if (kind === 1) {
      a = randInt(rng, 105, 280); b = randInt(rng, 12, 34); c = randInt(rng, 15, 90);
      ans = a * b + c; unit = "개";
      prompt = "한 상자에 " + a + "개씩 든 공이 " + b + "상자 있고, 상자 밖에 낱개로 " + c + "개 더 있습니다. 공은 모두 몇 개입니까?";
      steps = [
        "상자에 든 공은 " + a + " × " + b + " = " + (a * b) + "개입니다.",
        "낱개로 있는 공을 더하면 " + (a * b) + " + " + c + " = " + ans + "개입니다.",
        "정답 및 검산: " + ans + "개"
      ];
    } else if (kind === 2) {
      a = randInt(rng, 105, 260); b = randInt(rng, 12, 30); c = randInt(rng, 20, 120);
      ans = a * b - c; unit = "개";
      prompt = "한 상자에 " + a + "개씩 든 공책 " + b + "상자를 사고, 그중 " + c + "개를 사용했습니다. 남은 공책은 모두 몇 개입니까?";
      steps = [
        "산 공책은 모두 " + a + " × " + b + " = " + (a * b) + "개입니다.",
        "사용한 만큼 빼면 " + (a * b) + " − " + c + " = " + ans + "개입니다.",
        "정답 및 검산: " + ans + "개"
      ];
    } else if (kind === 3) {
      a = randInt(rng, 105, 260); b = randInt(rng, 12, 30); c = randInt(rng, 25, 140);
      ans = a * b + c; unit = "쪽";
      prompt = "하루에 " + a + "쪽씩 " + b + "일 동안 책을 읽었습니다. 아직 읽지 않은 쪽이 " + c + "쪽 남았다면 이 책은 모두 몇 쪽입니까?";
      steps = [
        "읽은 쪽은 " + a + " × " + b + " = " + (a * b) + "쪽입니다.",
        "남은 쪽을 더하면 " + (a * b) + " + " + c + " = " + ans + "쪽입니다.",
        "정답 및 검산: " + ans + "쪽"
      ];
    } else {
      a = randInt(rng, 105, 480); b = randInt(rng, 12, 36); c = randInt(rng, 500, 2500);
      ans = a * b + c; unit = "원";
      prompt = "1개에 " + a + "원인 물건을 " + b + "개 사고, " + c + "원짜리 봉투도 하나 샀습니다. 모두 얼마를 냈습니까?";
      steps = [
        "물건의 값은 " + a + " × " + b + " = " + (a * b) + "원입니다.",
        "봉투 값을 더하면 " + (a * b) + " + " + c + " = " + ans + "원입니다.",
        "정답 및 검산: " + ans + "원"
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "먼저 곱셈으로 구해야 하는 부분을 구한 뒤, 더하거나 빼야 하는 수를 처리합니다.",
      steps: steps
    };
  }

  function mulL3Threshold(rng) {
    var a = randInt(rng, 12, 48);
    var q = randInt(rng, 12, 60);
    var r = randInt(rng, 1, a - 1);
    var T = a * q + r;
    var greater = rng() < 0.5;
    var ans, prompt;
    if (greater) {
      ans = q + 1;
      prompt = "□에 들어갈 수 있는 가장 작은 자연수는 얼마입니까?\n" + a + " × □ > " + fmtComma(T);
    } else {
      ans = q;
      prompt = "□에 들어갈 수 있는 가장 큰 자연수는 얼마입니까?\n" + a + " × □ < " + fmtComma(T);
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "곱한 결과가 기준 수보다 커지거나 작아지는 경계가 되는 자연수를 찾아봅니다.",
      steps: [
        fmtComma(T) + " ÷ " + a + " = " + q + " … " + r + "입니다.",
        "따라서 " + a + " × " + q + " = " + fmtComma(a * q) + ", " + a + " × " + (q + 1) + " = " + fmtComma(a * (q + 1)) + "입니다.",
        "정답 및 검산: □ = " + ans
      ]
    };
  }

  function mulL4Complex(rng) {
    var kind = randInt(rng, 1, 4);
    var a, b, c, d, e, ans, prompt, steps, unit;
    if (kind === 1) {
      a = randInt(rng, 105, 320); b = randInt(rng, 12, 28);
      c = randInt(rng, 105, 320); d = randInt(rng, 12, 28);
      ans = a * b + c * d; unit = "개";
      prompt = "빨간 상자에는 공이 " + a + "개씩 " + b + "상자, 파란 상자에는 공이 " + c + "개씩 " + d + "상자 들어 있습니다. 공은 모두 몇 개입니까?";
      steps = [
        "빨간 상자의 공은 " + a + " × " + b + " = " + (a * b) + "개입니다.",
        "파란 상자의 공은 " + c + " × " + d + " = " + (c * d) + "개입니다.",
        "정답 및 검산: " + (a * b) + " + " + (c * d) + " = " + ans + "개"
      ];
    } else if (kind === 2) {
      a = randInt(rng, 105, 300); b = randInt(rng, 14, 30);
      c = randInt(rng, 105, 260); d = randInt(rng, 8, 20);
      ans = a * b - c * d;
      if (ans <= 0) { c = 105; d = 8; ans = a * b - c * d; }
      unit = "개";
      prompt = "물건이 " + a + "개씩 든 상자 " + b + "개 중에서 " + c + "개씩 든 상자 " + d + "개분을 꺼내 사용했습니다. 남은 물건은 모두 몇 개입니까?";
      steps = [
        "처음 물건은 " + a + " × " + b + " = " + (a * b) + "개입니다.",
        "사용한 물건은 " + c + " × " + d + " = " + (c * d) + "개입니다.",
        "정답 및 검산: " + (a * b) + " − " + (c * d) + " = " + ans + "개"
      ];
    } else if (kind === 3) {
      a = randInt(rng, 105, 280); b = randInt(rng, 12, 26);
      c = randInt(rng, 105, 280); d = randInt(rng, 12, 26);
      e = randInt(rng, 30, 200);
      ans = a * b + c * d - e; unit = "개";
      prompt = "1번 창고에 " + a + "개씩 " + b + "상자, 2번 창고에 " + c + "개씩 " + d + "상자에 든 물건이 있습니다. 그중 " + e + "개를 보냈다면 남은 물건은 모두 몇 개입니까?";
      steps = [
        "두 창고의 물건은 " + a + " × " + b + " = " + (a * b) + "개, " + c + " × " + d + " = " + (c * d) + "개로 모두 " + (a * b + c * d) + "개입니다.",
        "보낸 물건을 빼면 " + (a * b + c * d) + " − " + e + " = " + ans + "개입니다.",
        "정답 및 검산: " + ans + "개"
      ];
    } else {
      a = randInt(rng, 105, 480); b = randInt(rng, 12, 30);
      c = randInt(rng, 105, 480); d = randInt(rng, 12, 30);
      ans = a * b + c * d; unit = "원";
      prompt = "A 물건은 1개에 " + a + "원인 것을 " + b + "개, B 물건은 1개에 " + c + "원인 것을 " + d + "개 샀습니다. 모두 얼마를 냈습니까?";
      steps = [
        "A 물건의 값은 " + a + " × " + b + " = " + (a * b) + "원입니다.",
        "B 물건의 값은 " + c + " × " + d + " = " + (c * d) + "원입니다.",
        "정답 및 검산: " + (a * b) + " + " + (c * d) + " = " + ans + "원"
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "두 부분의 곱을 각각 구한 뒤, 문제에서 하라는 대로 더하거나 뺍니다.",
      steps: steps
    };
  }

  function mulL4ErrorDeep(rng) {
    var kind = randInt(rng, 1, 2);
    var a, b, ans, prompt, steps;
    if (kind === 1) {
      a = randInt(rng, 112, 489);
      var t = randInt(rng, 2, 9), u = randInt(rng, 1, 9);
      b = t * 10 + u;
      ans = a * 10;
      prompt = a + " × " + josaNum(b, "을", "를") + " 계산할 때, " + b + "의 십의 자리 숫자를 1 작게 잘못 보아 계산했습니다. 바르게 계산한 값은 잘못 계산한 값보다 얼마나 큽니까?";
      steps = [
        "잘못 본 수는 " + (b - 10) + "이므로 잘못 계산한 값은 " + a + " × " + (b - 10) + "입니다.",
        "바른 값과의 차는 " + a + " × 10 = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      a = randInt(rng, 112, 389);
      var t2 = randInt(rng, 2, 9), u2 = randInt(rng, 1, 9);
      b = t2 * 10 + u2;
      var v = randInt(rng, 1, 9);
      while (v === u2) v = randInt(rng, 1, 9);
      var wrongB = t2 * 10 + v;
      var y = a * wrongB;
      ans = a * b;
      prompt = a + " × " + josaNum(b, "을", "를") + " 계산할 때, " + b + "의 일의 자리 숫자 " + josaNum(u2, "을", "를") + " " + josaNum(v, "으로", "로") + " 잘못 보아 계산했더니 " + josaNum(y, "이", "가") + " 되었습니다. 바른 계산 결과는 얼마입니까?";
      steps = [
        "잘못 본 수는 " + wrongB + "이므로 " + y + " ÷ " + wrongB + " = " + a + "에서 처음 수는 " + a + "입니다.",
        "바르게 계산하면 " + a + " × " + b + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "잘못 본 수와 바른 수가 얼마나 다른지 생각하거나, 잘못 계산한 결과에서 거꾸로 처음 수를 구합니다.",
      steps: steps
    };
  }

  function mulL4MaxProduct(rng) {
    var cards = shuffle(rng, range(1, 9)).slice(0, 4);
    var perms = [];
    (function permute(cur, rest) {
      if (rest.length === 0) { perms.push(cur.slice()); return; }
      for (var i = 0; i < rest.length; i++) {
        var nxt = rest.slice();
        var v = nxt.splice(i, 1)[0];
        permute(cur.concat([v]), nxt);
      }
    })([], cards);
    var best = -1, bestX = 0, bestY = 0;
    for (var i = 0; i < perms.length; i++) {
      var p = perms[i];
      var x = p[0] * 10 + p[1];
      var y = p[2] * 10 + p[3];
      var prod = x * y;
      if (prod > best || (prod === best && x < bestX)) {
        best = prod; bestX = x; bestY = y;
      }
    }
    return {
      prompt: "숫자 카드 " + cards.join(", ") + josSuffix(cards[3], "을", "를") + " 한 장씩만 써서 두 자리 수 두 개를 만들고 곱하려고 합니다. 곱이 가장 클 때의 곱은 얼마입니까?",
      inputType: "text",
      answer: String(best),
      hint: "큰 숫자를 십의 자리에 놓고, 두 수의 차이가 작아지도록 짝지어 봅니다.",
      steps: [
        "십의 자리에는 큰 숫자 두 개를 놓는 것이 유리하고, 두 수의 차이가 작을수록 곱이 커집니다.",
        "가장 큰 곱이 나오는 두 수는 " + josaNum(bestX, "과", "와") + " " + bestY + "입니다.",
        "정답 및 검산: " + bestX + " × " + bestY + " = " + best
      ]
    };
  }

  function mulL4Count(rng) {
    var a = randInt(rng, 12, 48);
    var L = randInt(rng, 5, 20);
    var cnt = randInt(rng, 2, 6);
    var U = L + cnt;
    var r1 = randInt(rng, 1, a - 1), r2 = randInt(rng, 1, a - 1);
    var T1 = a * L + r1;
    var T2 = a * (U + 1) - r2;
    var q2 = Math.floor(T2 / a);
    var ans = q2 - L;
    return {
      prompt: fmtComma(T1) + " < " + a + " × □ < " + fmtComma(T2) + josSuffix(T2, "을", "를") + " 만족하는 자연수 □는 모두 몇 개입니까?",
      inputType: "text",
      answer: String(ans),
      hint: "양쪽 기준 수를 각각 곱하는 수로 나누어 □가 될 수 있는 범위를 구합니다.",
      steps: [
        fmtComma(T1) + " ÷ " + a + " = " + L + " … " + r1 + "이므로 " + a + " × □ > " + fmtComma(T1) + "에서 □는 " + (L + 1) + " 이상입니다.",
        fmtComma(T2) + " ÷ " + a + " = " + q2 + " … " + (T2 - a * q2) + "이므로 " + a + " × □ < " + fmtComma(T2) + "에서 □는 " + q2 + " 이하입니다.",
        "정답 및 검산: " + (L + 1) + "부터 " + q2 + "까지 모두 " + ans + "개"
      ]
    };
  }

  reg("multiplication", 1, [
    { fn: mulL1ThreeByTens, n: 10 },
    { fn: mulL1TwoByTens, n: 5 },
    { fn: mulL1HundredsByTens, n: 4 },
    { fn: mulL1Missing, n: 2 },
    { fn: mulL1Word, n: 4 }
  ]);
  reg("multiplication", 2, [
    { fn: mulL2ThreeByTwo, n: 12 },
    { fn: mulL2TwoByTwo, n: 5 },
    { fn: mulL2Word, n: 4 },
    { fn: mulL2ErrorFind, n: 2 },
    { fn: mulL2Missing, n: 2 }
  ]);
  reg("multiplication", 3, [
    { fn: mulL3Real, n: 8 },
    { fn: mulL3Reverse, n: 6 },
    { fn: mulL3TwoStep, n: 6 },
    { fn: mulL3Threshold, n: 5 }
  ]);
  reg("multiplication", 4, [
    { fn: mulL4Complex, n: 8 },
    { fn: mulL4ErrorDeep, n: 6 },
    { fn: mulL4MaxProduct, n: 6 },
    { fn: mulL4Count, n: 5 }
  ]);

  /* ======================================================================
     단원 3. 분수의 덧셈과 뺄셈 (fractions) — 4단계 × 25문제 = 100문제
     모든 문제는 동분모 분수이며, 정답은 기약분수/대분수 표기로 자동 계산한다.
     ====================================================================== */

  function F(n, d) {
    if (n === undefined || n === null || n <= 0) return null;
    return fr(n, d);
  }
  function propStr(n, d) { return n + "/" + d; }
  function mixStr(w, n, d) {
    if (n === 0) return String(w);
    if (w === 0) return propStr(n, d);
    return josaNum(w, "과", "와") + " " + propStr(n, d);
  }
  function fp(n, d, withB, withoutB) {
    return propStr(n, d) + josSuffix(n, withB, withoutB);
  }
  function mp(w, n, d, withB, withoutB) {
    return mixStr(w, n, d) + josSuffix(n, withB, withoutB);
  }
  function fracItem(rng, prompt, ansF, cands, hint, steps) {
    var ch = fracChoices(rng, ansF, cands);
    return {
      prompt: prompt,
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: hint,
      steps: steps
    };
  }

  /* ------------------------ 분수 · 1단계 (초급) ------------------------ */

  function fracL1AddBasic(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 5, 12);
      var n1 = randInt(rng, 1, d - 2);
      var n2 = randInt(rng, 1, d - 1 - n1);
      var sum = n1 + n2;
      if (sum >= d || sum < 2 || gcd(sum, d) !== 1) continue;
      var ansF = fr(sum, d);
      var ans = frStr(ansF);
      var cands = [F(sum, d * 2), F(sum + 1, d), F(sum - 1, d), F(Math.abs(n1 - n2), d), F(sum, d + 1), F(sum + 2, d)];
      return fracItem(rng,
        propStr(n1, d) + " + " + propStr(n2, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "분모가 같은 분수는 분자끼리 더하고 분모는 그대로 둡니다.",
        [
          "분모가 같으므로 분자끼리 더합니다: " + n1 + " + " + n2 + " = " + sum,
          "분모 " + josaNum(d, "은", "는") + " 그대로 두므로 " + propStr(sum, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL1AddBasic generation failed");
  }

  function fracL1SubBasic(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 5, 12);
      var n1 = randInt(rng, 2, d - 1);
      var n2 = randInt(rng, 1, n1 - 1);
      var diff = n1 - n2;
      if (diff < 1 || gcd(diff, d) !== 1) continue;
      var ansF = fr(diff, d);
      var ans = frStr(ansF);
      var cands = [F(n1 + n2, d), F(diff + 1, d), F(diff - 1, d), F(diff, d * 2), F(diff, d + 1), F(n1, d)];
      return fracItem(rng,
        propStr(n1, d) + "에서 " + fp(n2, d, "을", "를") + " 빼면 얼마입니까?",
        ansF, cands,
        "분모가 같은 분수는 분자끼리 빼고 분모는 그대로 둡니다.",
        [
          "분모가 같으므로 분자끼리 뺍니다: " + n1 + " − " + n2 + " = " + diff,
          "분모 " + josaNum(d, "은", "는") + " 그대로 두므로 " + propStr(diff, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL1SubBasic generation failed");
  }

  function fracL1MixedAdd(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var w = randInt(rng, 1, 3);
      var d = randInt(rng, 4, 10);
      var n = randInt(rng, 1, d - 2);
      var b = randInt(rng, 1, d - 1 - n);
      var s = n + b;
      if (s >= d || gcd(s, d) !== 1) continue;
      var ansF = fr(w * d + s, d);
      var ans = frStr(ansF);
      var cands = [F(w * d + s + 1, d), F(w * d + s - 1, d), F((w + 1) * d + s, d), F(w * d + s, d * 2), F((w - 1) * d + s, d), F(w * d + n * b, d)];
      return fracItem(rng,
        mixStr(w, n, d) + " + " + propStr(b, d) + "의 값은 얼마입니까?",
        ansF,
        cands,
        "대분수의 자연수 부분은 그대로 두고, 분수 부분끼리 분자만 더합니다.",
        [
          "분수 부분끼리 더하면 " + propStr(n, d) + " + " + propStr(b, d) + " = " + propStr(s, d) + "입니다.",
          "자연수 " + josaNum(w, "은", "는") + " 그대로이므로 " + josaNum(w, "과", "와") + " " + propStr(s, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL1MixedAdd generation failed");
  }

  function fracL1MixedSub(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var w = randInt(rng, 1, 3);
      var d = randInt(rng, 4, 10);
      var n = randInt(rng, 2, d - 1);
      var b = randInt(rng, 1, n - 1);
      var diff = n - b;
      if (diff < 1 || gcd(diff, d) !== 1) continue;
      var ansF = fr(w * d + diff, d);
      var ans = frStr(ansF);
      var cands = [F(w * d + diff + 1, d), F(w * d + diff - 1, d), F(w * d + n + b, d), F((w - 1) * d + diff, d), F((w + 1) * d + diff, d), F(w * d + diff, d * 2)];
      return fracItem(rng,
        mixStr(w, n, d) + "에서 " + fp(b, d, "을", "를") + " 빼면 얼마입니까?",
        ansF,
        cands,
        "대분수에서 진분수를 뺄 때 분수 부분끼리 분모가 같으면 분자끼리만 뺍니다.",
        [
          "분수 부분끼리 빼면 " + propStr(n, d) + " − " + propStr(b, d) + " = " + propStr(diff, d) + "입니다.",
          "자연수 " + josaNum(w, "은", "는") + " 그대로이므로 " + josaNum(w, "과", "와") + " " + propStr(diff, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL1MixedSub generation failed");
  }

  function fracL1ToOne(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 12);
      var n = randInt(rng, 1, d - 1);
      if (gcd(n, d) !== 1) continue;
      var m = d - n;
      var ansF = fr(m, d);
      var ans = frStr(ansF);
      var cands = [F(n, d), F(m + 1, d), F(m - 1, d), F(m, d - 1), F(d, m), F(m + 2, d)];
      return fracItem(rng,
        "어떤 분수에 " + fp(n, d, "을", "를") + " 더했더니 1이 되었습니다. 어떤 분수입니까?",
        ansF,
        cands,
        "1을 분모가 " + d + "인 분수로 고치면 " + propStr(d, d) + "입니다.",
        [
          "1 = " + propStr(d, d) + "이므로 □ + " + propStr(n, d) + " = " + propStr(d, d) + "입니다.",
          "□ = " + propStr(d, d) + " − " + propStr(n, d) + " = " + propStr(m, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL1ToOne generation failed");
  }

  /* ------------------------ 분수 · 2단계 (중급) ------------------------ */

  function fracL2AddCarry(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 12);
      var n1 = randInt(rng, 2, d - 1);
      var n2 = randInt(rng, 2, d - 1);
      var sum = n1 + n2;
      if (sum <= d) continue;
      var ansF = fr(sum, d);
      var ans = frStr(ansF);
      var cands = [
        F(sum - d, d), F(sum, d * 2), F(sum + 1, d), F(sum - 1, d),
        F(sum - d + 1, d), F(sum, d - 1), F(sum - 2 * d, d)
      ];
      return fracItem(rng,
        propStr(n1, d) + " + " + propStr(n2, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "분자끼리 더한 값이 분모보다 크면 받아올림하여 대분수로 나타냅니다.",
        [
          "분자끼리 더하면 " + n1 + " + " + n2 + " = " + sum + "이므로 " + propStr(sum, d) + "입니다.",
          "분자 " + josaNum(sum, "이", "가") + " 분모 " + d + "보다 크므로 " + d + "만큼 묶어 자연수 1로 올리면 남는 분자는 " + (sum - d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL2AddCarry generation failed");
  }

  function fracL2MixedAddCarry(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var w = randInt(rng, 1, 3);
      var d = randInt(rng, 4, 12);
      var n1 = randInt(rng, 2, d - 1);
      var n2 = randInt(rng, 2, d - 1);
      var sum = n1 + n2;
      if (sum <= d) continue;
      var ansF = fr(w * d + sum, d);
      var ans = frStr(ansF);
      var cands = [
        F(w * d + sum - d, d), F(w * d + sum + 1, d), F(w * d + sum - 1, d),
        F((w + 1) * d + sum - d + 1, d), F(w * d + sum, d * 2), F((w + 1) * d + sum, d)
      ];
      return fracItem(rng,
        mixStr(w, n1, d) + " + " + propStr(n2, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "분수 부분의 합이 1보다 크면 자연수 부분으로 받아올림합니다.",
        [
          "분수 부분끼리 더하면 " + propStr(n1, d) + " + " + propStr(n2, d) + " = " + propStr(sum, d) + "입니다.",
          fp(sum, d, "은", "는") + " 1과 " + propStr(sum - d, d) + "이므로 자연수 부분 " + w + "에 1을 더하면 " + josaNum(w + 1, "과", "와") + " " + propStr(sum - d, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL2MixedAddCarry generation failed");
  }

  function fracL2SubBorrow(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var w = randInt(rng, 2, 4);
      var d = randInt(rng, 4, 12);
      var n = randInt(rng, 1, d - 2);
      var b = randInt(rng, n + 1, d - 1);
      var total = w * d + n - b;
      if (total <= 0) continue;
      var ansF = fr(total, d);
      var ans = frStr(ansF);
      var cands = [
        F(w * d + n - b + 1, d), F(w * d + n - b - 1, d), F(w * d + n + b, d),
        F((w + 1) * d + n - b, d), F((w - 1) * d + Math.abs(n - b), d), F(w * d - (b - n) - 1, d)
      ];
      return fracItem(rng,
        mixStr(w, n, d) + " − " + propStr(b, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "분수 부분을 뺄 수 없으면 자연수 1을 분모만큼의 분수로 바꾸어 받아내림합니다.",
        [
          "분수 부분 " + propStr(n, d) + "에서 " + fp(b, d, "을", "를") + " 뺄 수 없으므로 자연수 " + w + "에서 1을 받아내려 " + fp(w * d + n, d, "으로", "로") + " 만듭니다.",
          propStr(w * d + n, d) + " − " + propStr(b, d) + " = " + propStr(w * d + n - b, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL2SubBorrow generation failed");
  }

  function fracL2SubProper(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 5, 12);
      var n1 = randInt(rng, 2, d - 1);
      var n2 = randInt(rng, 1, n1 - 1);
      var diff = n1 - n2;
      var ansF = fr(diff, d);
      var ans = frStr(ansF);
      var cands = [F(n1 + n2, d), F(diff + 1, d), F(diff - 1, d), F(diff, d * 2), F(d, d - n2), F(n1, d)];
      return fracItem(rng,
        "분모가 " + d + "인 두 진분수 " + fp(n1, d, "과", "와") + " " + propStr(n2, d) + "의 차는 얼마입니까?",
        ansF, cands,
        "분모가 같은 분수의 뺄셈은 분자끼리 빼고 분모는 그대로 둡니다.",
        [
          "분자끼리 빼면 " + n1 + " − " + n2 + " = " + diff + "입니다.",
          "분모 " + josaNum(d, "은", "는") + " 그대로 두므로 " + propStr(diff, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL2SubProper generation failed");
  }

  function fracL2FillBlank(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 12);
      var m = randInt(rng, 3, d - 1);
      var n = randInt(rng, 1, m - 1);
      var miss = m - n;
      if (miss < 1 || gcd(miss, d) !== 1) continue;
      var ansF = fr(miss, d);
      var ans = frStr(ansF);
      var cands = [F(m + n, d), F(miss + 1, d), F(miss - 1, d), F(n, d), F(m, d), F(miss, d - 1)];
      return fracItem(rng,
        "□ + " + propStr(n, d) + " = " + propStr(m, d) + "일 때, □ 안에 알맞은 분수는 얼마입니까?",
        ansF, cands,
        "□는 전체 " + propStr(m, d) + "에서 더한 분수 " + fp(n, d, "을", "를") + " 빼서 구합니다.",
        [
          "□ = " + propStr(m, d) + " − " + propStr(n, d) + "입니다.",
          "분자끼리 빼면 " + m + " − " + n + " = " + miss + "이므로 " + propStr(miss, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL2FillBlank generation failed");
  }

  /* ------------------------ 분수 · 3단계 (응용) ------------------------ */

  function fracL3Word(rng) {
    var kind = randInt(rng, 1, 3);
    var d = randInt(rng, 4, 12);
    var a, b, w, ansNum, ansF, prompt, steps, cands;
    if (kind === 1) {
      do { a = randInt(rng, 1, d - 1); } while (gcd(a, d) !== 1);
      ansNum = d - a;
      ansF = fr(ansNum, d);
      prompt = "우유 1 L 중에서 " + propStr(a, d) + " L를 마셨습니다. 남은 우유는 몇 L입니까?";
      steps = [
        "전체 1 L를 " + propStr(d, d) + " L로 생각합니다.",
        propStr(d, d) + " − " + propStr(a, d) + " = " + propStr(ansNum, d) + "입니다.",
        "정답 및 검산: " + frStr(ansF) + " L"
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(ansNum, d + 1), F(a, d), F(d, a), F(ansNum + 2, d)];
    } else if (kind === 2) {
      do {
        a = randInt(rng, 1, d - 2);
        b = randInt(rng, 1, d - 1 - a);
      } while (a + b >= d || a + b < 1);
      ansNum = a + b;
      ansF = fr(ansNum, d);
      prompt = "책을 어제 전체의 " + propStr(a, d) + "만큼, 오늘 " + propStr(b, d) + "만큼 읽었습니다. 이틀 동안 읽은 부분은 전체의 얼마입니까?";
      steps = [
        "분모가 같으므로 분자끼리 더합니다: " + a + " + " + b + " = " + ansNum,
        "전체에 대한 분수는 " + propStr(ansNum, d) + "입니다.",
        "정답 및 검산: " + frStr(ansF)
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(ansNum, d + 1), F(a, d), F(b, d), F(Math.abs(a - b), d), F(ansNum + 2, d)];
    } else {
      w = randInt(rng, 1, 3);
      do {
        a = randInt(rng, 2, d - 1);
        b = randInt(rng, 1, a - 1);
      } while (gcd(a - b, d) !== 1);
      ansNum = w * d + a - b;
      ansF = fr(ansNum, d);
      prompt = "물통에 물이 " + mixStr(w, a, d) + " L 있습니다. 그중 " + propStr(b, d) + " L를 사용했습니다. 남은 물은 몇 L입니까?";
      steps = [
        "분수 부분끼리 뺄 수 있으므로 " + propStr(a, d) + " − " + propStr(b, d) + " = " + propStr(a - b, d) + "입니다.",
        "자연수 " + josaNum(w, "은", "는") + " 그대로 두므로 " + frStr(ansF) + " L입니다.",
        "정답 및 검산: " + frStr(ansF) + " L"
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(w * d + a + b, d), F(ansNum, d + 1), F((w - 1) * d + a - b, d), F(a - b + 1, d)];
    }
    return fracItem(rng, prompt, ansF, cands,
      "전체를 1로 보거나, 분모가 같은 분수끼리 분자만 계산합니다.",
      steps);
  }

  function fracL3ThreeOps(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 12);
      var a = randInt(rng, 1, d - 1);
      var b = randInt(rng, 1, d - 1);
      var c = randInt(rng, 1, d - 1);
      var N = a + b - c;
      if (N <= 0) continue;
      var ansF = fr(N, d);
      var ans = frStr(ansF);
      var cands = [
        F(N + 1, d), F(N - 1, d), F(a + b + c, d), F(a + c - b, d),
        F(Math.abs(a + b - d - c), d), F(N, d + 1), F(a + b, d)
      ];
      return fracItem(rng,
        propStr(a, d) + " + " + propStr(b, d) + " − " + propStr(c, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "덧셈과 뺄셈이 섞여 있으면 앞에서부터 차례로 계산합니다.",
        [
          "먼저 " + propStr(a, d) + " + " + propStr(b, d) + " = " + propStr(a + b, d) + "입니다.",
          propStr(a + b, d) + " − " + propStr(c, d) + " = " + propStr(N, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL3ThreeOps generation failed");
  }

  function fracL3MixedChain(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 10);
      var w = randInt(rng, 1, 3);
      var a = randInt(rng, 1, d - 1);
      var b = randInt(rng, 1, d - 1);
      var c = randInt(rng, 1, d - 1);
      var N = w * d + a - b + c;
      if (N <= 0 || w * d + a - b <= 0) continue;
      var ansF = fr(N, d);
      var ans = frStr(ansF);
      var cands = [F(N + 1, d), F(N - 1, d), F(w * d + a + b + c, d), F(w * d + a - b - c, d), F(N, d + 1), F((w - 1) * d + a - b + c, d)];
      return fracItem(rng,
        mixStr(w, a, d) + " − " + propStr(b, d) + " + " + propStr(c, d) + "의 값은 얼마입니까?",
        ansF, cands,
        "대분수는 자연수 부분과 분수 부분을 나누어 생각하며 앞에서부터 차례로 계산합니다.",
        [
          mixStr(w, a, d) + " − " + fp(b, d, "을", "를") + " 먼저 계산합니다: " + frStr(fr(w * d + a - b, d)) + "입니다.",
          "그 값에 " + fp(c, d, "을", "를") + " 더하면 " + frStr(fr(N, d)) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL3MixedChain generation failed");
  }

  function fracL3MakeExpr(rng, wantBig) {
    for (var t = 0; t < 80; t++) {
      var d = randInt(rng, 4, 10);
      var kind = wantBig && rng() < 0.5 ? 2 : 1;
      var expr, num;
      if (kind === 1) {
        var n1 = randInt(rng, 1, d - 1), n2 = randInt(rng, 1, d - 1);
        expr = propStr(n1, d) + " + " + propStr(n2, d);
        num = n1 + n2;
      } else {
        var w = randInt(rng, 1, 2), n3 = randInt(rng, 1, d - 1), n4 = randInt(rng, 1, d - 1);
        expr = mixStr(w, n3, d) + " + " + propStr(n4, d);
        num = w * d + n3 + n4;
      }
      var isBig = num > d;
      var isSmall = num < d;
      if (wantBig ? !isBig : !isSmall) continue;
      return { expr: expr, val: fr(num, d) };
    }
    return null;
  }

  function fracL3OrderResult(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var wantBig = rng() < 0.5;
      var exprs = [], vals = [], seen = {};
      var match = fracL3MakeExpr(rng, wantBig);
      if (!match) continue;
      seen[match.expr] = true; exprs.push(match.expr); vals.push(match.val);
      var ok = true;
      for (var i = 0; i < 3; i++) {
        var other = null;
        for (var t = 0; t < 80; t++) {
          var w = fracL3MakeExpr(rng, !wantBig);
          if (!w) continue;
          if (seen[w.expr]) continue;
          other = w; break;
        }
        if (!other) { ok = false; break; }
        seen[other.expr] = true; exprs.push(other.expr); vals.push(other.val);
      }
      if (!ok) continue;
      var order = shuffle(rng, [0, 1, 2, 3]);
      var exprs2 = order.map(function (ix) { return exprs[ix]; });
      var vals2 = order.map(function (ix) { return vals[ix]; });
      var ansExpr = match.expr;
      var ansVal = match.val;
      var ch = buildChoice(rng, ansExpr, exprs2);
      return {
        prompt: "계산 결과가 1보다 " + (wantBig ? "큰" : "작은") + " 것은 어느 것입니까?\n" + exprs2.join(" / "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "각 식을 계산한 뒤 결과를 1과 비교합니다. 1은 분모와 분자가 같은 분수입니다.",
        steps: [
          "네 식을 각각 계산하여 기약분수나 대분수로 나타냅니다.",
          "계산 결과가 1보다 " + (wantBig ? "큰" : "작은") + " 식은 " + ansExpr + "이고, 그 값은 " + frStr(ansVal) + "입니다.",
          "정답 및 검산: " + ansExpr
        ]
      };
    }
    throw new Error("fracL3OrderResult generation failed");
  }

  function fracL3Inverse(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 10);
      var w = randInt(rng, 1, 3);
      var b = randInt(rng, 1, d - 1);
      var r = randInt(rng, 1, d - 1);
      var xNum;
      var prompt, steps;
      if (rng() < 0.5) {
        xNum = w * d + r + b;
        prompt = "어떤 수에서 " + fp(b, d, "을", "를") + " 뺐더니 " + mp(w, r, d, "이", "가") + " 되었습니다. 어떤 수는 얼마입니까?";
        steps = [
          "어떤 수 = " + mixStr(w, r, d) + " + " + propStr(b, d) + "입니다.",
          propStr(r, d) + " + " + propStr(b, d) + " = " + propStr(r + b, d) + "이므로 자연수 " + josaNum(w, "과", "와") + " 합하면 " + frStr(fr(xNum, d)) + "입니다.",
          "정답 및 검산: " + frStr(fr(xNum, d))
        ];
      } else {
        if (w * d + r <= b) continue;
        xNum = w * d + r - b;
        if (xNum <= 0) continue;
        prompt = "어떤 수에 " + fp(b, d, "을", "를") + " 더했더니 " + mp(w, r, d, "이", "가") + " 되었습니다. 어떤 수는 얼마입니까?";
        steps = [
          "어떤 수 = " + mixStr(w, r, d) + " − " + propStr(b, d) + "입니다.",
          "자연수 " + josaNum(w, "을", "를") + " 분수로 바꾸어 계산하면 " + frStr(fr(xNum, d)) + "입니다.",
          "정답 및 검산: " + frStr(fr(xNum, d))
        ];
      }
      var ansF = fr(xNum, d);
      var cands = [F(xNum + 1, d), F(xNum - 1, d), F(w * d + Math.abs(r - b), d), F(w * d + r + b + 1, d), F(xNum, d + 1), F((w + 1) * d + r, d)];
      return fracItem(rng, prompt, ansF, cands,
        "거꾸로 생각하여 결과에서 더한 분수는 빼고, 뺀 분수는 더하여 처음 수를 구합니다.",
        steps);
    }
    throw new Error("fracL3Inverse generation failed");
  }

  /* ------------------------ 분수 · 4단계 (심화) ------------------------ */

  function fracL4TwoStepWord(rng) {
    var kind = randInt(rng, 1, 3);
    var d = randInt(rng, 4, 12);
    var a, b, c, w, ansNum, ansF, prompt, steps, cands;
    if (kind === 1) {
      w = randInt(rng, 1, 2);
      a = randInt(rng, 1, d - 1);
      b = randInt(rng, 1, d - 1);
      c = randInt(rng, 1, d - 1);
      if (w * d + a - b <= 0) return fracL4TwoStepWord(rng);
      ansNum = w * d + a - b + c;
      ansF = fr(ansNum, d);
      prompt = "물 " + mixStr(w, a, d) + " L가 있습니다. 그중 " + propStr(b, d) + " L를 마시고, 다시 " + propStr(c, d) + " L를 부었습니다. 지금 물은 몇 L입니까?";
      steps = [
        "마신 뒤 남은 물은 " + mixStr(w, a, d) + " − " + propStr(b, d) + " = " + frStr(fr(w * d + a - b, d)) + " L입니다.",
        "다시 부은 물을 더하면 " + frStr(fr(w * d + a - b, d)) + " + " + propStr(c, d) + " = " + frStr(ansF) + " L입니다.",
        "정답 및 검산: " + frStr(ansF) + " L"
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(w * d + a + b - c, d), F(w * d + a - b - c, d), F(ansNum, d + 1), F(d + a - b + c, d)];
    } else if (kind === 2) {
      do {
        a = randInt(rng, 1, d - 2);
        b = randInt(rng, 1, d - 1 - a);
      } while (a + b >= d);
      ansNum = d - a - b;
      ansF = fr(ansNum, d);
      prompt = "책을 첫째 날 전체의 " + propStr(a, d) + ", 둘째 날 전체의 " + fp(b, d, "을", "를") + " 읽었습니다. 아직 읽지 않은 부분은 전체의 얼마입니까?";
      steps = [
        "이틀 동안 읽은 부분은 " + propStr(a, d) + " + " + propStr(b, d) + " = " + propStr(a + b, d) + "입니다.",
        "전체 1에서 빼면 " + propStr(d, d) + " − " + propStr(a + b, d) + " = " + propStr(ansNum, d) + "입니다.",
        "정답 및 검산: " + frStr(ansF)
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(a + b + d, d), F(ansNum, d + 1), F(a + b, d), F(d - a, d)];
    } else {
      w = randInt(rng, 1, 3);
      a = randInt(rng, 1, d - 1);
      b = randInt(rng, 1, d - 1);
      c = randInt(rng, 1, d - 1);
      if (w * d + a - b <= 0) return fracL4TwoStepWord(rng);
      ansNum = w * d + a - b + c;
      ansF = fr(ansNum, d);
      prompt = "리본이 " + mixStr(w, a, d) + " m 있었습니다. 그중 " + propStr(b, d) + " m를 사용하고, " + propStr(c, d) + " m를 새로 샀습니다. 지금 리본은 몇 m입니까?";
      steps = [
        "사용하고 남은 리본은 " + mixStr(w, a, d) + " − " + propStr(b, d) + " = " + frStr(fr(w * d + a - b, d)) + " m입니다.",
        "새로 산 리본을 더하면 " + frStr(fr(w * d + a - b, d)) + " + " + propStr(c, d) + " = " + frStr(ansF) + " m입니다.",
        "정답 및 검산: " + frStr(ansF) + " m"
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(w * d + a + b - c, d), F(w * d + a - b - c, d), F(ansNum, d + 1), F(w * d + a + b + c, d)];
    }
    return fracItem(rng, prompt, ansF, cands,
      "문제를 두 단계로 나누어 먼저 바뀐 양을 구하고, 그다음 더하거나 빼야 할 양을 처리합니다.",
      steps);
  }

  function fracL4NearOne(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var d = pick(rng, [5, 7, 9, 11, 13, 15]);
      var near = d - 1, far = 1;
      var ansF = fr(near - far, d);
      var ans = frStr(ansF);
      var cands = [F(d, d), F(near + far, d), F(near - far + 1, d), F(near - far - 1, d), F(d - 1, d), F(1, d), F(near, d)];
      return fracItem(rng,
        "분모가 " + d + "인 진분수 중에서 1에 가장 가까운 분수와 1에서 가장 먼 분수의 차는 얼마입니까?",
        ansF, cands,
        "분모가 같을 때 분자가 클수록 1에 가깝고, 분자가 작을수록 1에서 멉니다.",
        [
          "분모가 " + d + "인 진분수 중 1에 가장 가까운 수는 " + propStr(d - 1, d) + ", 1에서 가장 먼 수는 " + propStr(1, d) + "입니다.",
          "두 분수의 차는 " + propStr(d - 1, d) + " − " + propStr(1, d) + " = " + propStr(d - 2, d) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL4NearOne generation failed");
  }

  function fracL4NatExpr(rng, wantNat) {
    for (var t = 0; t < 100; t++) {
      var d = randInt(rng, 4, 10);
      var kind = rng() < 0.6 ? 1 : 2;
      var expr, num;
      if (kind === 1) {
        var n1 = randInt(rng, 1, d - 1), n2 = randInt(rng, 1, d - 1);
        expr = propStr(n1, d) + " + " + propStr(n2, d);
        num = n1 + n2;
      } else {
        var w = randInt(rng, 1, 2), n3 = randInt(rng, 1, d - 1), n4 = randInt(rng, 1, d - 1);
        expr = mixStr(w, n3, d) + " + " + propStr(n4, d);
        num = w * d + n3 + n4;
      }
      var isNat = num % d === 0;
      if (isNat !== wantNat) continue;
      return { expr: expr, val: fr(num, d) };
    }
    return null;
  }

  function fracL4NatSum(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var exprs = [], seen = {};
      var match = fracL4NatExpr(rng, true);
      if (!match) continue;
      seen[match.expr] = true; exprs.push(match.expr);
      var ok = true;
      for (var i = 0; i < 3; i++) {
        var other = null;
        for (var t = 0; t < 100; t++) {
          var w = fracL4NatExpr(rng, false);
          if (!w || seen[w.expr]) continue;
          other = w; break;
        }
        if (!other) { ok = false; break; }
        seen[other.expr] = true; exprs.push(other.expr);
      }
      if (!ok) continue;
      exprs = shuffle(rng, exprs);
      var ansExpr = match.expr;
      var ch = buildChoice(rng, ansExpr, exprs);
      return {
        prompt: "계산 결과가 자연수가 되는 식은 어느 것입니까?\n" + exprs.join(" / "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "분수 부분의 합이 분모와 같거나 분모의 배수가 되면 자연수가 됩니다.",
        steps: [
          "네 식을 각각 계산하여 분수 부분이 자연수로 묶이는지 확인합니다.",
          ansExpr + "의 결과는 자연수 " + frStr(match.val) + "입니다.",
          "정답 및 검산: " + ansExpr
        ]
      };
    }
    throw new Error("fracL4NatSum generation failed");
  }

  function fracL4Condition(rng) {
    if (rng() < 0.5) return fracL4NearOne(rng);
    return fracL4NatSum(rng);
  }

  function fracL4MixedComplex(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 10);
      var w1 = randInt(rng, 1, 2), w2 = randInt(rng, 1, 2), w3 = randInt(rng, 1, 2);
      var a = randInt(rng, 1, d - 1), b = randInt(rng, 1, d - 1), c = randInt(rng, 1, d - 1);
      var inner1 = w1 * d + a + w2 * d + b;
      var N = inner1 - (w3 * d + c);
      if (N <= 0 || (w3 * d + c) >= inner1) continue;
      var ansF = fr(N, d);
      var ans = frStr(ansF);
      var expr = "(" + mixStr(w1, a, d) + " + " + mixStr(w2, b, d) + ") − " + mixStr(w3, c, d);
      var cands = [F(N + 1, d), F(N - 1, d), F(N, d + 1), F(inner1 + w3 * d + c, d), F((w1 + w2 + w3) * d + a + b - c, d), F(N - d, d)];
      return fracItem(rng,
        expr + "의 값은 얼마입니까?",
        ansF, cands,
        "괄호 안을 먼저 계산한 뒤 괄호 밖의 대분수를 뺍니다. 대분수는 분수로 고쳐 계산해도 좋습니다.",
        [
          "괄호 안을 계산하면 " + frStr(fr(inner1, d)) + "입니다.",
          frStr(fr(inner1, d)) + " − " + mixStr(w3, c, d) + " = " + frStr(ansF) + "입니다.",
          "정답 및 검산: " + ans
        ]);
    }
    throw new Error("fracL4MixedComplex generation failed");
  }

  function fracL4ErrorReverse(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var d = randInt(rng, 4, 10);
      var b = randInt(rng, 1, d - 1);
      var r = randInt(rng, 1, d - 1);
      var xNum, ansNum, prompt, steps;
      if (rng() < 0.55) {
        // 더해야 할 것을 잘못하여 뺐더니 r/d
        xNum = r + b;
        ansNum = xNum + b;
        prompt = "어떤 수에 " + fp(b, d, "을", "를") + " 더해야 할 것을 잘못하여 뺐더니 " + fp(r, d, "이", "가") + " 되었습니다. 바르게 계산한 결과는 얼마입니까?";
        steps = [
          "어떤 수는 " + propStr(r, d) + " + " + propStr(b, d) + " = " + frStr(fr(xNum, d)) + "입니다.",
          "바르게 계산하면 " + frStr(fr(xNum, d)) + " + " + propStr(b, d) + " = " + frStr(fr(ansNum, d)) + "입니다.",
          "정답 및 검산: " + frStr(fr(ansNum, d))
        ];
      } else {
        // 빼야 할 것을 잘못하여 더했더니 w과 r/d
        var w = randInt(rng, 1, 3);
        var resultNum = w * d + r;
        xNum = resultNum - b;
        ansNum = xNum - b;
        if (xNum <= 0 || ansNum <= 0) continue;
        prompt = "어떤 수에서 " + fp(b, d, "을", "를") + " 빼야 할 것을 잘못하여 더했더니 " + mp(w, r, d, "이", "가") + " 되었습니다. 바르게 계산한 결과는 얼마입니까?";
        steps = [
          "어떤 수는 " + mixStr(w, r, d) + " − " + propStr(b, d) + " = " + frStr(fr(xNum, d)) + "입니다.",
          "바르게 계산하면 " + frStr(fr(xNum, d)) + " − " + propStr(b, d) + " = " + frStr(fr(ansNum, d)) + "입니다.",
          "정답 및 검산: " + frStr(fr(ansNum, d))
        ];
      }
      var ansF = fr(ansNum, d);
      var cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(Math.abs(ansNum - 2 * b), d), F(ansNum + b, d), F(ansNum, d + 1), F(xNum + 1, d)];
      return fracItem(rng, prompt, ansF, cands,
        "잘못 계산한 결과에서 거꾸로 어떤 수를 먼저 구한 뒤, 바른 계산을 다시 합니다.",
        steps);
    }
    throw new Error("fracL4ErrorReverse generation failed");
  }

  function fracL4WordDeep(rng) {
    var kind = randInt(rng, 1, 2);
    var d = randInt(rng, 4, 12);
    var a, b, w, ansNum, ansF, prompt, steps, cands;
    if (kind === 1) {
      do {
        a = randInt(rng, 1, d - 2);
        b = randInt(rng, 1, d - 1 - a);
      } while (a + b >= d);
      ansNum = d - a - b;
      ansF = fr(ansNum, d);
      prompt = "어느 일의 " + fp(a, d, "을", "를") + " 월요일에, " + fp(b, d, "을", "를") + " 화요일에 했습니다. 아직 하지 않은 일은 전체의 얼마입니까?";
      steps = [
        "월요일과 화요일에 한 일은 " + propStr(a, d) + " + " + propStr(b, d) + " = " + propStr(a + b, d) + "입니다.",
        "전체 1에서 빼면 " + propStr(d, d) + " − " + propStr(a + b, d) + " = " + propStr(ansNum, d) + "입니다.",
        "정답 및 검산: " + frStr(ansF)
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(ansNum, d + 1), F(a + b, d), F(d - a, d), F(d - b, d)];
    } else {
      w = randInt(rng, 1, 3);
      do {
        a = randInt(rng, 1, d - 1);
        b = randInt(rng, 1, d - 1);
      } while (w * d + a - b <= 0);
      ansNum = w * d + a - b;
      ansF = fr(ansNum, d);
      prompt = "집에서 도서관까지의 거리는 " + mixStr(w, a, d) + " km입니다. 그중 " + propStr(b, d) + " km를 걸어서 갔습니다. 남은 거리는 몇 km입니까?";
      steps = [
        "전체 거리를 분수로 나타내면 " + propStr(w * d + a, d) + " km입니다.",
        propStr(w * d + a, d) + " − " + propStr(b, d) + " = " + frStr(ansF) + " km입니다.",
        "정답 및 검산: " + frStr(ansF) + " km"
      ];
      cands = [F(ansNum + 1, d), F(ansNum - 1, d), F(w * d + a + b, d), F(ansNum, d + 1), F(w * d - a - b, d), F(w * d + b - a, d)];
    }
    return fracItem(rng, prompt, ansF, cands,
      "전체를 1로 보거나 대분수를 분수로 바꾸어 계산한 뒤 남은 양을 구합니다.",
      steps);
  }

  reg("fractions", 1, [
    { fn: fracL1AddBasic, n: 7 },
    { fn: fracL1SubBasic, n: 6 },
    { fn: fracL1MixedAdd, n: 5 },
    { fn: fracL1MixedSub, n: 4 },
    { fn: fracL1ToOne, n: 3 }
  ]);
  reg("fractions", 2, [
    { fn: fracL2AddCarry, n: 6 },
    { fn: fracL2MixedAddCarry, n: 6 },
    { fn: fracL2SubBorrow, n: 6 },
    { fn: fracL2SubProper, n: 3 },
    { fn: fracL2FillBlank, n: 4 }
  ]);
  reg("fractions", 3, [
    { fn: fracL3Word, n: 6 },
    { fn: fracL3ThreeOps, n: 6 },
    { fn: fracL3MixedChain, n: 5 },
    { fn: fracL3OrderResult, n: 4 },
    { fn: fracL3Inverse, n: 4 }
  ]);
  reg("fractions", 4, [
    { fn: fracL4TwoStepWord, n: 6 },
    { fn: fracL4NearOne, n: 3 },
    { fn: fracL4NatSum, n: 3 },
    { fn: fracL4MixedComplex, n: 5 },
    { fn: fracL4ErrorReverse, n: 4 },
    { fn: fracL4WordDeep, n: 4 }
  ]);

  /* ======================================================================
     단원 4. 소수의 덧셈과 뺄셈 (decimals) — 4단계 × 25문제 = 100문제
     소수는 모두 100배 한 정수(둘째 자리 단위)로 계산하여 부동소수점 오차를 없앤다.
     ====================================================================== */

  function decTenths(rng, minW, maxW) {
    var w = randInt(rng, minW, maxW);
    var t = randInt(rng, 1, 9);
    return (w * 10 + t) * 10;
  }
  function decHundredths(rng, minW, maxW) {
    var w = randInt(rng, minW, maxW);
    var f = randInt(rng, 1, 99);
    if (f % 10 === 0) f = f + 1 > 99 ? f - 1 : f + 1;
    return w * 100 + f;
  }
  // 소수 표기 뒤에 붙는 조사 (마지막 자리 숫자를 읽었을 때의 받침에 따라 고름)
  function decJosa(str, withB, withoutB) {
    var last = Number(String(str).slice(-1));
    return str + josSuffix(last, withB, withoutB);
  }

  /* ------------------------ 소수 · 1단계 (초급) ------------------------ */

  function decL1AddTenths(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var a = decTenths(rng, 0, 8);
      var b = decTenths(rng, 0, 8);
      var sum = a + b;
      if (sum % 100 === 0) continue;
      var ans = dstr(sum);
      return {
        prompt: dstr(a) + " + " + dstr(b) + "의 값은 얼마입니까?",
        inputType: "text",
        answer: ans,
        hint: "소수점이 같은 자리에 오도록 맞추어 자연수처럼 더하고, 소수점을 그 자리에 내려 씁니다.",
        steps: [
          "소수점을 맞추어 세로로 씁니다: " + dstr(a) + " + " + dstr(b),
          "같은 자리끼리 더하면 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL1AddTenths generation failed");
  }

  function decL1SubTenths(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var a = decTenths(rng, 2, 9);
      var b = decTenths(rng, 0, Math.floor(a / 100) - 1);
      if (b < 0) continue;
      var diff = a - b;
      if (diff <= 0 || diff % 100 === 0) continue;
      var ans = dstr(diff);
      return {
        prompt: dstr(a) + " − " + dstr(b) + "의 값은 얼마입니까?",
        inputType: "text",
        answer: ans,
        hint: "소수점을 맞추고 같은 자리끼리 뺍니다. 자리가 모자라면 0을 채워 생각합니다.",
        steps: [
          "소수점을 맞추어 씁니다: " + dstr(a) + " − " + dstr(b),
          "같은 자리끼리 빼면 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL1SubTenths generation failed");
  }

  function decL1Compare(rng) {
    var wantMax = rng() < 0.5;
    var vals = [], seen = {};
    var guard = 0;
    while (vals.length < 4 && guard < 200) {
      guard++;
      var v = decTenths(rng, 0, 9);
      if (!seen[String(v)]) { seen[String(v)] = true; vals.push(v); }
    }
    var best = wantMax ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
    var ans = dstr(best);
    var strings = vals.map(dstr);
    var list = strings.join(", ");
    return {
      prompt: "다음 소수 중에서 가장 " + (wantMax ? "큰" : "작은") + " 수는 어느 것입니까?\n" + list,
      inputType: "choice",
      choices: shuffle(rng, strings),
      answer: ans,
      hint: "자연수 부분을 먼저 비교하고, 같으면 소수 첫째 자리 숫자를 비교합니다.",
      steps: [
        "네 소수의 자연수 부분을 먼저 비교합니다.",
        "자연수 부분이 같으면 소수 첫째 자리 숫자가 " + (wantMax ? "큰" : "작은") + " 수를 찾습니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function decL1UnitBasic(rng) {
    var kind = randInt(rng, 1, 4);
    var prompt, ans, steps;
    if (kind === 1) {
      var cm = randInt(rng, 105, 995);
      ans = dstr(cm);
      prompt = cm + " cm는 몇 m입니까? (단위를 뺀 숫자만 쓰시오.)";
      steps = [
        "1 m = 100 cm이므로 1 cm = 0.01 m입니다.",
        cm + " ÷ 100 = " + ans + "이므로 " + cm + " cm = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      var h = randInt(rng, 105, 995);
      if (h % 100 === 0) h += 5;
      ans = String(h);
      prompt = dstr(h) + " m는 몇 cm입니까? (단위를 뺀 숫자만 쓰시오.)";
      steps = [
        "1 m = 100 cm이므로 m를 cm로 바꿀 때에는 100을 곱합니다.",
        dstr(h) + " × 100 = " + h + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 3) {
      var g10 = randInt(rng, 105, 4995);
      if (g10 % 100 === 0) g10 += 5;
      var g = g10 * 10;
      ans = dstr(g10);
      prompt = fmtComma(g) + " g은 몇 kg입니까? (단위를 뺀 숫자만 쓰시오.)";
      steps = [
        "1 kg = 1000 g이므로 g을 kg으로 바꿀 때에는 1000으로 나눕니다.",
        fmtComma(g) + " ÷ 1000 = " + ans + "이므로 " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      var hk = randInt(rng, 101, 499);
      ans = String(hk * 10);
      prompt = dstr(hk) + " kg은 몇 g입니까? (단위를 뺀 숫자만 쓰시오.)";
      steps = [
        "1 kg = 1000 g이므로 kg을 g으로 바꿀 때에는 1000을 곱합니다.",
        dstr(hk) + " × 1000 = " + (hk * 10) + "입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: ans,
      hint: "1 m = 100 cm, 1 kg = 1000 g인 관계를 이용하여 단위를 바꿉니다.",
      steps: steps
    };
  }

  function decL1FillBlank(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var a = decTenths(rng, 0, 8);
      var m = decTenths(rng, 0, 8);
      if (m === 0) continue;
      var isAdd = rng() < 0.5;
      var c, prompt, ansH, steps;
      if (isAdd) {
        c = a + m;
        if (c % 100 === 0) continue;
        prompt = dstr(a) + " + □ = " + dstr(c) + "일 때, □ 안에 알맞은 수는 얼마입니까?";
        ansH = m;
        steps = [
          "□ = " + dstr(c) + " − " + dstr(a) + "입니다.",
          "소수점을 맞추어 빼면 " + dstr(m) + "입니다.",
          "정답 및 검산: " + dstr(m)
        ];
      } else {
        c = a - m;
        if (c <= 0 || c % 100 === 0) continue;
        prompt = dstr(a) + " − □ = " + dstr(c) + "일 때, □ 안에 알맞은 수는 얼마입니까?";
        ansH = m;
        steps = [
          "□ = " + dstr(a) + " − " + dstr(c) + "입니다.",
          "소수점을 맞추어 빼면 " + dstr(m) + "입니다.",
          "정답 및 검산: " + dstr(m)
        ];
      }
      if (ansH === a || ansH === c) continue;
      return {
        prompt: prompt,
        inputType: "text",
        answer: dstr(ansH),
        hint: "덧셈과 뺄셈의 관계를 이용하여 □를 구합니다.",
        steps: steps
      };
    }
    throw new Error("decL1FillBlank generation failed");
  }

  /* ------------------------ 소수 · 2단계 (중급) ------------------------ */

  function decL2AddHundredths(rng) {
    for (var attempt = 0; attempt < 100; attempt++) {
      var a = decHundredths(rng, 0, 8);
      var b = decHundredths(rng, 0, 8);
      var sum = a + b;
      if (sum % 100 === 0) continue;
      var ans = dstr(sum);
      return {
        prompt: dstr(a) + " + " + dstr(b) + "의 값은 얼마입니까?",
        inputType: "text",
        answer: ans,
        hint: "소수 둘째 자리까지 있으므로 소수점을 맞추고 같은 자리끼리 더합니다. 받아올림에 주의합니다.",
        steps: [
          "소수점을 맞추어 세로로 씁니다: " + dstr(a) + " + " + dstr(b),
          "소수 둘째 자리부터 차례로 더하면 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL2AddHundredths generation failed");
  }

  function decL2SubHundredths(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var a = decHundredths(rng, 2, 8);
      var b = decHundredths(rng, 0, 8);
      if (b >= a) continue;
      var diff = a - b;
      if (diff <= 0 || diff % 100 === 0) continue;
      var ans = dstr(diff);
      return {
        prompt: dstr(a) + " − " + dstr(b) + "의 값은 얼마입니까?",
        inputType: "text",
        answer: ans,
        hint: "소수점을 맞추고 같은 자리끼리 뺍니다. 받아내림이 있으면 윗자리에서 1을 빌려옵니다.",
        steps: [
          "소수점을 맞추어 씁니다: " + dstr(a) + " − " + dstr(b),
          "소수 둘째 자리부터 차례로 빼면 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL2SubHundredths generation failed");
  }

  function decL2MixedDigits(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var t = decTenths(rng, 0, 5);
      var h = decHundredths(rng, 0, 5);
      var isAdd = rng() < 0.5;
      var prompt, ansH, steps;
      if (isAdd) {
        ansH = t + h;
        prompt = dstr(t) + " + " + dstr(h) + "의 값은 얼마입니까?";
        steps = [
          "자릿수가 다르므로 " + dstr(t) + "의 소수 첫째 자리 뒤에 0을 놓아 " + dstr(t) + "0으로 생각합니다.",
          "소수점을 맞추어 더하면 " + dstr(ansH) + "입니다.",
          "정답 및 검산: " + dstr(ansH)
        ];
      } else {
        var x = t > h ? t : h;
        var y = t > h ? h : t;
        if (x === y) continue;
        ansH = x - y;
        prompt = dstr(x) + " − " + dstr(y) + "의 값은 얼마입니까?";
        steps = [
          "자릿수를 맞추어 " + decJosa(dstr(t), "을", "를") + " " + dstr(t) + "0으로 생각하여 씁니다.",
          "소수점을 맞추어 빼면 " + dstr(ansH) + "입니다.",
          "정답 및 검산: " + dstr(ansH)
        ];
      }
      if (String(ansH) === String(t) || String(ansH) === String(h)) continue;
      return {
        prompt: prompt,
        inputType: "text",
        answer: dstr(ansH),
        hint: "소수의 자릿수가 다르면 빈 자리에 0을 채워 자릿수를 맞춘 뒤 계산합니다.",
        steps: steps
      };
    }
    throw new Error("decL2MixedDigits generation failed");
  }

  function decL2Order(rng) {
    var vals = [], seen = {};
    var guard = 0;
    while (vals.length < 4 && guard < 300) {
      guard++;
      var v = decHundredths(rng, 0, 9);
      if (!seen[String(v)]) { seen[String(v)] = true; vals.push(v); }
    }
    var desc = rng() < 0.5;
    var sep = desc ? " > " : " < ";
    var ordered = vals.slice().sort(function (a, b) { return desc ? b - a : a - b; });
    var ans = ordered.map(dstr).join(sep);
    var pool = [];
    var g2 = 0;
    while (pool.length < 8 && g2 < 100) {
      g2++;
      var s = shuffle(rng, vals).map(dstr).join(sep);
      if (s !== ans) pool.push(s);
    }
    var ch = buildChoice(rng, ans, pool);
    return {
      prompt: "다음 소수를 " + (desc ? "큰 수부터" : "작은 수부터") + " 차례대로 늘어놓은 것은?\n" + vals.map(dstr).join(", "),
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "자연수 부분, 소수 첫째 자리, 소수 둘째 자리 순서로 차례로 비교합니다.",
      steps: [
        "자연수 부분이 다르면 자연수 부분부터 비교하고, 같으면 소수 첫째 자리, 둘째 자리 순서로 비교합니다.",
        "비교한 순서대로 늘어놓으면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function decL2UnitL2(rng) {
    var kind = randInt(rng, 1, 4);
    var prompt, ans, steps;
    if (kind === 1) {
      var a = randInt(rng, 1, 9), b = randInt(rng, 1, 99);
      var h = a * 100 + b;
      ans = dstr(h);
      prompt = a + " m " + b + " cm를 m로 바꾸면 몇 m입니까? (숫자만 쓰시오.)";
      steps = [
        b + " cm = " + dstr(b) + " m입니다.",
        a + " m + " + dstr(b) + " m = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      var ak = randInt(rng, 1, 9), bg = randInt(rng, 1, 99) * 10;
      var hk = ak * 100 + bg / 10;
      ans = dstr(hk);
      prompt = ak + " kg " + bg + " g을 kg으로 바꾸면 몇 kg입니까? (숫자만 쓰시오.)";
      steps = [
        bg + " g = " + dstr(bg / 10) + " kg입니다.",
        ak + " kg + " + dstr(bg / 10) + " kg = " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 3) {
      var hm = randInt(rng, 101, 999);
      ans = String(hm);
      prompt = dstr(hm) + " m를 cm로 바꾸면 몇 cm입니까? (숫자만 쓰시오.)";
      steps = [
        "1 m = 100 cm이므로 100을 곱합니다.",
        dstr(hm) + " × 100 = " + hm + " cm입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      var hkg = randInt(rng, 101, 999);
      ans = String(hkg * 10);
      prompt = dstr(hkg) + " kg을 g으로 바꾸면 몇 g입니까? (숫자만 쓰시오.)";
      steps = [
        "1 kg = 1000 g이므로 1000을 곱합니다.",
        dstr(hkg) + " × 1000 = " + (hkg * 10) + " g입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: ans,
      hint: "1 m = 100 cm, 1 kg = 1000 g을 이용하여 단위를 바꾼 뒤 계산합니다.",
      steps: steps
    };
  }

  /* ------------------------ 소수 · 3단계 (응용) ------------------------ */

  function decL3UnitAddSub(rng) {
    var kind = randInt(rng, 1, 4);
    var prompt, ansH, ans, steps;
    if (kind === 1) {
      var hm = decHundredths(rng, 1, 4);
      var cm = randInt(rng, 10, 95);
      ansH = hm + cm;
      ans = dstr(ansH);
      prompt = dstr(hm) + " m + " + cm + " cm는 몇 m입니까? (숫자만 쓰시오.)";
      steps = [
        cm + " cm = " + dstr(cm) + " m입니다.",
        dstr(hm) + " m + " + dstr(cm) + " m = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      var hm2 = decHundredths(rng, 2, 6);
      var cm2 = randInt(rng, 10, 95);
      if (hm2 <= cm2) cm2 = Math.max(5, hm2 - randInt(rng, 5, 25));
      ansH = hm2 - cm2;
      if (ansH <= 0) return decL3UnitAddSub(rng);
      ans = dstr(ansH);
      prompt = dstr(hm2) + " m − " + cm2 + " cm는 몇 m입니까? (숫자만 쓰시오.)";
      steps = [
        cm2 + " cm = " + dstr(cm2) + " m입니다.",
        dstr(hm2) + " m − " + dstr(cm2) + " m = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 3) {
      var hkg = decHundredths(rng, 0, 4);
      var g = randInt(rng, 10, 95) * 10;
      ansH = hkg + g / 10;
      ans = dstr(ansH);
      prompt = dstr(hkg) + " kg + " + fmtComma(g) + " g은 몇 kg입니까? (숫자만 쓰시오.)";
      steps = [
        fmtComma(g) + " g = " + dstr(g / 10) + " kg입니다.",
        dstr(hkg) + " kg + " + dstr(g / 10) + " kg = " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      var hkg2 = decHundredths(rng, 2, 6);
      var g2 = randInt(rng, 10, 95) * 10;
      ansH = hkg2 - g2 / 10;
      if (ansH <= 0) return decL3UnitAddSub(rng);
      ans = dstr(ansH);
      prompt = dstr(hkg2) + " kg − " + fmtComma(g2) + " g은 몇 kg입니까? (숫자만 쓰시오.)";
      steps = [
        fmtComma(g2) + " g = " + dstr(g2 / 10) + " kg입니다.",
        dstr(hkg2) + " kg − " + dstr(g2 / 10) + " kg = " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: ans,
      hint: "단위가 다르면 한 단위로 바꾼 뒤 소수의 덧셈이나 뺄셈을 합니다.",
      steps: steps
    };
  }

  function decL3WordReal(rng) {
    var kind = randInt(rng, 1, 6);
    var a, b, ansH, prompt, steps, unit;
    if (kind === 1) {
      a = decHundredths(rng, 1, 5); b = decTenths(rng, 0, 4);
      ansH = a + b; unit = "L";
      prompt = "물통에 물이 " + dstr(a) + " L 들어 있습니다. " + dstr(b) + " L를 더 부으면 모두 몇 L입니까?";
      steps = ["소수점을 맞추어 더합니다: " + dstr(a) + " + " + dstr(b), "계산하면 " + dstr(ansH) + " L입니다.", "정답 및 검산: " + dstr(ansH) + " L"];
    } else if (kind === 2) {
      a = decHundredths(rng, 1, 4); b = decTenths(rng, 0, 3);
      ansH = a + b; unit = "m";
      prompt = "리본 " + dstr(a) + " m와 " + dstr(b) + " m를 이어 붙였습니다. 이어 붙인 리본은 모두 몇 m입니까?";
      steps = ["두 길이를 더합니다: " + dstr(a) + " + " + dstr(b), "소수점을 맞추어 계산하면 " + dstr(ansH) + " m입니다.", "정답 및 검산: " + dstr(ansH) + " m"];
    } else if (kind === 3) {
      a = decTenths(rng, 1, 4); b = decHundredths(rng, 0, 3);
      ansH = a + b; unit = "kg";
      prompt = "가방의 무게는 " + dstr(a) + " kg이고, 책의 무게는 " + dstr(b) + " kg입니다. 가방과 책을 합한 무게는 모두 몇 kg입니까?";
      steps = ["두 무게를 더합니다: " + dstr(a) + " + " + dstr(b), "소수점을 맞추어 계산하면 " + dstr(ansH) + " kg입니다.", "정답 및 검산: " + dstr(ansH) + " kg"];
    } else if (kind === 4) {
      a = decHundredths(rng, 3, 7); b = decTenths(rng, 0, 2);
      if (b >= a) b = decTenths(rng, 0, 1);
      ansH = a - b; unit = "L";
      prompt = "수조에 물이 " + dstr(a) + " L 있었는데 " + dstr(b) + " L를 사용했습니다. 남은 물은 몇 L입니까?";
      steps = ["처음 물에서 사용한 물을 뺍니다: " + dstr(a) + " − " + dstr(b), "소수점을 맞추어 계산하면 " + dstr(ansH) + " L입니다.", "정답 및 검산: " + dstr(ansH) + " L"];
    } else if (kind === 5) {
      a = decHundredths(rng, 1, 3); b = decTenths(rng, 0, 2);
      ansH = a + b; unit = "km";
      prompt = "아침에 " + dstr(a) + " km를 걷고 저녁에 " + dstr(b) + " km를 더 걸었습니다. 오늘 걸은 거리는 모두 몇 km입니까?";
      steps = ["아침과 저녁에 걸은 거리를 더합니다: " + dstr(a) + " + " + dstr(b), "계산하면 " + dstr(ansH) + " km입니다.", "정답 및 검산: " + dstr(ansH) + " km"];
    } else {
      a = decHundredths(rng, 3, 6); b = decTenths(rng, 0, 2);
      ansH = a - b; unit = "L";
      prompt = "우유 " + dstr(a) + " L 중에서 " + dstr(b) + " L를 마셨습니다. 남은 우유는 몇 L입니까?";
      steps = ["전체 우유에서 마신 양을 뺍니다: " + dstr(a) + " − " + dstr(b), "계산하면 " + dstr(ansH) + " L입니다.", "정답 및 검산: " + dstr(ansH) + " L"];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: dstr(ansH),
      hint: "소수점의 자리를 맞추어 주어진 양을 더하거나 빼고, 단위를 확인합니다.",
      steps: steps
    };
  }

  function decL3TwoStep(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var a = decHundredths(rng, 0, 8);
      var b = decHundredths(rng, 0, 8);
      var c = decHundredths(rng, 0, 5);
      var add = rng() < 0.6;
      var res = add ? a + b - c : a - b + c;
      if (res <= 0 || res % 100 === 0) continue;
      var expr = add ? dstr(a) + " + " + dstr(b) + " − " + dstr(c) : dstr(a) + " − " + dstr(b) + " + " + dstr(c);
      var mid = add ? a + b : a - b;
      if (mid <= 0) continue;
      return {
        prompt: expr + "의 값은 얼마입니까?",
        inputType: "text",
        answer: dstr(res),
        hint: "덧셈과 뺄셈이 섞여 있으면 앞에서부터 차례로 계산합니다.",
        steps: [
          add ? dstr(a) + " + " + dstr(b) + " = " + dstr(mid) + "입니다." : dstr(a) + " − " + dstr(b) + " = " + dstr(mid) + "입니다.",
          "그 값에서 " + (add ? decJosa(dstr(c), "을", "를") + " 빼면 " : decJosa(dstr(c), "을", "를") + " 더하면 ") + dstr(res) + "입니다.",
          "정답 및 검산: " + dstr(res)
        ]
      };
    }
    throw new Error("decL3TwoStep generation failed");
  }

  function decL3Inverse(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var a = decHundredths(rng, 1, 5);
      var b = decHundredths(rng, 0, 3);
      var isAdd = rng() < 0.5;
      var shown, ansH, prompt, steps;
      if (isAdd) {
        // 어떤 수 + a = shown
        shown = a + b;
        if (shown % 100 === 0) continue;
        ansH = b;
        prompt = "어떤 수에 " + decJosa(dstr(a), "을", "를") + " 더했더니 " + decJosa(dstr(shown), "이", "가") + " 되었습니다. 어떤 수는 얼마입니까?";
        steps = [
          "어떤 수 = " + dstr(shown) + " − " + dstr(a) + "입니다.",
          "소수점을 맞추어 빼면 " + dstr(b) + "입니다.",
          "정답 및 검산: " + dstr(b)
        ];
        if (ansH === a || ansH === shown) continue;
      } else {
        shown = b + a;
        if (shown % 100 === 0) continue;
        ansH = shown;
        prompt = "어떤 수에서 " + decJosa(dstr(a), "을", "를") + " 뺐더니 " + decJosa(dstr(b), "이", "가") + " 되었습니다. 어떤 수는 얼마입니까?";
        steps = [
          "어떤 수 = " + dstr(b) + " + " + dstr(a) + "입니다.",
          "소수점을 맞추어 더하면 " + dstr(shown) + "입니다.",
          "정답 및 검산: " + dstr(shown)
        ];
        if (ansH === a || ansH === b) continue;
      }
      return {
        prompt: prompt,
        inputType: "text",
        answer: dstr(ansH),
        hint: "거꾸로 생각하여 더한 수는 빼고, 뺀 수는 더하여 처음 수를 구합니다.",
        steps: steps
      };
    }
    throw new Error("decL3Inverse generation failed");
  }

  function decL3CompareWord(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var isLength = rng() < 0.5;
      var wantMax = rng() < 0.5;
      var baseVals = [], seen = {};
      var guard = 0;
      while (baseVals.length < 4 && guard < 300) {
        guard++;
        var v = isLength ? randInt(rng, 45, 260) : randInt(rng, 40, 480) * 10;
        if (!seen[String(v)]) { seen[String(v)] = true; baseVals.push(v); }
      }
      var labels = baseVals.map(function (v) {
        if (isLength) {
          return rng() < 0.5 ? v + " cm" : dstr(v) + " m";
        } else {
          return rng() < 0.5 ? fmtComma(v) + " g" : dstr(v / 10) + " kg";
        }
      });
      // 같은 값은 서로 다른 단위 표기로 하나의 값만 가지므로 라벨도 모두 다르다
      var bestIdx = 0;
      for (var i = 1; i < 4; i++) {
        if (wantMax ? baseVals[i] > baseVals[bestIdx] : baseVals[i] < baseVals[bestIdx]) bestIdx = i;
      }
      var ans = labels[bestIdx];
      var labelSeen = {}, labelDup = false;
      for (var li = 0; li < labels.length; li++) {
        if (labelSeen[labels[li]]) { labelDup = true; break; }
        labelSeen[labels[li]] = true;
      }
      if (labelDup) continue;
      var ch = buildChoice(rng, ans, labels);
      var adj = isLength ? (wantMax ? "긴" : "짧은") : (wantMax ? "무거운" : "가벼운");
      var question = isLength ? "다음 중에서 길이가 가장 " + adj + " 것은 어느 것입니까?" : "다음 중에서 가장 " + adj + " 것은 어느 것입니까?";
      return {
        prompt: question + "\n" + labels.join(", "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "단위가 다르면 같은 단위로 바꾸어 수를 비교합니다. 1 m = 100 cm, 1 kg = 1000 g입니다.",
        steps: [
          isLength ? "모두 cm로 바꾸면 " + baseVals.join(" cm, ") + " cm입니다." : "모두 g으로 바꾸면 " + baseVals.map(fmtComma).join(" g, ") + " g입니다.",
          "가장 " + (wantMax ? "큰" : "작은") + " 값은 " + (isLength ? baseVals[bestIdx] + " cm" : fmtComma(baseVals[bestIdx]) + " g") + "이므로 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL3CompareWord generation failed");
  }

  /* ------------------------ 소수 · 4단계 (심화) ------------------------ */

  function decL4ComplexWord(rng) {
    var kind = randInt(rng, 1, 4);
    var prompt, ansH, steps, unit;
    if (kind === 1) {
      var X = randInt(rng, 3, 9);
      var A = decHundredths(rng, 0, X - 1);
      var B = decHundredths(rng, 0, 2);
      ansH = X * 100 - A + B;
      unit = "L";
      prompt = "물 " + X + " L에서 " + dstr(A) + " L를 마시고, " + dstr(B) + " L를 다시 부었습니다. 지금 물은 몇 L입니까?";
      steps = [
        "마시고 남은 물은 " + X + " − " + dstr(A) + " = " + dstr(X * 100 - A) + " L입니다.",
        "다시 부은 물을 더하면 " + dstr(X * 100 - A) + " + " + dstr(B) + " = " + dstr(ansH) + " L입니다.",
        "정답 및 검산: " + dstr(ansH) + " L"
      ];
    } else if (kind === 2) {
      var p = decHundredths(rng, 0, 3), q = decHundredths(rng, 0, 2), r = decHundredths(rng, 0, 2);
      ansH = p + q + r; unit = "kg";
      prompt = "가방에 책 " + dstr(p) + " kg, 공책 " + dstr(q) + " kg, 필통 " + dstr(r) + " kg을 넣었습니다. 가방에 넣은 물건의 무게는 모두 몇 kg입니까?";
      steps = [
        "책과 공책의 무게를 더하면 " + dstr(p) + " + " + dstr(q) + " = " + dstr(p + q) + " kg입니다.",
        "필통의 무게를 더하면 " + dstr(p + q) + " + " + dstr(r) + " = " + dstr(ansH) + " kg입니다.",
        "정답 및 검산: " + dstr(ansH) + " kg"
      ];
    } else if (kind === 3) {
      var R = randInt(rng, 4, 9);
      var C = decHundredths(rng, 0, 2);
      var D = decHundredths(rng, 0, 1);
      ansH = R * 100 - C - D;
      unit = "m";
      prompt = "리본이 " + R + " m 있습니다. 그중 " + dstr(C) + " m를 사용하고, 다시 " + dstr(D) + " m를 더 사용했습니다. 남은 리본은 몇 m입니까?";
      steps = [
        "처음 사용하고 남은 리본은 " + R + " − " + dstr(C) + " = " + dstr(R * 100 - C) + " m입니다.",
        "더 사용한 만큼 빼면 " + dstr(R * 100 - C) + " − " + dstr(D) + " = " + dstr(ansH) + " m입니다.",
        "정답 및 검산: " + dstr(ansH) + " m"
      ];
    } else {
      var M = randInt(rng, 3, 8);
      var E = decHundredths(rng, 0, M - 1);
      var F = decHundredths(rng, 0, 2);
      ansH = M * 100 - E + F; unit = "L";
      prompt = "우유 " + M + " L가 있습니다. 아침에 " + dstr(E) + " L를 마시고 오후에 " + dstr(F) + " L를 더 샀습니다. 지금 우유는 몇 L입니까?";
      steps = [
        "아침에 마시고 남은 우유는 " + M + " − " + dstr(E) + " = " + dstr(M * 100 - E) + " L입니다.",
        "오후에 산 우유를 더하면 " + dstr(M * 100 - E) + " + " + dstr(F) + " = " + dstr(ansH) + " L입니다.",
        "정답 및 검산: " + dstr(ansH) + " L"
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: dstr(ansH),
      hint: "문제를 두 단계로 나누어 먼저 바뀐 양을 구하고, 그다음 더하거나 뺄 양을 처리합니다.",
      steps: steps
    };
  }

  function decL4ErrorReverse(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var b = decHundredths(rng, 0, 3);
      var r = decHundredths(rng, 0, 5);
      if (rng() < 0.5) {
        var x = r + b;
        var ans = x + b;
        if (ans % 100 === 0) continue;
        var prompt = "어떤 수에 " + decJosa(dstr(b), "을", "를") + " 더해야 할 것을 잘못하여 뺐더니 " + decJosa(dstr(r), "이", "가") + " 되었습니다. 바르게 계산한 결과는 얼마입니까?";
        if (ans === b || ans === r || ans === x) continue;
        return {
          prompt: prompt,
          inputType: "text",
          answer: dstr(ans),
          hint: "잘못 계산한 결과에서 거꾸로 어떤 수를 먼저 구한 뒤, 바른 계산을 다시 합니다.",
          steps: [
            "어떤 수는 " + dstr(r) + " + " + dstr(b) + " = " + dstr(x) + "입니다.",
            "바르게 계산하면 " + dstr(x) + " + " + dstr(b) + " = " + dstr(ans) + "입니다.",
            "정답 및 검산: " + dstr(ans)
          ]
        };
      } else {
        var w = randInt(rng, 1, 3);
        var result = w * 100 + r;
        var x2 = result - b;
        var ans2 = x2 - b;
        if (x2 <= 0 || ans2 <= 0 || ans2 % 100 === 0) continue;
        if (ans2 === b || ans2 === r || ans2 === result || ans2 === x2) continue;
        return {
          prompt: "어떤 수에서 " + decJosa(dstr(b), "을", "를") + " 빼야 할 것을 잘못하여 더했더니 " + decJosa(dstr(result), "이", "가") + " 되었습니다. 바르게 계산한 결과는 얼마입니까?",
          inputType: "text",
          answer: dstr(ans2),
          hint: "잘못 계산한 결과에서 거꾸로 어떤 수를 먼저 구한 뒤, 바른 계산을 다시 합니다.",
          steps: [
            "어떤 수는 " + dstr(result) + " − " + dstr(b) + " = " + dstr(x2) + "입니다.",
            "바르게 계산하면 " + dstr(x2) + " − " + dstr(b) + " = " + dstr(ans2) + "입니다.",
            "정답 및 검산: " + dstr(ans2)
          ]
        };
      }
    }
    throw new Error("decL4ErrorReverse generation failed");
  }

  function decL4UnitComplex(rng) {
    var kind = randInt(rng, 1, 4);
    var prompt, ansH, ans, steps;
    if (kind === 1) {
      var a = randInt(rng, 1, 5), bcm = randInt(rng, 5, 95);
      var hm = decHundredths(rng, 0, 4);
      ansH = a * 100 + bcm + hm;
      ans = dstr(ansH);
      prompt = a + " m " + bcm + " cm + " + dstr(hm) + " m는 몇 m입니까? (숫자만 쓰시오.)";
      steps = [
        a + " m " + bcm + " cm = " + dstr(a * 100 + bcm) + " m입니다.",
        dstr(a * 100 + bcm) + " m + " + dstr(hm) + " m = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      var hm2 = decHundredths(rng, 5, 9);
      var a2 = randInt(rng, 1, Math.max(1, Math.floor(hm2 / 100) - 1));
      var bcm2 = randInt(rng, 5, 95);
      ansH = hm2 - (a2 * 100 + bcm2);
      if (ansH <= 0) return decL4UnitComplex(rng);
      ans = dstr(ansH);
      prompt = dstr(hm2) + " m − " + a2 + " m " + bcm2 + " cm는 몇 m입니까? (숫자만 쓰시오.)";
      steps = [
        a2 + " m " + bcm2 + " cm = " + dstr(a2 * 100 + bcm2) + " m입니다.",
        dstr(hm2) + " m − " + dstr(a2 * 100 + bcm2) + " m = " + ans + " m입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 3) {
      var ak = randInt(rng, 2, 8), bg = randInt(rng, 5, 95) * 10;
      var hk = decHundredths(rng, 0, 3);
      ansH = ak * 100 + bg / 10 - hk;
      if (ansH <= 0) return decL4UnitComplex(rng);
      ans = dstr(ansH);
      prompt = ak + " kg " + bg + " g − " + dstr(hk) + " kg는 몇 kg입니까? (숫자만 쓰시오.)";
      steps = [
        ak + " kg " + bg + " g = " + dstr(ak * 100 + bg / 10) + " kg입니다.",
        dstr(ak * 100 + bg / 10) + " kg − " + dstr(hk) + " kg = " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      var hk2 = decHundredths(rng, 0, 4);
      var ak2 = randInt(rng, 1, 5), bg2 = randInt(rng, 5, 95) * 10;
      ansH = hk2 + ak2 * 100 + bg2 / 10;
      ans = dstr(ansH);
      prompt = dstr(hk2) + " kg + " + ak2 + " kg " + bg2 + " g은 몇 kg입니까? (숫자만 쓰시오.)";
      steps = [
        ak2 + " kg " + bg2 + " g = " + dstr(ak2 * 100 + bg2 / 10) + " kg입니다.",
        dstr(hk2) + " kg + " + dstr(ak2 * 100 + bg2 / 10) + " kg = " + ans + " kg입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: ans,
      hint: "단위가 섞인 수는 같은 단위로 바꾼 뒤 소수의 덧셈이나 뺄셈을 합니다.",
      steps: steps
    };
  }

  function decL4Between(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var c = randInt(rng, 15, 85); // tenths (1.5 ~ 8.5)
      var dl = randInt(rng, 1, 3), du = randInt(rng, 1, 3);
      var L = c - dl, U = c + du;
      if (L < 1) continue;
      var out = U + randInt(rng, 1, 4);
      var vals = [c, L, U, out];
      var strings = vals.map(function (v) { return dstr(v * 10); });
      var uniq = {};
      var allDistinct = strings.every(function (s) { if (uniq[s]) return false; uniq[s] = true; return true; });
      if (!allDistinct) continue;
      var ans = dstr(c * 10);
      var list = shuffle(rng, strings);
      var ch = buildChoice(rng, ans, list);
      return {
        prompt: "다음 중 " + dstr(L * 10) + "보다 크고 " + dstr(U * 10) + "보다 작은 수는 어느 것입니까?\n" + list.join(", "),
        inputType: "choice",
        choices: ch.choices,
        answer: ch.answer,
        hint: "두 기준 수와 소수 첫째 자리 숫자를 비교하여 사이에 있는 수를 찾습니다.",
        steps: [
          "찾는 수는 " + dstr(L * 10) + "보다 크고 " + dstr(U * 10) + "보다 작아야 합니다.",
          "보기 중 두 조건을 모두 만족하는 수는 " + ans + "입니다.",
          "정답 및 검산: " + ans
        ]
      };
    }
    throw new Error("decL4Between generation failed");
  }

  function decL4ThreeTerms(rng) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var a = decHundredths(rng, 1, 9);
      var b = decHundredths(rng, 0, 5);
      var c = decHundredths(rng, 0, 5);
      var res = a + b - c;
      if (res <= 0 || res % 100 === 0) continue;
      return {
        prompt: "식을 계산한 값은 얼마입니까?\n" + dstr(a) + " + " + dstr(b) + " − " + dstr(c),
        inputType: "text",
        answer: dstr(res),
        hint: "앞의 두 수를 먼저 더한 뒤 뒤의 수를 빼거나, 덧셈과 뺄셈을 차례로 계산합니다.",
        steps: [
          dstr(a) + " + " + dstr(b) + " = " + dstr(a + b) + "입니다.",
          dstr(a + b) + " − " + dstr(c) + " = " + dstr(res) + "입니다.",
          "정답 및 검산: " + dstr(res)
        ]
      };
    }
    throw new Error("decL4ThreeTerms generation failed");
  }

  reg("decimals", 1, [
    { fn: decL1AddTenths, n: 6 },
    { fn: decL1SubTenths, n: 5 },
    { fn: decL1Compare, n: 5 },
    { fn: decL1UnitBasic, n: 5 },
    { fn: decL1FillBlank, n: 4 }
  ]);
  reg("decimals", 2, [
    { fn: decL2AddHundredths, n: 6 },
    { fn: decL2SubHundredths, n: 6 },
    { fn: decL2MixedDigits, n: 5 },
    { fn: decL2Order, n: 4 },
    { fn: decL2UnitL2, n: 4 }
  ]);
  reg("decimals", 3, [
    { fn: decL3UnitAddSub, n: 6 },
    { fn: decL3WordReal, n: 7 },
    { fn: decL3TwoStep, n: 4 },
    { fn: decL3Inverse, n: 4 },
    { fn: decL3CompareWord, n: 4 }
  ]);
  reg("decimals", 4, [
    { fn: decL4ComplexWord, n: 7 },
    { fn: decL4ErrorReverse, n: 5 },
    { fn: decL4UnitComplex, n: 5 },
    { fn: decL4Between, n: 5 },
    { fn: decL4ThreeTerms, n: 3 }
  ]);

  /* ======================================================================
     단원 5. 규칙 찾기 (patterns) — 4단계 × 25문제 = 100문제
     ====================================================================== */

  function posVals(arr) {
    return arr.filter(function (v) { return typeof v === "number" && isFinite(v) && v > 0; });
  }

  /* ------------------------ 규칙 · 1단계 (초급) ------------------------ */

  function patL1Add(rng) {
    var a = randInt(rng, 1, 30);
    var d = randInt(rng, 2, 9);
    var seq = [a, a + d, a + 2 * d, a + 3 * d];
    var ans = a + 4 * d;
    return {
      prompt: "수가 규칙적으로 변하고 있습니다. " + seq.join(", ") + ", □에서 □에 알맞은 수는 얼마입니까?",
      inputType: "text",
      answer: String(ans),
      hint: "이웃한 두 수의 차이가 얼마인지 먼저 찾습니다.",
      steps: [
        "이웃한 두 수의 차를 구하면 " + (seq[1] - seq[0]) + "씩 커집니다.",
        "마지막 수 " + seq[3] + "에 " + josaNum(d, "을", "를") + " 더하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL1Times(rng) {
    var a = randInt(rng, 2, 5);
    var r = pick(rng, [2, 3]);
    var seq = [a, a * r, a * r * r, a * r * r * r];
    var ans = a * r * r * r * r;
    return {
      prompt: "수가 규칙적으로 변하고 있습니다. " + seq.join(", ") + ", □에서 □에 알맞은 수는 얼마입니까?",
      inputType: "text",
      answer: String(ans),
      hint: "이웃한 두 수가 몇 배씩 커지는지 찾아봅니다.",
      steps: [
        "앞의 수에 " + josaNum(r, "을", "를") + " 곱하면 다음 수가 됩니다: " + seq[0] + " × " + r + " = " + seq[1] + ".",
        "마지막 수 " + seq[3] + "에 " + josaNum(r, "을", "를") + " 곱하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL1Calc(rng) {
    var m = randInt(rng, 3, 9);
    var k = randInt(rng, 6, 9);
    var ans = m * k;
    var cands = posVals([ans + m, ans - m, ans + 1, ans - 1, ans + 10, m * (k + 1)]);
    var ch = buildChoice(rng, String(ans), cands.map(String));
    return {
      prompt: "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n" + m + " × 1 = " + m + ", " + m + " × 2 = " + (m * 2) + ", " + m + " × 3 = " + (m * 3) + ", … , " + m + " × " + k + " = □",
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "곱하는 수가 1씩 커지면 곱한 결과가 얼마씩 커지는지 살펴봅니다.",
      steps: [
        "규칙은 " + m + "에 1, 2, 3, …을 차례로 곱하는 것입니다.",
        m + " × " + k + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL1Tile(rng) {
    var kind = randInt(rng, 1, 2);
    var n = randInt(rng, 4, 10);
    var ans, prompt, first, step;
    if (kind === 1) {
      step = 3; first = 4;
      ans = first + step * (n - 1);
      prompt = "성냥개비로 정사각형을 한 줄로 이어 붙여 도형을 만듭니다. 첫째 도형에는 4개, 둘째 도형에는 7개, 셋째 도형에는 10개의 성냥개비가 필요합니다. " + n + "번째 도형에는 성냥개비가 몇 개 필요합니까?";
    } else {
      step = 2; first = 3;
      ans = first + step * (n - 1);
      prompt = "성냥개비로 삼각형을 한 줄로 이어 붙여 도형을 만듭니다. 첫째 도형에는 3개, 둘째 도형에는 5개, 셋째 도형에는 7개의 성냥개비가 필요합니다. " + n + "번째 도형에는 성냥개비가 몇 개 필요합니까?";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "도형이 하나 늘어날 때마다 성냥개비가 몇 개씩 늘어나는지 찾습니다.",
      steps: [
        "이웃한 도형의 성냥개비 수의 차는 " + step + "개씩입니다.",
        "첫째 도형에서 (" + n + " − 1)번 늘어나므로 " + first + " + " + step + " × " + (n - 1) + " = " + ans + "개입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL1BlankMid(rng) {
    var a = randInt(rng, 1, 24);
    var d = randInt(rng, 2, 9);
    var seq = [a, a + d, "□", a + 3 * d, a + 4 * d];
    var ans = a + 2 * d;
    return {
      prompt: "다음 수 배열에서 □에 알맞은 수는 얼마입니까?\n" + seq.join(", "),
      inputType: "text",
      answer: String(ans),
      hint: "앞뒤에 있는 수들의 차이를 보고 규칙을 찾습니다.",
      steps: [
        "수들이 " + d + "씩 커지는 규칙입니다.",
        a + d + "에 " + josaNum(d, "을", "를") + " 더하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  /* ------------------------ 규칙 · 2단계 (중급) ------------------------ */

  function patL2Arith(rng) {
    var increase = rng() < 0.5;
    var d = randInt(rng, 12, 60);
    var a;
    if (increase) a = randInt(rng, 120, 700);
    else a = randInt(rng, d * 4 + 60, 980);
    var terms = [];
    for (var i = 0; i < 5; i++) terms.push(increase ? a + i * d : a - i * d);
    var blank = randInt(rng, 2, 4);
    var ans = terms[blank];
    var shown = terms.map(function (v, ix) { return ix === blank ? "□" : String(v); });
    return {
      prompt: "다음 수 배열에서 □에 알맞은 수는 얼마입니까?\n" + shown.join(", "),
      inputType: "text",
      answer: String(ans),
      hint: "이웃한 두 수의 차이를 구해 어떤 규칙으로 변하는지 찾습니다.",
      steps: [
        "이웃한 두 수의 차는 " + d + "입니다. 수가 " + (increase ? "커지므로 더하는" : "작아지므로 빼는") + " 규칙입니다.",
        "□의 앞 수에서 " + d + "만큼 " + (increase ? "더하거나" : "빼거나") + " 거꾸로 계산하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL2Table(rng) {
    var m = randInt(rng, 2, 6);
    var b = randInt(rng, 1, 9);
    var p = randInt(rng, 5, 9);
    var ans = m * p + b;
    var cands = posVals([ans + m, ans - m, ans + 1, ans - 1, m * p, ans + b]);
    var ch = buildChoice(rng, String(ans), cands.map(String));
    return {
      prompt: "표는 어떤 규칙으로 수가 변하는 모습을 나타낸 것입니다.\n1 → " + (m + b) + ", 2 → " + (2 * m + b) + ", 3 → " + (3 * m + b) + "\n" + p + " → □일 때, □에 알맞은 수는?",
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "왼쪽 수가 1 커질 때 오른쪽 수가 얼마씩 커지는지 찾고, 규칙을 식으로 생각해 봅니다.",
      steps: [
        "왼쪽 수가 1씩 커질 때 오른쪽 수는 " + m + "씩 커집니다. (왼쪽 수) × " + m + " + " + b + "의 규칙입니다.",
        p + " × " + m + " + " + b + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL2Shapes(rng) {
    var kind = randInt(rng, 1, 2);
    var n, ans, prompt;
    if (kind === 1) {
      n = randInt(rng, 5, 9);
      ans = n * (n + 1) / 2;
      prompt = "동그라미를 첫째 줄에 1개, 둘째 줄에 2개, 셋째 줄에 3개씩 놓아 삼각형 모양을 만듭니다. " + n + "번째 줄까지 사용한 동그라미는 모두 몇 개입니까?";
    } else {
      n = randInt(rng, 4, 9);
      ans = n * n;
      prompt = "한 변에 1개, 2개, 3개씩 점을 놓아 점점 큰 정사각형 모양을 만듭니다. 한 변에 " + n + "개를 놓은 정사각형에는 점이 모두 몇 개입니까?";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "첫째, 둘째, 셋째 모양의 개수를 세어 규칙을 찾은 뒤 식으로 나타내 봅니다.",
      steps: [
        kind === 1 ? "1 + 2 + 3 + … + " + n + "의 값을 계산합니다." : "한 변에 " + n + "개씩 " + n + "줄이므로 " + n + " × " + n + "의 값을 계산합니다.",
        kind === 1 ? "1부터 " + n + "까지의 합은 " + ans + "입니다." : n + " × " + n + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL2BlankTwo(rng) {
    var a = randInt(rng, 20, 80);
    var d = randInt(rng, 3, 9);
    var terms = [];
    for (var i = 0; i < 6; i++) terms.push(a + i * d);
    var b1 = 2, b2 = 4;
    var ans = terms[b1] + terms[b2];
    var shown = terms.map(function (v, ix) { return (ix === b1 || ix === b2) ? "□" : String(v); });
    return {
      prompt: "다음 수 배열에서 □ 두 곳에 들어갈 수의 합은 얼마입니까?\n" + shown.join(", "),
      inputType: "text",
      answer: String(ans),
      hint: "두 수의 차를 먼저 구한 뒤, 각 빈칸에 들어갈 수를 하나씩 찾습니다.",
      steps: [
        "이웃한 두 수의 차는 " + d + "입니다.",
        "두 빈칸에 들어갈 수는 " + josaNum(terms[b1], "과", "와") + " " + terms[b2] + "입니다.",
        "정답 및 검산: " + terms[b1] + " + " + terms[b2] + " = " + ans
      ]
    };
  }

  function patL2Rule(rng) {
    var isMul = rng() < 0.35;
    var seq, correct, wrongs, kindDesc;
    if (isMul) {
      var a = randInt(rng, 2, 4), r = pick(rng, [2, 3]);
      seq = [a, a * r, a * r * r, a * r * r * r];
      correct = "앞의 수에 " + josaNum(r, "을", "를") + " 곱합니다.";
      wrongs = ["앞의 수에 " + josaNum(r, "을", "를") + " 더합니다.", "앞의 수에서 " + josaNum(r, "을", "를") + " 뺍니다.", "앞의 수에 " + josaNum(r + 1, "을", "를") + " 곱합니다.", "앞의 수에 " + josaNum(r + 2, "을", "를") + " 더합니다."];
    } else {
      var s = randInt(rng, 3, 9);
      var up = rng() < 0.6;
      var base = up ? randInt(rng, 4, 20) : randInt(rng, 30, 60);
      seq = [base];
      for (var i = 1; i < 4; i++) seq.push(up ? base + i * s : base - i * s);
      correct = up ? "앞의 수에 " + josaNum(s, "을", "를") + " 더합니다." : "앞의 수에서 " + josaNum(s, "을", "를") + " 뺍니다.";
      wrongs = [
        up ? "앞의 수에서 " + josaNum(s, "을", "를") + " 뺍니다." : "앞의 수에 " + josaNum(s, "을", "를") + " 더합니다.",
        "앞의 수에 " + josaNum(s + 1, "을", "를") + " 더합니다.",
        "앞의 수에서 " + josaNum(s + 1, "을", "를") + " 뺍니다.",
        "앞의 수에 " + josaNum(s, "을", "를") + " 곱합니다."
      ];
    }
    var ch = buildChoice(rng, correct, wrongs);
    return {
      prompt: "수 배열 " + seq.join(", ") + "의 규칙으로 알맞은 것은?",
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "이웃한 두 수 사이의 차이나 배수를 확인해 봅니다.",
      steps: [
        "이웃한 두 수가 어떻게 변하는지 확인합니다.",
        "그 규칙을 말로 나타내면 \"" + correct + "\"입니다.",
        "정답 및 검산: " + correct
      ]
    };
  }

  /* ------------------------ 규칙 · 3단계 (응용) ------------------------ */

  function patL3Nth(rng) {
    var a = randInt(rng, 1, 30);
    var d = randInt(rng, 3, 12);
    var n = randInt(rng, 11, 30);
    var seq = [a, a + d, a + 2 * d, a + 3 * d];
    var ans = a + (n - 1) * d;
    return {
      prompt: "수가 " + d + "씩 커지는 규칙이 있습니다. " + seq.join(", ") + ", …일 때, " + n + "번째 수는 얼마입니까?",
      inputType: "text",
      answer: String(ans),
      hint: "첫째 수에서 몇 번 차이를 더해야 n번째 수가 되는지 생각합니다.",
      steps: [
        "첫째 수는 " + a + "이고, " + n + "번째 수는 첫째 수에서 " + josaNum(d, "을", "를") + " (" + n + " − 1)번 더한 수입니다.",
        a + " + " + d + " × " + (n - 1) + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL3ShapeNth(rng) {
    var kind = randInt(rng, 1, 3);
    var n = randInt(rng, 10, 25);
    var ans, prompt, formula;
    if (kind === 1) {
      ans = 3 * n + 1;
      prompt = "성냥개비로 정사각형을 한 줄로 이어 붙입니다. 첫째 도형에 4개, 둘째 도형에 7개, 셋째 도형에 10개가 필요합니다. " + n + "번째 도형에는 성냥개비가 몇 개 필요합니까?";
      formula = "3 × " + n + " + 1";
    } else if (kind === 2) {
      ans = 2 * n + 1;
      prompt = "성냥개비로 삼각형을 한 줄로 이어 붙입니다. 첫째 도형에 3개, 둘째 도형에 5개, 셋째 도형에 7개가 필요합니다. " + n + "번째 도형에는 성냥개비가 몇 개 필요합니까?";
      formula = "2 × " + n + " + 1";
    } else {
      ans = 2 * n + 2;
      prompt = "한 변의 길이가 1 cm인 정사각형을 한 줄로 " + n + "개 이어 붙여 직사각형을 만들었습니다. 이 직사각형의 둘레는 몇 cm입니까?";
      formula = "2 × (" + n + " + 1)";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "도형이 하나 늘어날 때마다 늘어나는 개수의 규칙을 식으로 나타내어 계산합니다.",
      steps: [
        "도형의 수가 1씩 늘어날 때마다 필요한 양이 일정하게 늘어나는 규칙을 찾습니다.",
        "n번째 값을 구하는 식에 " + josaNum(n, "을", "를") + " 넣으면 " + formula + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL3Calc(rng) {
    var kind = randInt(rng, 1, 3);
    var ans, prompt, wrongs, intro;
    if (kind === 1) {
      ans = 11111 * 11111;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n11 × 11 = 121, 111 × 111 = 12321, 1111 × 1111 = 1234321, …, 11111 × 11111 = □";
      wrongs = [ans + 100000, ans - 100000, 12345432, 12345654321, ans + 1000000];
      intro = "1이 늘어난 수를 제곱하면 한가운데 숫자까지 차례로 커지고 다시 작아지는 모양이 됩니다.";
    } else if (kind === 2) {
      var n = randInt(rng, 6, 12);
      ans = n * (n + 1) / 2;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n1 + 2 = 3, 1 + 2 + 3 = 6, 1 + 2 + 3 + 4 = 10, …, 1 + 2 + 3 + … + " + n + " = □";
      wrongs = [ans + n, ans - n, n * n, n * (n - 1) / 2, ans + 1];
      intro = "1부터 차례로 더한 합은 (처음 수 + 마지막 수) × (더한 수의 개수) ÷ 2로 구할 수 있습니다.";
    } else {
      var m = randInt(rng, 6, 12);
      ans = m * m;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16, …, 1 + 3 + 5 + … + " + (2 * m - 1) + " = □";
      wrongs = [m * (m + 1) / 2, m * (m - 1) / 2, (m + 1) * (m + 1), ans + m, ans - m];
      intro = "홀수를 첫째부터 차례로 더하면 더한 개수의 제곱이 됩니다.";
    }
    var ch = buildChoice(rng, String(ans), posVals(wrongs).map(String));
    return {
      prompt: prompt,
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: intro,
      steps: [
        "주어진 계산식에서 결과가 어떻게 변하는지 규칙을 찾습니다.",
        "규칙을 이용하여 빈칸의 값을 계산하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL3MissingSum(rng) {
    var a = randInt(rng, 100, 400);
    var d = randInt(rng, 10, 40);
    var terms = [];
    for (var i = 0; i < 6; i++) terms.push(a + i * d);
    var b1 = 2, b2 = 4;
    var ans = terms[b1] + terms[b2];
    var shown = terms.map(function (v, ix) { return (ix === b1 || ix === b2) ? "□" : String(v); });
    return {
      prompt: "다음 수 배열에서 두 빈칸 □에 들어갈 수의 합은 얼마입니까?\n" + shown.join(", "),
      inputType: "text",
      answer: String(ans),
      hint: "수들이 몇씩 커지는지 규칙을 찾은 뒤 두 빈칸의 수를 각각 구합니다.",
      steps: [
        "이웃한 두 수의 차는 " + d + "입니다.",
        "빈칸에 들어갈 수는 " + terms[b1] + ", " + terms[b2] + "입니다.",
        "정답 및 검산: " + terms[b1] + " + " + terms[b2] + " = " + ans
      ]
    };
  }

  function patL3Real(rng) {
    var kind = randInt(rng, 1, 3);
    var n = randInt(rng, 8, 20);
    var base, step, ans, prompt, unit;
    if (kind === 1) {
      base = randInt(rng, 10, 20); step = randInt(rng, 2, 5); ans = base + step * (n - 1);
      unit = "개";
      prompt = "강당의 첫째 줄에는 의자가 " + base + "개 있고, 다음 줄부터는 매 줄 " + step + "개씩 늘어납니다. " + n + "번째 줄에는 의자가 몇 개입니까?";
    } else if (kind === 2) {
      base = randInt(rng, 200, 600); step = randInt(rng, 50, 200); ans = base + step * (n - 1);
      unit = "원";
      prompt = "첫째 날에 " + fmtComma(base) + "원을 저금하고, 매일 전날보다 " + fmtComma(step) + "원씩 더 저금합니다. " + n + "번째 날에는 얼마를 저금합니까?";
    } else {
      base = randInt(rng, 10, 16); step = randInt(rng, 2, 4); ans = base + step * (n - 1);
      unit = "cm";
      prompt = "계단의 첫 번째 칸 높이는 " + base + " cm이고, 다음 칸부터는 매 칸 " + step + " cm씩 높아집니다. " + n + "번째 칸의 높이는 몇 cm입니까?";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "처음 값에서 몇 번 규칙이 적용되는지 생각하여 (n − 1)을 곱합니다.",
      steps: [
        "첫째 값은 " + base + "이고, " + n + "번째 값은 여기에 " + josaNum(step, "을", "를") + " (" + n + " − 1)번 더한 것입니다.",
        base + " + " + step + " × " + (n - 1) + " = " + ans + unit + "입니다.",
        "정답 및 검산: " + ans + unit
      ]
    };
  }

  /* ------------------------ 규칙 · 4단계 (심화) ------------------------ */

  function patL4Complex(rng) {
    var kind = randInt(rng, 1, 3);
    var seq, ans, prompt, steps;
    if (kind === 1) {
      // 차이가 1, 2, 3, 4, … 씩 커지는 수 배열
      var a = randInt(rng, 1, 6);
      seq = [a];
      for (var i = 1; i <= 4; i++) seq.push(seq[seq.length - 1] + i);
      ans = seq[seq.length - 1] + 5;
      prompt = "다음 수 배열의 규칙을 찾아 □에 알맞은 수는 얼마입니까?\n" + seq.join(", ") + ", □";
      steps = [
        "이웃한 두 수의 차는 " + seq.slice(1).map(function (v, ix) { return v - seq[ix]; }).join(", ") + "이고, 그 차가 1씩 커집니다.",
        "다음 차는 5이므로 " + seq[seq.length - 1] + " + 5 = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else if (kind === 2) {
      // 두 수 배열이 번갈아 나오는 규칙
      var a1 = randInt(rng, 1, 9), p = randInt(rng, 2, 6);
      var b1 = randInt(rng, 10, 30), q = randInt(rng, 4, 9);
      var odd = [], even = [];
      for (var j = 0; j < 5; j++) odd.push(a1 + j * p);
      for (var k = 0; k < 5; k++) even.push(b1 + k * q);
      var showCount = 7 + (rng() < 0.5 ? 0 : 1);
      var inter = [];
      for (var t = 0; t < showCount; t++) inter.push(t % 2 === 0 ? odd[Math.floor(t / 2)] : even[Math.floor(t / 2)]);
      ans = showCount % 2 === 0 ? odd[Math.floor(showCount / 2)] : even[Math.floor(showCount / 2)];
      prompt = "다음 수 배열의 규칙을 찾아 □에 알맞은 수는 얼마입니까?\n" + inter.join(", ") + ", □";
      steps = [
        "홀수 번째 수는 " + odd.slice(0, 3).join(", ") + ", …로 " + p + "씩 커지고, 짝수 번째 수는 " + even.slice(0, 3).join(", ") + ", …로 " + q + "씩 커집니다.",
        "□는 " + (showCount + 1) + "번째 수이므로 " + (showCount % 2 === 0 ? "홀수" : "짝수") + " 번째 수의 규칙을 따르면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    } else {
      // 앞의 두 수를 더해 다음 수를 만드는 규칙
      var f1 = randInt(rng, 1, 4), f2 = randInt(rng, 2, 6);
      seq = [f1, f2];
      for (var z = 2; z < 6; z++) seq.push(seq[z - 1] + seq[z - 2]);
      ans = seq[5] + seq[4];
      prompt = "다음 수 배열의 규칙을 찾아 □에 알맞은 수는 얼마입니까?\n" + seq.join(", ") + ", □";
      steps = [
        "앞의 두 수를 더하면 다음 수가 됩니다: " + seq[2] + " = " + seq[0] + " + " + seq[1] + ".",
        "마지막 두 수를 더하면 " + seq[4] + " + " + seq[5] + " = " + ans + "입니다.",
        "정답 및 검산: " + ans
      ];
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "이웃한 수의 차이, 두 수가 번갈아 나오는지, 앞의 두 수를 더하는지 차례로 살펴봅니다.",
      steps: steps
    };
  }

  function patL4Shape(rng) {
    var kind = randInt(rng, 1, 4);
    var n, ans, prompt;
    if (kind === 1) {
      n = randInt(rng, 26, 40); ans = 3 * n + 1;
      prompt = "성냥개비로 정사각형을 한 줄로 이어 붙입니다. 첫째 도형에 4개, 둘째 도형에 7개, 셋째 도형에 10개가 필요합니다. " + n + "번째 도형에는 성냥개비가 몇 개 필요합니까?";
    } else if (kind === 2) {
      n = randInt(rng, 26, 50); ans = 2 * n + 2;
      prompt = "한 변의 길이가 1 cm인 정사각형을 한 줄로 " + n + "개 이어 붙여 직사각형을 만들었습니다. 이 직사각형의 둘레는 몇 cm입니까?";
    } else if (kind === 3) {
      n = randInt(rng, 26, 36); ans = n * (n + 1) / 2;
      prompt = "삼각형 모양이 되도록 첫째 줄에 1개, 둘째 줄에 2개, 셋째 줄에 3개씩 동그라미를 놓습니다. " + n + "번째 줄까지 놓인 동그라미는 모두 몇 개입니까?";
    } else {
      n = randInt(rng, 6, 25); ans = 4 * n - 4;
      prompt = "한 변에 " + n + "개씩 점을 놓아 정사각형 모양의 둘레를 만들었습니다. 꼭짓점의 점도 각각 한 번씩만 셀 때, 둘레에 놓인 점은 모두 몇 개입니까?";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "첫째, 둘째, 셋째 모양의 개수를 세어 n번째 모양의 개수를 구하는 식을 만들어 봅니다.",
      steps: [
        "작은 도형 몇 개를 세어 n번째 모양의 개수 사이의 규칙을 찾습니다.",
        "규칙을 식으로 나타내어 " + josaNum(n, "을", "를") + " 넣으면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL4Calc(rng) {
    var kind = randInt(rng, 1, 4);
    var ans, prompt, wrongs;
    if (kind === 1) {
      var n = randInt(rng, 15, 30);
      ans = n * (n + 1) / 2;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n1 + 2 = 3, 1 + 2 + 3 = 6, 1 + 2 + 3 + 4 = 10, …, 1 + 2 + 3 + … + " + n + " = □";
      wrongs = [ans + n, ans - n, n * n, n * (n - 1) / 2, ans + 1];
    } else if (kind === 2) {
      var m = randInt(rng, 21, 30);
      ans = m * m;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16, …, 1 + 3 + 5 + … + " + (2 * m - 1) + " = □";
      wrongs = [m * (m + 1) / 2, m * (m - 1) / 2, (m + 1) * (m + 1), ans + m, ans - m];
    } else if (kind === 3) {
      ans = 99999 * 99999;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n99 × 99 = 9801, 999 × 999 = 998001, 9999 × 9999 = 99980001, …, 99999 × 99999 = □";
      wrongs = [ans + 100000000, ans - 100000000, 999980001, 9999998001, ans + 10];
    } else {
      ans = 12345 * 9 + 6;
      prompt = "계산식에서 규칙을 찾아 빈칸에 알맞은 수를 고르시오.\n1 × 9 + 2 = 11, 12 × 9 + 3 = 111, 123 × 9 + 4 = 1111, …, 12345 × 9 + 6 = □";
      wrongs = [ans + 1, ans * 10 + 1, 11111, 1111111, ans - 10];
    }
    var ch = buildChoice(rng, String(ans), posVals(wrongs).map(String));
    return {
      prompt: prompt,
      inputType: "choice",
      choices: ch.choices,
      answer: ch.answer,
      hint: "주어진 식들의 결과에서 규칙을 찾아 빈칸에 적용합니다.",
      steps: [
        "예시 계산식의 결과가 규칙적으로 변하는 모습을 찾습니다.",
        "그 규칙을 빈칸에 적용하면 " + ans + "입니다.",
        "정답 및 검산: " + ans
      ]
    };
  }

  function patL4TwoBlanks(rng) {
    var kind = randInt(rng, 1, 2);
    var terms, ans, prompt;
    if (kind === 1) {
      var a = randInt(rng, 500, 900);
      var d = randInt(rng, 41, 90);
      terms = [];
      for (var i = 0; i < 6; i++) terms.push(a + i * d);
      var b1 = 2, b2 = 5;
      ans = terms[b1] + terms[b2];
      var shown = terms.map(function (v, ix) { return (ix === b1 || ix === b2) ? "□" : String(v); });
      prompt = "수 배열에서 □에 들어갈 두 수의 합은 얼마입니까?\n" + shown.join(", ");
    } else {
      var a1 = randInt(rng, 2, 5);
      terms = [a1, a1 * 2, a1 * 4, a1 * 8, a1 * 16, a1 * 32];
      var c1 = 2, c2 = 5;
      ans = terms[c1] + terms[c2];
      var shown2 = terms.map(function (v, ix) { return (ix === c1 || ix === c2) ? "□" : String(v); });
      prompt = "수 배열에서 □에 들어갈 두 수의 합은 얼마입니까?\n" + shown2.join(", ");
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "수들이 일정한 차이로 커지는지, 일정한 배수로 커지는지 먼저 확인합니다.",
      steps: [
        kind === 1 ? "이웃한 두 수의 차는 " + (terms[1] - terms[0]) + "입니다." : "앞의 수에 2를 곱하면 다음 수가 됩니다.",
        "두 빈칸에 들어갈 수는 " + (kind === 1 ? terms[2] : terms[2]) + ", " + terms[5] + "입니다.",
        "정답 및 검산: " + (kind === 1 ? terms[2] : terms[2]) + " + " + terms[5] + " = " + ans
      ]
    };
  }

  function patL4Real(rng) {
    var kind = randInt(rng, 1, 3);
    var n = randInt(rng, 10, 18);
    var base, step, ans, prompt, unit;
    if (kind === 1) {
      base = randInt(rng, 300, 900); step = randInt(rng, 100, 400); ans = base + step * (n - 1); unit = "원";
      prompt = "첫날에 " + fmtComma(base) + "원을 저금하고, 매일 전날보다 " + fmtComma(step) + "원씩 더 저금합니다. " + n + "일째 되는 날에는 얼마를 저금합니까?";
    } else if (kind === 2) {
      base = randInt(rng, 3, 8); step = randInt(rng, 2, 5); ans = base + step * (n - 1); unit = "그루";
      prompt = "첫해에 나무를 " + base + "그루 심고, 매년 전년보다 " + step + "그루씩 더 심습니다. " + n + "년째에는 나무를 몇 그루 심습니까?";
    } else {
      base = randInt(rng, 10, 18); step = randInt(rng, 2, 5); ans = base + step * (n - 1); unit = "cm";
      prompt = "계단의 첫 칸 높이는 " + base + " cm이고, 한 칸씩 올라갈 때마다 그 전 칸보다 " + step + " cm씩 높아집니다. " + n + "번째 칸의 높이는 몇 cm입니까?";
    }
    return {
      prompt: prompt,
      inputType: "text",
      answer: String(ans),
      hint: "첫째 값을 기준으로 규칙이 몇 번 더해지는지 세어 계산합니다.",
      steps: [
        "첫째 값은 " + base + unit + "이고, " + n + "번째 값은 " + step + unit + "를 (" + n + " − 1)번 더한 값입니다.",
        base + " + " + step + " × " + (n - 1) + " = " + ans + unit + "입니다.",
        "정답 및 검산: " + ans + unit
      ]
    };
  }

  reg("patterns", 1, [
    { fn: patL1Add, n: 8 },
    { fn: patL1Times, n: 5 },
    { fn: patL1Calc, n: 4 },
    { fn: patL1Tile, n: 5 },
    { fn: patL1BlankMid, n: 3 }
  ]);
  reg("patterns", 2, [
    { fn: patL2Arith, n: 8 },
    { fn: patL2Table, n: 5 },
    { fn: patL2Shapes, n: 6 },
    { fn: patL2BlankTwo, n: 4 },
    { fn: patL2Rule, n: 2 }
  ]);
  reg("patterns", 3, [
    { fn: patL3Nth, n: 7 },
    { fn: patL3ShapeNth, n: 6 },
    { fn: patL3Calc, n: 5 },
    { fn: patL3MissingSum, n: 4 },
    { fn: patL3Real, n: 3 }
  ]);
  reg("patterns", 4, [
    { fn: patL4Complex, n: 7 },
    { fn: patL4Shape, n: 6 },
    { fn: patL4Calc, n: 4 },
    { fn: patL4TwoBlanks, n: 5 },
    { fn: patL4Real, n: 3 }
  ]);

  /* ======================================================================
     검증 도우미 · 문제 은행 생성 · 쌍둥이 생성기
     ====================================================================== */

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function checkText(s, where) {
    if (typeof s !== "string") throw new Error(where + ": 문자열이 아닙니다.");
    if (!s.trim()) throw new Error(where + ": 비어 있습니다.");
    if (s.indexOf("NaN") >= 0 || s.indexOf("undefined") >= 0 || s.indexOf("${") >= 0) {
      throw new Error(where + ": 잘못된 값이 들어 있습니다 (" + s + ")");
    }
  }

  function validateRaw(raw) {
    if (!raw || typeof raw !== "object") throw new Error("문제 객체가 아닙니다.");
    checkText(raw.prompt, "prompt");
    checkText(raw.answer, "answer");
    checkText(raw.hint, "hint");
    if (raw.inputType !== "choice" && raw.inputType !== "text") throw new Error("inputType 오류");
    if (!Array.isArray(raw.steps) || raw.steps.length < 2) throw new Error("steps 오류");
    for (var i = 0; i < raw.steps.length; i++) {
      checkText(raw.steps[i], "steps[" + i + "]");
    }
    if (raw.steps[raw.steps.length - 1].indexOf("정답 및 검산") < 0) throw new Error("마지막 풀이 단계에 검산이 없습니다.");
    if (raw.inputType === "choice") {
      if (!Array.isArray(raw.choices) || raw.choices.length !== 4) throw new Error("choice 문제의 선택지가 4개가 아닙니다.");
      var seen = {};
      for (var j = 0; j < raw.choices.length; j++) {
        checkText(raw.choices[j], "choices[" + j + "]");
        if (seen[raw.choices[j]]) throw new Error("선택지가 중복됩니다: " + raw.choices[j]);
        seen[raw.choices[j]] = true;
      }
      if (!seen[raw.answer]) throw new Error("정답이 선택지에 없습니다: " + raw.answer);
    } else {
      if (raw.choices !== undefined) throw new Error("text 문제에 choices가 있습니다.");
    }
  }

  function makeItem(unit, level, id, raw) {
    var item = {
      id: id,
      unit: unit,
      unitLabel: UNIT_LABELS[unit],
      level: level,
      levelLabel: LEVEL_LABELS[level],
      prompt: raw.prompt,
      inputType: raw.inputType
    };
    if (raw.inputType === "choice") item.choices = raw.choices.slice();
    item.answer = String(raw.answer);
    item.hint = raw.hint;
    item.steps = raw.steps.slice();
    return item;
  }

  function buildBank() {
    var bank = [];
    var globalPrompts = {};
    for (var ui = 0; ui < UNIT_ORDER.length; ui++) {
      var unit = UNIT_ORDER[ui];
      for (var level = 1; level <= 4; level++) {
        var specs = T[unit][level];
        var rng = mulberry32(hashSeed("g4calc-bank:" + unit + ":" + level));
        var serial = 0;
        for (var si = 0; si < specs.length; si++) {
          var spec = specs[si];
          for (var k = 0; k < spec.n; k++) {
            serial++;
            var raw = null;
            var lastErr = null;
            for (var attempt = 0; attempt < 800; attempt++) {
              var cand;
              try {
                cand = spec.fn(rng);
                validateRaw(cand);
              } catch (e) {
                lastErr = e;
                continue;
              }
              if (globalPrompts[cand.prompt]) continue;
              raw = cand;
              break;
            }
            if (!raw) {
              throw new Error("문제 생성 실패: " + unit + " " + level + "단계 " + serial + "번 (" + (lastErr ? lastErr.message : "중복 없는 문제를 찾지 못함") + ")");
            }
            globalPrompts[raw.prompt] = true;
            var id = UNIT_PREFIX[unit] + "-" + level + pad2(serial);
            bank.push(makeItem(unit, level, id, raw));
          }
        }
      }
    }
    return bank;
  }

  var BANK = buildBank();
  var BANK_PROMPTS = {};
  for (var bi = 0; bi < BANK.length; bi++) BANK_PROMPTS[BANK[bi].prompt] = true;

  var twinCounter = 0;

  function generateTwin(unit, level) {
    level = Number(level);
    if (!T[unit] || !T[unit][level]) {
      throw new Error("지원하지 않는 단원 또는 단계입니다: " + unit + " / " + level);
    }
    var specs = T[unit][level];
    var totalWeight = 0;
    for (var w = 0; w < specs.length; w++) totalWeight += specs[w].n;
    var lastErr = null;
    for (var attempt = 0; attempt < 400; attempt++) {
      var r = Math.random() * totalWeight;
      var chosen = specs[0];
      var acc = 0;
      for (var s = 0; s < specs.length; s++) {
        acc += specs[s].n;
        if (r < acc) { chosen = specs[s]; break; }
      }
      var raw;
      try {
        raw = chosen.fn(Math.random);
        validateRaw(raw);
      } catch (e) {
        lastErr = e;
        continue;
      }
      // 가능한 한 문제 은행에 이미 있는 문제와 똑같은 문장은 피한다
      if (BANK_PROMPTS[raw.prompt] && attempt < 300) continue;
      twinCounter++;
      var id = "tw-" + UNIT_PREFIX[unit] + "-" + level + "-" + twinCounter + "-" + randInt(Math.random, 100, 999);
      return makeItem(unit, level, id, raw);
    }
    throw new Error("쌍둥이 문제를 만들지 못했습니다: " + unit + " " + level + (lastErr ? " / " + lastErr.message : ""));
  }

  window.MATH_CALC_BANK = BANK;
  window.MATH_CALC_TWINS = {
    generate: generateTwin,
    units: UNIT_ORDER.slice(),
    levels: [1, 2, 3, 4],
    levelLabels: { 1: LEVEL_LABELS[1], 2: LEVEL_LABELS[2], 3: LEVEL_LABELS[3], 4: LEVEL_LABELS[4] },
    unitLabels: {
      big_numbers: UNIT_LABELS.big_numbers,
      multiplication: UNIT_LABELS.multiplication,
      fractions: UNIT_LABELS.fractions,
      decimals: UNIT_LABELS.decimals,
      patterns: UNIT_LABELS.patterns
    }
  };
})();
