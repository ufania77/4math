/*!
 * 4math 가족 학습관 — 같은 창 안 조그마한 빠른 사전 (🔍 사전)
 *
 *  · 외부 프레임/구글 iframe 없음 (구글은 X-Frame-Options 로 막혀 있다). 결과만 깔끔하게 이 창 안에 표시.
 *  · 영어 단어(알파벳 위주)  → https://api.dictionaryapi.dev/api/v2/entries/en/<word>
 *      품사 · 핵심 뜻 1~3줄 · 예문 1개 · 발음기호
 *  · 한국어/과학/사회/수학 용어 → https://ko.wikipedia.org/api/rest_v1/page/summary/<term>
 *      제목 + 2~3줄 핵심 요약(extract)
 *  · 페이지 안의 단어장(ENGLISH_BANK · G1_ENGLISH_VOCAB · *_vocab_v1)에 있는 낱말이면 매칭되는 뜻을 맨 위에 즉시 표시.
 *  · 결과가 없거나 더 궁금할 때만 맨 아래 조용한 버튼: 구글에서 더 보기 ↗ (새 탭 · noopener noreferrer)
 *  · 닫기 버튼 · 백드롭 · Esc 로 닫힘. 문제 진행률/학습 기록은 절대 건드리지 않는다.
 */
(function (root) {
  "use strict";
  if (root.__quickDictLoaded) return;
  root.__quickDictLoaded = true;

  var EN_RE = /^[A-Za-z][A-Za-z'’.\- ]{0,40}$/;
  var VOCAB_KEYS = ["najeong_en_vocab_v1", "najeong_g1_en_vocab_v1", "najeong_g1_ko_vocab_v1"];
  var FETCH_TIMEOUT_MS = 9000;

  /* ---------- 작은 도우미 ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }
  function readJson(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function normWord(s) { return String(s === undefined || s === null ? "" : s).trim().toLowerCase(); }

  /* ---------- 페이지 안 단어장에서 즉시 찾기 ---------- */
  function localVocabLookup(term) {
    var q = normWord(term);
    var out = [], seen = {};
    if (!q) return out;
    function add(w, m, ex) {
      if (!w || !m) return;
      var k = normWord(w) + "|" + String(m);
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ word: String(w), meaning: String(m), example: ex ? String(ex) : "" });
    }
    function scanBank(bank) {
      if (!bank || typeof bank.length !== "number") return;
      for (var i = 0; i < bank.length; i++) {
        var b = bank[i];
        if (!b || typeof b !== "object") continue;
        if (b.vocabWord && normWord(b.vocabWord) === q) add(b.vocabWord, b.vocabMeaning || "", b.example || "");
        if (b.word && b.meaning && normWord(b.word) === q) add(b.word, b.meaning, b.example || "");
      }
    }
    try {
      scanBank(root.ENGLISH_BANK);
      scanBank(root.G1_ENGLISH_VOCAB);
      scanBank(root.G1_ENGLISH_BANK);
      scanBank(root.G1_KOREAN_BANK);
      scanBank(root.KOREAN_BANK);
    } catch (e) {}
    for (var k = 0; k < VOCAB_KEYS.length; k++) {
      var v = readJson(VOCAB_KEYS[k]);
      if (v && Array.isArray(v.items)) {
        for (var j = 0; j < v.items.length; j++) {
          var it = v.items[j];
          if (it && it.word && it.meaning && normWord(it.word) === q) add(it.word, it.meaning, it.example || "");
        }
      }
    }
    return out.slice(0, 3);
  }

  /* ---------- 스타일 (한 번만) ---------- */
  function injectStyle() {
    if (document.getElementById("qdictStyle")) return;
    var css = [
      ".qdict-backdrop{position:fixed;inset:0;z-index:1500;background:rgba(22,19,15,.42);display:flex;align-items:flex-start;justify-content:center;padding:9vh 12px 14px;overflow-y:auto;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}",
      ".qdict-backdrop[hidden]{display:none}",
      ".qdict-panel{width:100%;max-width:360px;background:var(--card,#FFFDF8);color:var(--ink,#22201E);border:1.5px solid var(--line,#E2D9C8);border-radius:20px;box-shadow:0 6px 0 rgba(34,32,30,.08),0 20px 44px rgba(20,16,8,.28);padding:12px 13px 12px;font-family:inherit;text-align:left}",
      ".qdict-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}",
      ".qdict-title{font-size:15px;font-weight:900;letter-spacing:-.01em;color:var(--ink,#22201E)}",
      ".qdict-close{width:40px;height:40px;border-radius:12px;border:1.5px solid var(--line,#E2D9C8);background:var(--card-soft,#FBF8F0);font-size:15px;font-weight:900;cursor:pointer;color:var(--ink-muted,#6E6659);line-height:1}",
      ".qdict-form{display:flex;gap:6px}",
      ".qdict-input{flex:1 1 auto;min-width:0;height:46px;border:1.5px solid var(--line-strong,#CFC3AC);border-radius:13px;padding:0 12px;font-size:16px;font-weight:700;background:#FFFFFF;color:var(--ink,#22201E);font-family:inherit;-webkit-appearance:none;appearance:none}",
      ".qdict-input:focus{outline:none;border-color:var(--navy,#254061);box-shadow:0 0 0 3px rgba(37,64,97,.13)}",
      ".qdict-go{flex:0 0 auto;height:46px;padding:0 15px;border-radius:13px;border:none;background:var(--navy,#254061);color:#FFFDF8;font-size:14px;font-weight:900;cursor:pointer;font-family:inherit}",
      ".qdict-go:active{transform:scale(.97)}",
      ".qdict-body{margin-top:10px;max-height:54vh;overflow-y:auto;font-size:13.5px;line-height:1.55;color:var(--ink,#22201E);word-break:keep-all;overflow-wrap:break-word}",
      ".qdict-hint,.qdict-loading,.qdict-empty{margin:0;padding:10px 11px;border-radius:12px;font-size:12.5px;font-weight:700;color:var(--ink-muted,#6E6659);background:var(--card-soft,#FBF8F0);border:1px dashed var(--line,#E2D9C8)}",
      ".qdict-loading{text-align:center}",
      ".qdict-res{padding:10px 11px;border-radius:14px;background:var(--card-soft,#FBF8F0);border:1.5px solid var(--line,#E2D9C8);margin-bottom:8px}",
      ".qdict-res:last-child{margin-bottom:0}",
      ".qdict-word{font-size:20px;font-weight:900;letter-spacing:-.01em;line-height:1.3;color:var(--ink,#22201E)}",
      ".qdict-ph{font-size:12.5px;font-weight:700;color:var(--ink-muted,#6E6659);margin-left:5px;letter-spacing:0}",
      ".qdict-defs{list-style:none;margin:7px 0 0;padding:0;display:flex;flex-direction:column;gap:5px}",
      ".qdict-def{display:flex;gap:6px;align-items:baseline;font-size:13.5px;font-weight:700;line-height:1.5;color:var(--ink,#22201E)}",
      ".qdict-pos{flex:0 0 auto;font-size:10.5px;font-weight:900;text-transform:uppercase;letter-spacing:.02em;color:var(--navy,#254061);background:var(--navy-soft,#E6ECF3);border-radius:999px;padding:2px 7px;line-height:1.45}",
      ".qdict-deftext{flex:1 1 auto;min-width:0}",
      ".qdict-example{margin-top:8px;padding:7px 9px;border-radius:10px;background:#FFFFFF;border:1px solid var(--line,#E2D9C8);font-size:12.5px;font-weight:700;line-height:1.5;color:#4B5563}",
      ".qdict-extract{margin:6px 0 0;font-size:13.5px;font-weight:700;line-height:1.6;color:var(--ink,#22201E)}",
      ".qdict-src{margin-top:6px;font-size:11px;font-weight:800;color:var(--ink-muted,#6E6659)}",
      ".qdict-local-head{font-size:11.5px;font-weight:900;color:var(--sage-dark,#2F6344);margin-bottom:4px}",
      ".qdict-local-row{font-size:13.5px;font-weight:800;color:var(--ink,#22201E);line-height:1.5}",
      ".qdict-local-row b{font-weight:900}",
      ".qdict-local-ex{margin-top:3px;font-size:12px;font-weight:700;color:var(--ink-muted,#6E6659)}",
      ".qdict-foot{margin-top:9px;text-align:center}",
      ".qdict-foot[hidden]{display:none}",
      ".qdict-more{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line,#E2D9C8);background:transparent;color:var(--ink-muted,#6E6659);font-size:12px;font-weight:800;text-decoration:none}",
      ".qdict-more:hover{color:var(--ink,#22201E);border-color:var(--line-strong,#CFC3AC)}",
      ".qdict-float{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:900;border-radius:999px;box-shadow:0 4px 14px rgba(30,24,12,.22);background:var(--card,#FFFDF8);border:1.5px solid var(--line-strong,#CFC3AC)}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "qdictStyle";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 팝업 DOM ---------- */
  var backdrop = null, inputEl = null, bodyEl = null, footEl = null, moreEl = null, triggerBtn = null;
  var searchSeq = 0;

  function buildUi() {
    if (backdrop) return;
    injectStyle();
    backdrop = el("div", "qdict-backdrop");
    backdrop.id = "qdictBackdrop";
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="qdict-panel" role="dialog" aria-modal="true" aria-label="빠른 사전">' +
        '<div class="qdict-head">' +
          '<span class="qdict-title">🔍 사전</span>' +
          '<button type="button" class="qdict-close" id="qdictClose" aria-label="사전 닫기">✕</button>' +
        '</div>' +
        '<form class="qdict-form" id="qdictForm" autocomplete="off">' +
          '<input type="search" class="qdict-input" id="qdictInput" placeholder="모르는 단어를 적어 보세요" aria-label="찾을 단어" maxlength="60" enterkeyhint="search" />' +
          '<button type="submit" class="qdict-go" id="qdictGo">찾기</button>' +
        '</form>' +
        '<div class="qdict-body" id="qdictBody" aria-live="polite">' +
          '<p class="qdict-hint">영어 단어나 한국어 낱말(과학·사회·수학 용어)을 적고 <b>찾기</b>를 눌러요.</p>' +
        '</div>' +
        '<div class="qdict-foot" id="qdictFoot" hidden>' +
          '<a class="qdict-more" id="qdictMore" href="#" target="_blank" rel="noopener noreferrer">구글에서 더 보기 ↗</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    inputEl = backdrop.querySelector("#qdictInput");
    bodyEl = backdrop.querySelector("#qdictBody");
    footEl = backdrop.querySelector("#qdictFoot");
    moreEl = backdrop.querySelector("#qdictMore");

    backdrop.querySelector("#qdictForm").addEventListener("submit", function (e) {
      e.preventDefault();
      doSearch(inputEl.value);
    });
    backdrop.querySelector("#qdictClose").addEventListener("click", function (e) { e.stopPropagation(); closePopup(); });
    backdrop.addEventListener("click", function (e) {
      e.stopPropagation();
      if (e.target === backdrop) closePopup();
    });
    // Esc: 팝업이 열려 있을 때만 캡처 단계에서 먼저 받아 닫는다
    document.addEventListener("keydown", function (e) {
      if (!backdrop || backdrop.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePopup(); }
    }, true);
    // 팝업 안에서 친 글자·Enter 가 페이지의 문제 풀이 단축키로 새지 않게 (버블 단계에서 막는다 — 입력칸은 그대로 동작)
    backdrop.addEventListener("keydown", function (e) { e.stopPropagation(); });
  }

  function openPopup() {
    buildUi();
    backdrop.hidden = false;
    try { inputEl.focus(); inputEl.select(); } catch (e) {}
  }
  function closePopup() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    try { if (triggerBtn && triggerBtn.focus) triggerBtn.focus(); } catch (e) {}
  }

  /* ---------- 결과 그리기 ---------- */
  function clearBody() { while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild); }

  function renderLocalBlock(items) {
    var box = el("div", "qdict-res qdict-local");
    box.appendChild(el("div", "qdict-local-head", "📒 이 페이지 단어장에서 찾았어요"));
    items.forEach(function (it) {
      var row = el("div", "qdict-local-row");
      row.appendChild(el("b", null, it.word));
      row.appendChild(document.createTextNode(" = " + it.meaning));
      box.appendChild(row);
      if (it.example) box.appendChild(el("div", "qdict-local-ex", "예문: " + it.example));
    });
    return box;
  }

  function renderEnglish(word, phonetic, defs, example) {
    var box = el("div", "qdict-res qdict-en");
    var head = el("div", "qdict-word");
    head.appendChild(document.createTextNode(word));
    if (phonetic) head.appendChild(el("span", "qdict-ph", phonetic));
    box.appendChild(head);
    var ul = el("ul", "qdict-defs");
    defs.forEach(function (d) {
      var li = el("li", "qdict-def");
      if (d.pos) li.appendChild(el("span", "qdict-pos", d.pos));
      li.appendChild(el("span", "qdict-deftext", d.def));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    if (example) box.appendChild(el("div", "qdict-example", "예문 · " + example));
    return box;
  }

  function renderKorean(title, extract) {
    var box = el("div", "qdict-res qdict-ko");
    box.appendChild(el("div", "qdict-word", title));
    box.appendChild(el("p", "qdict-extract", extract));
    box.appendChild(el("div", "qdict-src", "출처 · 위키백과"));
    return box;
  }

  function setGoogleLink(term) {
    moreEl.setAttribute("href", "https://www.google.com/search?q=" + encodeURIComponent(term));
    moreEl.setAttribute("target", "_blank");
    moreEl.setAttribute("rel", "noopener noreferrer");
    footEl.hidden = false;
  }

  /* ---------- 검색 ---------- */
  function fetchJson(url) {
    var ctl = null, opts = { method: "GET" };
    try { if (typeof AbortController === "function") { ctl = new AbortController(); opts.signal = ctl.signal; } } catch (e) {}
    var timer = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, FETCH_TIMEOUT_MS);
    return root.fetch(url, opts).then(function (r) { return r.text(); }).then(function (t) {
      clearTimeout(timer);
      try { return JSON.parse(t); } catch (e) { return null; }
    }, function (err) { clearTimeout(timer); throw err; });
  }

  /* 긴 사전 뜻을 깔끔하게 한 줄~두 줄로 줄인다 */
  function clipText(raw, max) {
    var s = String(raw || "").replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    var cut = s.slice(0, max - 1);
    var sp = cut.lastIndexOf(" ");
    if (sp > max * 0.55) cut = cut.slice(0, sp);
    return cut.replace(/[\s,;:.]+$/, "") + "…";
  }

  function lookupEnglish(word) {
    var url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word.toLowerCase());
    return fetchJson(url).then(function (data) {
      if (!Array.isArray(data) || !data.length) return { found: false };
      var entry = data[0] || {};
      var phonetic = entry.phonetic || "";
      if (!phonetic && Array.isArray(entry.phonetics)) {
        for (var i = 0; i < entry.phonetics.length; i++) {
          if (entry.phonetics[i] && entry.phonetics[i].text) { phonetic = entry.phonetics[i].text; break; }
        }
      }
      var meanings = Array.isArray(entry.meanings) ? entry.meanings : [];
      var defs = [], example = "";
      for (var m = 0; m < meanings.length; m++) {
        var mean = meanings[m] || {};
        var pos = mean.partOfSpeech || "";
        var list = Array.isArray(mean.definitions) ? mean.definitions : [];
        for (var d = 0; d < list.length; d++) {
          var def = list[d] || {};
          if (!def.definition) continue;
          if (!example && def.example) example = clipText(def.example, 96);
          if (defs.length < 2) defs.push({ pos: pos, def: clipText(def.definition, 96) });
        }
        if (defs.length >= 2 && example) break;
      }
      if (!defs.length) {
        // 뜻이 전부 너무 길어도 첫 정의 하나는 보여 준다
        for (var mm = 0; mm < meanings.length && !defs.length; mm++) {
          var dl = (meanings[mm] && meanings[mm].definitions) || [];
          for (var dd = 0; dd < dl.length; dd++) {
            if (dl[dd] && dl[dd].definition) { defs.push({ pos: meanings[mm].partOfSpeech || "", def: clipText(dl[dd].definition, 96) }); break; }
          }
        }
      }
      if (!defs.length) return { found: false };
      return { found: true, node: renderEnglish(entry.word || word, phonetic, defs, example) };
    }).catch(function () { return { found: false, error: true }; });
  }

  function lookupKorean(term) {
    var url = "https://ko.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(String(term).trim().replace(/\s+/g, "_"));
    return fetchJson(url).then(function (data) {
      if (!data || !data.extract) return { found: false };
      var title = String(data.title || term).replace(/_/g, " ");
      var extract = String(data.extract).replace(/\s+/g, " ").trim();
      if (extract.length > 220) extract = extract.slice(0, 217).replace(/[\s,.;:·]+$/, "") + "…";
      return { found: true, node: renderKorean(title, extract) };
    }).catch(function () { return { found: false, error: true }; });
  }

  function doSearch(raw) {
    buildUi();
    var term = String(raw === undefined || raw === null ? (inputEl ? inputEl.value : "") : raw).trim().replace(/\s+/g, " ");
    if (!term) {
      clearBody();
      bodyEl.appendChild(el("p", "qdict-hint", "찾을 단어를 적어 주세요."));
      footEl.hidden = true;
      return;
    }
    if (inputEl) inputEl.value = term;
    var seq = ++searchSeq;
    var isEnglish = EN_RE.test(term);
    setGoogleLink(term);

    clearBody();
    var locals = localVocabLookup(term);
    if (locals.length) bodyEl.appendChild(renderLocalBlock(locals));
    var loading = el("p", "qdict-loading", "찾는 중…");
    bodyEl.appendChild(loading);

    var pending = isEnglish ? lookupEnglish(term) : lookupKorean(term);
    pending.then(function (res) {
      if (seq !== searchSeq) return;      // 늦게 도착한 이전 검색 결과는 버린다
      if (loading.parentNode) loading.parentNode.removeChild(loading);
      if (res && res.found) {
        bodyEl.appendChild(res.node);
        return;
      }
      var msg = (res && res.error)
        ? "사전에 연결하지 못했어요. 잠시 뒤 다시 찾거나 아래 구글에서 확인해 보세요."
        : (locals.length
            ? "사전 검색 결과는 더 없었어요. 아래 구글에서 더 확인해 보세요."
            : "찾는 낱말을 못 찾았어요. 다른 표기로 한 번 더 찾아보거나 아래 구글에서 확인해 보세요.");
      bodyEl.appendChild(el("p", "qdict-empty", msg));
    });
  }

  /* ---------- 버튼 자리 ---------- */
  function placeButton() {
    if (document.getElementById("quickDictBtn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "quickDictBtn";
    btn.className = "mini-btn qdict-trigger";
    btn.textContent = "🔍 사전";
    btn.title = "모르는 단어를 같은 창에서 바로 찾아보기";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (backdrop && !backdrop.hidden) closePopup(); else openPopup();
    });
    triggerBtn = btn;
    var row = document.querySelector(".problem-header .tool-row");
    if (row) {
      row.appendChild(btn);
    } else {
      btn.className = "mini-btn qdict-trigger qdict-float";
      document.body.appendChild(btn);
    }
  }

  function init() {
    try { placeButton(); } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  root.QuickDict = {
    open: openPopup,
    close: closePopup,
    search: doSearch,
    localVocabLookup: localVocabLookup,
    isOpen: function () { return !!(backdrop && !backdrop.hidden); }
  };
})(typeof window !== "undefined" ? window : globalThis);
