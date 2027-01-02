/*!
 * 4math 가족 학습관 — Google Sheets 실시간 동기화 클라이언트 (완전 자동 연결 내장)
 *
 * - DEFAULT_SYNC_CONFIG: 배포된 Google Apps Script 웹앱(/exec) 주소와 SYNC_KEY 를 기본값으로 내장.
 *   → 기기에서 아무 설정 없이(빈 localStorage) 열기만 해도 바로 연동된다. (복사·링크 0번)
 * - 기기별 localStorage["najeong_family_sync_config_v1"] 에 사용자가 직접 저장한 값이 있으면 그게 우선:
 *     { "url": "https://script.google.com/macros/s/.../exec",
 *       "key": "<SYNC_KEY>",
 *       "deviceId": "ipad-najeong",
 *       "deviceLabel": "나정이 아이패드" }
 *   (deviceId 가 없으면 무작위 생성해 같은 키에 영구 저장. 사용자가 직접 저장한 라벨은 최우선 유지)
 * - deviceLabel 자동 추론: navigator.userAgent 로 아이패드/아이폰/안드로이드/컴퓨터를 구분하고
 *   초1(g1) 페이지에서는 " (범수)" 를 붙인다. g4.html·초4 과목·표지에서는 괄호 없이 깔끔하게 "아이패드".
 * - ⚙️ 연동 설정의 "연동 해제"(clearConfig) 는 { disabled: true } 를 저장해 자동 연결까지 끈다. (안전장치)
 * - 기존 기록 1회 자동 업로드: localStorage["najeong_family_sync_boot_pushed_v1"] 플래그가 없고
 *   오늘 푼 기록이 있으면 페이지 로드 1.5초 뒤 조용히 sendBatch() 1회 전송 후 플래그 저장.
 * - 전송은 text/plain JSON POST (CORS preflight 없음) + sendBeacon 옵션 지원.
 * - 요약 조회는 15분 캐시(localStorage) 후 GET.
 * - 공부 시간: 탭이 활성(visible)인 동안만 세는 타이머 헬퍼 제공.
 * - 1회 설정 링크: URL 의 #sync=<base64url JSON {u,k,l}> 해시를 자동 감지해 설정 저장 후 hash 제거.
 */
(function (root) {
  'use strict';

  var CONFIG_KEY = 'najeong_family_sync_config_v1';
  var CACHE_KEY = 'najeong_family_sync_summary_cache_v1';
  var CACHE_TTL_MS = 15 * 60 * 1000;

  /* 기본 연결 (work/sheets_sync/deploy_info.json 의 webAppUrl · syncKey) — 열기만 하면 자동 연동 */
  var DEFAULT_SYNC_CONFIG = {
    url: 'https://script.google.com/macros/s/AKfycbyIUIHJoow7_ym44T82VFEAKwgtqPC4tIIxhWUA0hVvq6kqWKkyfXN9Y48UB50yXjO6/exec',
    key: '4884199d310f4115abc4aa493eb934f0'
  };
  var BOOT_PUSH_KEY = 'najeong_family_sync_boot_pushed_v1';
  var BOOT_PUSH_DELAY_MS = 1500;

  /* 과목 메타 (index.html 의 localStorage 키와 동일) */
  var SUBJECTS = [
    { student: 'najeong', id: 'math', icon: '÷', log: 'najeong_math_daily_log_v1', daily: 'najeong_math_daily_set_v2', weekend: 'najeong_math_weekend_set_v2', weak: 'najeong_math_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30,
      units: { big_numbers: '큰 수', multiplication: '곱셈', division: '나눗셈', fractions: '분수', decimals: '소수', patterns: '규칙', angles: '각도', transforms: '도형이동', bar_graph: '막대그래프', triangles: '삼각형', quadrilaterals: '사각형', line_graph: '꺾은선', polygons: '다각형' } },
    { student: 'najeong', id: 'korean', icon: '가', log: 'najeong_ko_daily_log_v1', daily: 'najeong_ko_daily_set_v1', weekend: 'najeong_ko_weekend_set_v1', weak: 'najeong_ko_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30,
      units: { spelling: '맞춤법', vocab: '어휘', proverbs: '속담·관용표현', reading: '독해' } },
    { student: 'najeong', id: 'english', icon: 'A', log: 'najeong_en_daily_log_v1', daily: 'najeong_en_daily_set_v1', weekend: 'najeong_en_weekend_set_v1', weak: 'najeong_en_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30,
      units: { words: '필수 단어', listening: '듣기', expressions: '생활 표현', grammar: '기초 문법' } },
    { student: 'najeong', id: 'science', icon: '🔬', log: 'najeong_sci_daily_log_v1', daily: 'najeong_sci_daily_set_v1', weekend: 'najeong_sci_weekend_set_v1', weak: 'najeong_sci_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30,
      units: { strata: '지층·화석', plants: '식물 한살이', weights: '무게 재기', mixtures: '혼합물 분리', water_changes: '물 상태 변화', light_shadow: '거울·그림자' } },
    { student: 'najeong', id: 'social', icon: '🌏', log: 'najeong_soc_daily_log_v1', daily: 'najeong_soc_daily_set_v1', weekend: 'najeong_soc_weekend_set_v1', weak: 'najeong_soc_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30,
      units: { maps: '위치·지도', heritage: '문화유산', region_life: '인물·생활', economy: '경제활동', villages_cities: '촌락·도시', changes: '사회 변화' } },
    { student: 'beomsu', id: 'korean', icon: '가', log: 'najeong_g1_ko_daily_log_v1', daily: 'najeong_g1_ko_daily_set_v1', weekend: 'najeong_g1_ko_weekend_set_v1', weak: 'najeong_g1_ko_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30, supplementLen: 10, noWeekendMode: true,
      units: { hangul_basic: '한글 기초', batchim_words: '받침 낱말', sentences: '짧은 문장', story_reading: '이야기 읽기' } },
    { student: 'beomsu', id: 'english', icon: '🔡', log: 'najeong_g1_en_daily_log_v1', daily: 'najeong_g1_en_daily_set_v1', weekend: 'najeong_g1_en_weekend_set_v1', weak: 'najeong_g1_en_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30, supplementLen: 10, noWeekendMode: true,
      units: { alphabet: '알파벳', basic_words: '기초 단어', listening_g1: '듣기', simple_talk: '생활 영어' } },
    { student: 'beomsu', id: 'math', icon: '🔢', log: 'najeong_g1_math_daily_log_v1', daily: 'najeong_g1_math_daily_set_v1', weekend: 'najeong_g1_math_weekend_set_v1', weak: 'najeong_g1_math_weak_stats_v1', diagLen: 20, weekendLen: 20, weekdayGoal: 30, supplementLen: 10, noWeekendMode: true,
      units: { numbers_9: '9까지', shapes_1: '모양', add_sub_1: '덧뺄셈', compare_1: '비교', numbers_100: '100까지', clock_add_2: '시계·계산' } }
  ];

  /* ---------- localStorage helpers ---------- */
  function readJson(key) {
    try { var raw = root.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  }
  function writeJson(key, val) {
    try { root.localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function dateKeyOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayKey() { return dateKeyOf(new Date()); }
  function addDays(key, delta) {
    var p = String(key).split('-').map(Number);
    return dateKeyOf(new Date(p[0], p[1] - 1, p[2] + delta));
  }
  function isWeekendKey(key) {
    var p = String(key).split('-').map(Number);
    var wd = new Date(p[0], p[1] - 1, p[2]).getDay();
    return wd === 0 || wd === 6;
  }
  function mondayKeyOf(key) {
    var p = String(key).split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    var wd = d.getDay();
    d.setDate(d.getDate() + (wd === 0 ? -6 : 1 - wd));
    return dateKeyOf(d);
  }

  /* ---------- 설정 ---------- */
  function readStoredConfig() {
    var c = readJson(CONFIG_KEY);
    return (c && typeof c === 'object') ? c : {};
  }
  function defaultUrl() { return String((DEFAULT_SYNC_CONFIG && DEFAULT_SYNC_CONFIG.url) || '').trim(); }
  function defaultKey() { return String((DEFAULT_SYNC_CONFIG && DEFAULT_SYNC_CONFIG.key) || '').trim(); }

  /* 현재 페이지(경로) 기준 힌트 — 초1(g1) 페이지는 '(범수)', g4.html·초4 과목·표지는 괄호 없이 깔끔하게 */
  function pageLabelHint() {
    var path = '';
    try { path = String((root.location && root.location.pathname) || ''); } catch (e) { path = ''; }
    var lower = path.toLowerCase();
    var base = lower.split('/').pop() || '';
    if (base === 'g1-math.html' || base === 'g1-korean.html' || base === 'g1-english.html') return '범수';
    if (base === 'g1' || (base === 'index.html' && lower.indexOf('/g1/') >= 0)) return '범수';
    return '';
  }

  /* navigator.userAgent 기반 기기 종류 추론 (아이패드 사파리의 데스크톱 UA 는 maxTouchPoints 로 구분) */
  function detectDeviceKind() {
    var nav = root.navigator || {};
    var ua = String(nav.userAgent || '');
    var touch = Number(nav.maxTouchPoints || 0);
    if (/iPad/i.test(ua)) return '아이패드';
    if (/iPhone|iPod/i.test(ua)) return '아이폰';
    if (/Macintosh/i.test(ua)) return touch > 1 ? '아이패드' : '컴퓨터';
    if (/Android/i.test(ua)) return '안드로이드';
    if (/Windows|Linux|CrOS|Mac OS X/i.test(ua)) return '컴퓨터';
    return '기기';
  }

  function inferDeviceLabel() {
    var kind = detectDeviceKind();
    var hint = pageLabelHint();
    return hint ? (kind + ' (' + hint + ')') : kind;
  }

  /* 실제로 쓰는 설정 = localStorage 사용자 지정 > DEFAULT_SYNC_CONFIG (저장할 때는 사용자 지정만 기록) */
  function getConfig() {
    var s = readStoredConfig();
    var url = String(s.url || '').trim() || defaultUrl();
    var key = String(s.key || '').trim() || defaultKey();
    var userLabel = String(s.deviceLabel || s.label || '').trim();
    return {
      url: url,
      key: key,
      deviceId: String(s.deviceId || '').trim(),
      deviceLabel: userLabel || inferDeviceLabel(),
      userLabel: userLabel,
      disabled: s.disabled === true
    };
  }
  function setConfig(cfg) {
    cfg = cfg || {};
    var s = readStoredConfig();
    var next = {};
    var deviceId = String(cfg.deviceId != null ? cfg.deviceId : (s.deviceId || '')).trim();
    if (deviceId) next.deviceId = deviceId;
    var url = String(cfg.url != null ? cfg.url : (s.url || '')).trim();
    var key = String(cfg.key != null ? cfg.key : (s.key || '')).trim();
    var label = String(cfg.deviceLabel != null ? cfg.deviceLabel : (cfg.label != null ? cfg.label : (s.deviceLabel || s.label || ''))).trim();
    // 기본값과 다른 값만 저장 → 코드의 기본 연결이 바뀌어도 사용자 지정이 없으면 자동으로 따라간다
    if (url && url !== defaultUrl()) next.url = url;
    if (key && key !== defaultKey()) next.key = key;
    if (label) next.deviceLabel = label;
    // 저장하면 '연동 해제'도 풀린다 (disabled 는 명시할 때만 유지)
    if (cfg.disabled === true) next.disabled = true;
    writeJson(CONFIG_KEY, next);
    try { root.localStorage.removeItem(CACHE_KEY); } catch (e) {}
    return getConfig();
  }
  /* ⚙️ 연동 설정 → "연동 해제": 자동 연결까지 끄도록 disabled 플래그를 남긴다 (deviceId 는 유지) */
  function clearConfig() {
    try {
      var s = readStoredConfig();
      var next = { disabled: true };
      if (s.deviceId) next.deviceId = s.deviceId;
      writeJson(CONFIG_KEY, next);
      root.localStorage.removeItem(CACHE_KEY);
    } catch (e) {}
  }
  function randomId() {
    var s = '';
    try {
      var arr = new Uint8Array(8);
      (root.crypto || root.msCrypto).getRandomValues(arr);
      for (var i = 0; i < arr.length; i++) s += ('0' + arr[i].toString(16)).slice(-2);
    } catch (e) {
      s = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    }
    return s;
  }
  function ensureDeviceId(cfg) {
    var s = readStoredConfig();
    var id = String(s.deviceId || '').trim();
    if (!id) {
      id = 'dev-' + randomId();
      s.deviceId = id;
      writeJson(CONFIG_KEY, s);
    }
    if (cfg && typeof cfg === 'object') cfg.deviceId = id;
    return id;
  }
  function getDeviceId() { return ensureDeviceId(getConfig()); }
  function isConfigured() {
    var c = getConfig();
    return !c.disabled && !!(c.url && c.key);
  }
  function configErrorOf(cfg) {
    return (cfg && cfg.disabled) ? 'disabled' : 'not_configured';
  }

  /* ---------- 전송 ---------- */
  function postJson(payload, opts) {
    opts = opts || {};
    var cfg = getConfig();
    if (!cfg || cfg.disabled || !cfg.url || !cfg.key) return Promise.resolve({ ok: false, error: configErrorOf(cfg) });
    var deviceId = ensureDeviceId(cfg);
    var body = {};
    for (var k in payload) if (Object.prototype.hasOwnProperty.call(payload, k)) body[k] = payload[k];
    body.key = cfg.key;
    body.deviceId = deviceId;
    if (!body.deviceLabel) body.deviceLabel = cfg.deviceLabel || '';
    var text = JSON.stringify(body);

    if (opts.beacon && root.navigator && root.navigator.sendBeacon) {
      try {
        var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        var queued = root.navigator.sendBeacon(cfg.url, blob);
        return Promise.resolve({ ok: !!queued, queued: true });
      } catch (e) { /* fall through to fetch */ }
    }

    if (typeof root.fetch !== 'function') return Promise.resolve({ ok: false, error: 'fetch_unavailable' });

    return root.fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: text,
      keepalive: !!opts.keepalive
    }).then(function (r) {
      return r.text();
    }).then(function (t) {
      try { return JSON.parse(t); }
      catch (e) { return { ok: false, error: 'bad_response', raw: String(t).slice(0, 200) }; }
    }).catch(function (err) {
      return { ok: false, error: 'network_error', message: String((err && err.message) || err) };
    });
  }

  /** 단일 과목 기록 업서트: {student, subject, date, solved, target, correct, score, status, weakUnits} */
  function sendRecord(item, extras, opts) {
    var body = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) body[k] = item[k];
    if (extras) for (var k2 in extras) if (Object.prototype.hasOwnProperty.call(extras, k2)) body[k2] = extras[k2];
    return postJson(body, opts);
  }

  /** 초기 1회 기존 기록 밀어 올리기: items 배열 */
  function sendBatch(items, opts) {
    return postJson({ items: items }, opts);
  }

  /** 접속 로그 이벤트만: {event, student, subject, date, solved, durationSec, ...} */
  function logEvent(info, opts) {
    var body = {};
    for (var k in info) if (Object.prototype.hasOwnProperty.call(info, k)) body[k] = info[k];
    if (!body.event) body.event = 'open';
    if (!body.date) body.date = todayKey();
    return postJson(body, opts);
  }

  /** 문제 풀이 동기화(+ 이벤트/활성시간): record + event(progress/complete) */
  function syncSubject(item, event, durationSec, opts) {
    var extras = {};
    if (event) extras.event = event;
    if (durationSec != null) extras.durationSec = Math.max(0, Math.round(durationSec));
    return sendRecord(item, extras, opts);
  }

  function logOpen(student, subject, opts) {
    return logEvent({ event: 'open', student: student || '', subject: subject || '', date: todayKey() }, opts);
  }
  function logComplete(item, durationSec, opts) {
    return syncSubject(item, 'complete', durationSec, opts);
  }
  function logAnalysisView(opts) {
    return logEvent({ event: 'analysis_view', date: todayKey() }, opts);
  }

  /** GET 요약 (15분 캐시, force:true 면 즉시 조회) */
  function fetchSummary(opts) {
    opts = opts || {};
    var cfg = getConfig();
    if (!cfg || cfg.disabled || !cfg.url || !cfg.key) return Promise.resolve({ ok: false, error: configErrorOf(cfg) });

    var cached = readJson(CACHE_KEY);
    if (!opts.force && cached && cached.fetchedAt && (Date.now() - cached.fetchedAt) < CACHE_TTL_MS && cached.data && cached.data.ok) {
      var out = {};
      for (var k in cached.data) if (Object.prototype.hasOwnProperty.call(cached.data, k)) out[k] = cached.data[k];
      out.cached = true;
      return Promise.resolve(out);
    }

    var deviceId = ensureDeviceId(cfg);
    var join = cfg.url.indexOf('?') >= 0 ? '&' : '?';
    var url = cfg.url + join + 'action=summary'
      + '&key=' + encodeURIComponent(cfg.key)
      + '&deviceId=' + encodeURIComponent(deviceId)
      + '&deviceLabel=' + encodeURIComponent(cfg.deviceLabel || '');

    if (typeof root.fetch !== 'function') {
      // fetch 없는 환경(아주 오래된 브라우저·테스트) — 캐시가 있으면 최근 요약을 그대로 보여 준다
      if (cached && cached.data) {
        var out0 = {};
        for (var k0 in cached.data) if (Object.prototype.hasOwnProperty.call(cached.data, k0)) out0[k0] = cached.data[k0];
        out0.cached = true;
        out0.stale = true;
        return Promise.resolve(out0);
      }
      return Promise.resolve({ ok: false, error: 'fetch_unavailable' });
    }

    return root.fetch(url, { method: 'GET', cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var data;
        try { data = JSON.parse(t); } catch (e) { data = { ok: false, error: 'bad_response', raw: String(t).slice(0, 200) }; }
        if (data && data.ok) writeJson(CACHE_KEY, { fetchedAt: Date.now(), data: data });
        return data;
      })
      .catch(function (err) {
        if (cached && cached.data) {
          var out = {};
          for (var k2 in cached.data) if (Object.prototype.hasOwnProperty.call(cached.data, k2)) out[k2] = cached.data[k2];
          out.cached = true;
          out.stale = true;
          return out;
        }
        return { ok: false, error: 'network_error', message: String((err && err.message) || err) };
      });
  }

  /* ---------- localStorage → 과목 상태 계산 (index.html 분석 로직과 동일 규칙) ---------- */
  function subjectDayState(sub, today) {
    today = today || todayKey();
    var weekendDay = isWeekendKey(today);
    var useWeekendSet = weekendDay && !sub.noWeekendMode;   // 초1 범수는 주말에도 daily_set(20+10) 기준
    var log = readJson(sub.log) || {};
    var todayLog = log[today] || { solved: 0, correct: 0 };
    var todaySolved = Number(todayLog.solved) || 0;
    var weak = readJson(sub.weak) || {};

    var baseTotal = useWeekendSet ? sub.weekendLen : sub.diagLen;
    var baseAnswered = 0, baseCorrect = 0;
    var suppTotal = 0, suppAnswered = 0, suppCorrect = 0;
    var supplementDone = false, hasSet = false;

    if (useWeekendSet) {
      var ws = readJson(sub.weekend);
      if (ws && Array.isArray(ws.items) && String(ws.weekStart || '') === mondayKeyOf(today)) {
        hasSet = true;
        baseTotal = ws.items.length || sub.weekendLen;
        var res = (Array.isArray(ws.results) ? ws.results : []).filter(function (r) { return r && Number(r.index) >= 0 && Number(r.index) < baseTotal; });
        var byIdx = {};
        res.forEach(function (r) { byIdx[Number(r.index)] = r; });
        baseAnswered = Object.keys(byIdx).length;
        baseCorrect = Object.keys(byIdx).filter(function (k) { return byIdx[k].correct; }).length;
      }
    } else {
      var ds = readJson(sub.daily);
      if (ds && Array.isArray(ds.items) && String(ds.date || '') === today) {
        hasSet = true;
        baseTotal = sub.diagLen;
        var res2 = Array.isArray(ds.results) ? ds.results : [];
        var baseRes = res2.filter(function (r) { return r && Number(r.index) < sub.diagLen; });
        baseAnswered = baseRes.length;
        baseCorrect = baseRes.filter(function (r) { return r.correct; }).length;
        var extra = Math.max(0, ds.items.length - sub.diagLen);
        var suppRes = res2.filter(function (r) { return r && Number(r.index) >= sub.diagLen; });
        suppAnswered = suppRes.length;
        suppCorrect = suppRes.filter(function (r) { return r.correct; }).length;
        suppTotal = extra > 0 ? extra : Math.max(0, (sub.supplementLen !== undefined ? sub.supplementLen : ((sub.weekdayGoal || sub.diagLen) - sub.diagLen)));
        supplementDone = extra > 0 && (!!ds.completed || suppAnswered >= extra);
      }
    }

    var baseDone = hasSet && baseAnswered >= baseTotal;
    var score = baseDone ? Math.round((baseCorrect / Math.max(1, baseTotal)) * 100) : null;
    var state;
    if (!baseDone) state = baseAnswered > 0 ? 'progress' : 'todo';
    else if (supplementDone) state = 'done';
    else if (score > 80) state = 'done';
    else state = 'need';

    var goal = baseTotal;
    if (state === 'need') goal = baseTotal + suppTotal;
    else if (state === 'done' && supplementDone) goal = baseTotal + suppTotal;

    return {
      state: state, baseDone: baseDone, supplementDone: supplementDone,
      score: score, baseAnswered: baseAnswered, baseCorrect: baseCorrect, baseTotal: baseTotal,
      suppAnswered: suppAnswered, suppCorrect: suppCorrect, suppTotal: suppTotal,
      todaySolved: todaySolved, goal: goal,
      liveScore: baseAnswered > 0 ? Math.round((baseCorrect / Math.max(1, baseAnswered)) * 100) : null,
      todayLog: todayLog, weak: weak
    };
  }

  function topWeakUnits(sub, weak, limit) {
    var byUnit = (weak && weak.byUnit) || {};
    var labels = sub.units || {};
    var rows = [];
    Object.keys(byUnit).forEach(function (k) {
      var st = byUnit[k];
      if (!st || !st.solved) return;
      var acc = (st.correct || 0) / st.solved;
      if (acc >= 1) return;
      rows.push({ label: labels[k] || k, acc: Math.round(acc * 100), correct: st.correct || 0, solved: st.solved, wrong: st.solved - (st.correct || 0) });
    });
    rows.sort(function (a, b) { return (a.acc - b.acc) || (b.wrong - a.wrong) || (a.label < b.label ? -1 : 1); });
    return rows.slice(0, limit || 3);
  }

  /** 이 기기의 localStorage 에 쌓인 8과목 오늘 상태를 서버 페이로드 배열로 변환 */
  function collectFromLocalStorage(today) {
    today = today || todayKey();
    return SUBJECTS.map(function (sub) {
      var st = subjectDayState(sub, today);
      var weakTop = topWeakUnits(sub, st.weak, 3);
      var solved = st.todaySolved || (st.baseAnswered + st.suppAnswered);
      var correct = Number(st.todayLog && st.todayLog.correct) || (st.baseCorrect + st.suppCorrect);
      var score = st.score !== null ? st.score : st.liveScore;
      return {
        student: sub.student,
        subject: sub.id,
        date: today,
        solved: solved,
        target: st.goal,
        correct: correct,
        score: score,
        status: st.state,
        weakUnits: weakTop
      };
    });
  }

  /* ---------- 기존 기록 1회 자동 업로드 (첫 실행 부트스트랩) ---------- */
  function hasTodayRecord(items) {
    for (var i = 0; i < (items && items.length ? items.length : 0); i++) {
      var it = items[i] || {};
      if ((Number(it.solved) || 0) > 0 || (Number(it.correct) || 0) > 0) return true;
      if (it.status && it.status !== 'todo') return true;
      if (it.score !== null && it.score !== undefined && it.score !== '') return true;
    }
    return false;
  }

  /** BOOT_PUSH_KEY 플래그가 없고 오늘 푼 기록이 있으면 sendBatch 1회 → 성공하면 플래그 저장 */
  function bootPushOnce(opts) {
    opts = opts || {};
    try {
      if (!isConfigured()) return Promise.resolve({ pushed: false, reason: 'not_configured' });
      var flag = null;
      try { flag = root.localStorage.getItem(BOOT_PUSH_KEY); } catch (e) { flag = null; }
      if (flag && !opts.force) return Promise.resolve({ pushed: false, reason: 'already_pushed' });
      var items = collectFromLocalStorage();
      if (!hasTodayRecord(items)) return Promise.resolve({ pushed: false, reason: 'no_records_today' });
      return sendBatch(items).then(function (res) {
        if (res && res.ok) {
          try { root.localStorage.setItem(BOOT_PUSH_KEY, new Date().toISOString()); } catch (e) {}
          return { pushed: true, ok: true, count: items.length, res: res };
        }
        return { pushed: false, reason: 'send_failed', res: res };
      }, function (err) {
        return { pushed: false, reason: 'send_failed', error: String((err && err.message) || err) };
      });
    } catch (e) {
      return Promise.resolve({ pushed: false, reason: 'error', error: String((e && e.message) || e) });
    }
  }

  var bootPushScheduled = false;
  function scheduleBootPush() {
    if (bootPushScheduled) return;
    if (typeof document === 'undefined' || !document || typeof document.readyState !== 'string') return;
    bootPushScheduled = true;
    var run = function () { bootPushOnce(); };
    try {
      if (document.readyState === 'loading' && document.addEventListener) {
        document.addEventListener('DOMContentLoaded', function () { root.setTimeout(run, BOOT_PUSH_DELAY_MS); });
      } else {
        root.setTimeout(run, BOOT_PUSH_DELAY_MS);
      }
    } catch (e) {}
  }
  scheduleBootPush();

  /* ---------- 활성 공부 시간 타이머 (탭 비활성/백그라운드 제외) ---------- */
  function createStudyTimer() {
    var running = false;
    var activeMs = 0;
    var visibleSince = 0;

    function nowMs() { return Date.now(); }
    function visible() {
      return (typeof document === 'undefined') || document.visibilityState === 'visible';
    }
    function onVisibility() {
      if (!running) return;
      var ts = nowMs();
      if (visible()) {
        if (!visibleSince) visibleSince = ts;
      } else {
        if (visibleSince) { activeMs += ts - visibleSince; visibleSince = 0; }
      }
    }
    function onPageHide() {
      if (!running) return;
      if (visibleSince) { activeMs += nowMs() - visibleSince; visibleSince = 0; }
    }

    return {
      start: function () {
        if (running) return;
        running = true;
        activeMs = 0;
        visibleSince = visible() ? nowMs() : 0;
        if (typeof document !== 'undefined' && document.addEventListener) {
          document.addEventListener('visibilitychange', onVisibility);
          root.addEventListener('pagehide', onPageHide);
        }
      },
      stop: function () {
        if (!running) return this.seconds();
        if (visibleSince) { activeMs += nowMs() - visibleSince; visibleSince = 0; }
        running = false;
        if (typeof document !== 'undefined' && document.removeEventListener) {
          document.removeEventListener('visibilitychange', onVisibility);
          root.removeEventListener('pagehide', onPageHide);
        }
        return Math.round(activeMs / 1000);
      },
      seconds: function () {
        var t = activeMs;
        if (running && visibleSince) t += nowMs() - visibleSince;
        return Math.round(t / 1000);
      },
      isRunning: function () { return running; }
    };
  }

  /* ---------- #sync=<base64url(JSON {u,k,l})> 편의 설정 링크 ----------
   *   예) g1-math.html#sync=eyJ1IjoiaHR0cHM6Li4uIiwiayI6Ii4uLiIsImwiOiLrgpjsoJXsnbQg7JWE7J207YyM64SQIn0
   *   - u: Web App /exec URL, k: SYNC_KEY, l: 기기 이름(deviceLabel)
   *   - 한 번만 링크를 열면 이 기기의 localStorage 에 설정이 저장되고, 주소창 hash 는 즉시 지운다.
   *   - 잘못된 hash(https 아님 · 키 없음 · 해석 실패)는 아무 것도 하지 않는다.
   */
  function decodeBase64UrlJson(s) {
    try {
      var b64 = String(s).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin;
      if (typeof atob === 'function') bin = atob(b64);
      else if (typeof Buffer !== 'undefined') bin = Buffer.from(b64, 'base64').toString('binary');
      else return null;
      var json;
      if (typeof TextDecoder !== 'undefined') {
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        json = new TextDecoder('utf-8').decode(bytes);
      } else {
        json = decodeURIComponent(escape(bin));
      }
      return JSON.parse(json);
    } catch (e) { return null; }
  }

  function decodeSyncHash(hash) {
    if (!hash) return null;
    var m = String(hash).match(/(?:^[#?&]|[#&])sync=([^&]+)/);
    if (!m) return null;
    var obj = decodeBase64UrlJson(m[1]);
    if (!obj || typeof obj !== 'object') return null;
    var url = String(obj.u || '').trim();
    var key = String(obj.k || '').trim();
    var label = String(obj.l || '').trim();
    if (!/^https:\/\/\S+$/.test(url) || !key) return null;
    return { url: url, key: key, deviceLabel: label };
  }

  function applyHashConfig(hash) {
    var loc = (typeof location !== 'undefined') ? location : (root.location || null);
    var h = (hash !== undefined) ? hash : (loc && loc.hash ? loc.hash : '');
    var cfg = decodeSyncHash(h);
    if (!cfg) return null;
    setConfig({ url: cfg.url, key: cfg.key, deviceLabel: cfg.deviceLabel });
    ensureDeviceId(getConfig() || {});
    // 주소창·방문 기록에 비밀값이 남지 않도록 hash 를 즉시 지운다
    try {
      if (loc && root.history && root.history.replaceState && String(loc.hash || '').indexOf('sync=') >= 0) {
        root.history.replaceState(null, '', (loc.pathname || '') + (loc.search || ''));
      }
    } catch (e) {}
    try {
      if (root.dispatchEvent && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('familysync:configured'));
      }
    } catch (e) {}
    return cfg;
  }

  var hashApplied = false;
  try {
    if (typeof location !== 'undefined' && location.hash && /[#&]sync=/.test(location.hash)) hashApplied = !!applyHashConfig();
    if (root.addEventListener) {
      root.addEventListener('hashchange', function () {
        try { if (typeof location !== 'undefined' && location.hash && /[#&]sync=/.test(location.hash)) applyHashConfig(); } catch (e) {}
      });
    }
  } catch (e) {}

  var FamilySync = {
    CONFIG_KEY: CONFIG_KEY,
    CACHE_KEY: CACHE_KEY,
    CACHE_TTL_MS: CACHE_TTL_MS,
    SUBJECTS: SUBJECTS,
    DEFAULT_SYNC_CONFIG: DEFAULT_SYNC_CONFIG,
    BOOT_PUSH_KEY: BOOT_PUSH_KEY,
    BOOT_PUSH_DELAY_MS: BOOT_PUSH_DELAY_MS,

    hashApplied: hashApplied,
    decodeSyncHash: decodeSyncHash,
    applyHashConfig: applyHashConfig,

    getConfig: getConfig,
    setConfig: setConfig,
    clearConfig: clearConfig,
    isConfigured: isConfigured,
    getDeviceId: getDeviceId,
    ensureDeviceId: function () { return ensureDeviceId(getConfig() || {}); },
    detectDeviceKind: detectDeviceKind,
    pageLabelHint: pageLabelHint,
    inferDeviceLabel: inferDeviceLabel,
    hasTodayRecord: hasTodayRecord,
    bootPushOnce: bootPushOnce,
    scheduleBootPush: scheduleBootPush,

    postJson: postJson,
    sendRecord: sendRecord,
    sendBatch: sendBatch,
    logEvent: logEvent,
    syncSubject: syncSubject,
    logOpen: logOpen,
    logComplete: logComplete,
    logAnalysisView: logAnalysisView,
    fetchSummary: fetchSummary,

    subjectDayState: subjectDayState,
    topWeakUnits: topWeakUnits,
    collectFromLocalStorage: collectFromLocalStorage,

    createStudyTimer: createStudyTimer,
    timer: createStudyTimer()
  };

  root.FamilySync = FamilySync;
  if (typeof module !== 'undefined' && module.exports) module.exports = FamilySync;
})(typeof window !== 'undefined' ? window : globalThis);
