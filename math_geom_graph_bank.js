/* =========================================================================
   초등 4학년 수학 — 도형·그래프 7단원 문제 은행 (420문제 + 인라인 SVG + 쌍둥이 생성기)
   단원: angles 각도 · transforms 평면도형의 이동 · bar_graph 막대그래프 ·
         triangles 삼각형 · quadrilaterals 사각형 · line_graph 꺾은선그래프 · polygons 다각형
   - 전역 노출: window.MATH_GEOM_BANK (420문제 배열)
                window.MATH_GEOM_TWINS = { generate(unit, level) }
   - 모든 문제: 4지선다(정답 1개 포함, 중복 없는 선택지 4개), 인라인 SVG, 힌트, 단계별 풀이
   - 외부 에셋 없음, 순수 전역 JavaScript (정적 브라우저에서 바로 동작)
   ========================================================================= */
(function () {
  'use strict';

  var C = {
    navy: '#254061',
    terra: '#C25539',
    sage: '#3F7D58',
    amber: '#D99A26',
    sand: '#E2D9C8',
    paper: '#FFFDF8',
    soft: '#F5EFE2'
  };
  var FONT = "Pretendard, Apple SD Gothic Neo, Malgun Gothic, sans-serif";
  var LEVEL_LABEL = { 1: '1단계 초급', 2: '2단계 중급', 3: '3단계 응용', 4: '4단계 심화' };

  /* ------------------------------ 유틸 ------------------------------ */
  function R(n) {
    var v = Math.round(n * 10) / 10;
    return v === 0 ? 0 : v;
  }
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function makeRng(seed) {
    var s = (seed >>> 0) || 123456789;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function ri(rng, a, b) {
    return a + Math.floor(rng() * (b - a + 1));
  }
  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function normChoices(ans, wrong, rng) {
    ans = String(ans);
    var out = [ans];
    (wrong || []).forEach(function (w) {
      if (w == null) return;
      var s = String(w);
      if (s !== ans && out.indexOf(s) < 0) out.push(s);
    });
    var k = 1;
    while (out.length < 4 && k < 40) {
      var cand = null;
      var m = ans.match(/^(-?\d+)(.*)$/);
      if (m) {
        var num = Number(m[1]);
        var step = Math.abs(num) >= 30 ? 10 : (Math.abs(num) >= 10 ? 5 : 2);
        cand = String(num + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step) + m[2];
      } else {
        cand = ans + ' ' + ['(아니요)', '(모름)', '(다름)'][k % 3];
      }
      if (out.indexOf(cand) < 0) out.push(cand);
      k++;
    }
    if (out.length !== 4 || new Set(out).size !== 4) {
      throw new Error('choice build failed: ' + ans + ' / ' + JSON.stringify(wrong));
    }
    return shuffle(rng, out);
  }

  /* ------------------------------ SVG 기본 ------------------------------ */
  function svgBox(inner) {
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 180' width='280' height='180' role='img' font-family='" + FONT + "'>" +
      "<rect x='1' y='1' width='278' height='178' rx='14' fill='" + C.paper + "' stroke='" + C.sand + "' stroke-width='1.5'/>" +
      inner + '</svg>';
  }
  function T(x, y, s, o) {
    o = o || {};
    return "<text x='" + R(x) + "' y='" + R(y) + "' font-size='" + (o.size || 11) + "' fill='" + (o.fill || C.navy) +
      "' text-anchor='" + (o.anchor || 'middle') + "' font-weight='" + (o.weight || '600') + "'>" + esc(s) + '</text>';
  }
  function LN(x1, y1, x2, y2, o) {
    o = o || {};
    return "<line x1='" + R(x1) + "' y1='" + R(y1) + "' x2='" + R(x2) + "' y2='" + R(y2) + "' stroke='" + (o.stroke || C.navy) +
      "' stroke-width='" + (o.w || 2) + "' stroke-linecap='round'" + (o.dash ? " stroke-dasharray='" + o.dash + "'" : '') + '/>';
  }
  function CIRC(cx, cy, r, o) {
    o = o || {};
    return "<circle cx='" + R(cx) + "' cy='" + R(cy) + "' r='" + r + "' fill='" + (o.fill || C.navy) +
      "' stroke='" + (o.stroke || 'none') + "' stroke-width='" + (o.w || 1) + "'/>";
  }
  function POLY(pts, o) {
    o = o || {};
    var s = pts.map(function (p) { return R(p[0]) + ',' + R(p[1]); }).join(' ');
    return "<polygon points='" + s + "' fill='" + (o.fill || C.paper) + "' stroke='" + (o.stroke || C.navy) +
      "' stroke-width='" + (o.w || 2.2) + "' stroke-linejoin='round'" + (o.dash ? " stroke-dasharray='" + o.dash + "'" : '') + '/>';
  }
  function labFill(s) {
    return String(s).indexOf('?') >= 0 ? C.terra : C.navy;
  }
  function iconSVG(sym, cap) {
    var inner = "<rect x='52' y='30' width='176' height='120' rx='16' fill='" + C.soft + "' stroke='" + C.sand + "' stroke-width='1.5'/>" +
      T(140, 92, sym, { size: 40, weight: '800', fill: C.navy }) +
      T(140, 129, cap, { size: 11, weight: '700', fill: C.terra });
    return svgBox(inner);
  }

  /* ------------------------------ 각도 SVG ------------------------------ */
  function rayEnd(vx, vy, deg, len) {
    var r = deg * Math.PI / 180;
    return [vx + len * Math.cos(r), vy - len * Math.sin(r)];
  }
  function angleSVG(deg, label, opt) {
    opt = opt || {};
    var col = opt.color || C.navy;
    var arcCol = opt.arcColor || C.terra;
    var fs = opt.size || 13;
    var vy = 144;
    var inner = '';
    if (deg >= 179.5) {
      inner += LN(46, vy, 234, vy, { stroke: col, w: 2.6 });
      inner += "<path d='M 168 " + vy + " A 28 28 0 0 0 112 " + vy + "' fill='none' stroke='" + arcCol + "' stroke-width='2.2'/>";
      inner += CIRC(140, vy, 3.6, { fill: col });
      inner += T(140, vy - 40, label || '?', { fill: arcCol, size: fs, weight: '800' });
      if (opt.names) {
        inner += T(232, vy + 17, opt.names[0], { size: 11, fill: C.navy, weight: '700' });
        inner += T(140, vy + 17, opt.names[1], { size: 11, fill: C.navy, weight: '700' });
        inner += T(48, vy + 17, opt.names[2], { size: 11, fill: C.navy, weight: '700' });
      }
      return svgBox(inner);
    }
    var rad = deg * Math.PI / 180;
    var s = Math.sin(rad), c = Math.cos(rad);
    var vx, len;
    if (deg <= 90) {
      vx = 76;
      len = Math.min(168, 266 - vx, 122 / Math.max(s, 0.08));
    } else {
      vx = 150;
      len = Math.min(112, (vx - 14) / Math.max(-c, 0.05), 122 / Math.max(s, 0.05));
    }
    var e2 = rayEnd(vx, vy, deg, len);
    inner += LN(vx, vy, vx + len, vy, { stroke: col, w: 2.6 });
    inner += LN(vx, vy, e2[0], e2[1], { stroke: col, w: 2.6 });
    var ar = deg < 35 ? 22 : 30;
    var isRight = Math.abs(deg - 90) < 0.01;
    var a1 = [vx + ar, vy], a2 = rayEnd(vx, vy, deg, ar);
    if (isRight) {
      inner += "<path d='M " + (vx + 20) + " " + vy + " L " + (vx + 20) + " " + (vy - 20) + " L " + vx + " " + (vy - 20) + "' fill='none' stroke='" + arcCol + "' stroke-width='2.2'/>";
    } else {
      inner += "<path d='M " + R(a1[0]) + " " + R(a1[1]) + " A " + ar + " " + ar + " 0 0 0 " + R(a2[0]) + " " + R(a2[1]) + "' fill='none' stroke='" + arcCol + "' stroke-width='2.2'/>";
    }
    inner += CIRC(vx, vy, 3.6, { fill: col });
    var lp = rayEnd(vx, vy, deg / 2, ar + 22);
    inner += T(lp[0], lp[1] + 5, label || '?', { fill: arcCol, size: fs, weight: '800' });
    if (opt.names) {
      inner += T(vx + len - 4, 170, opt.names[0], { size: 11, fill: C.navy, weight: '700' });
      inner += T(vx, Math.min(vy + 17, 170), opt.names[1], { size: 11, fill: C.navy, weight: '700' });
      var nx2 = e2[0] + 15 * c, ny2 = e2[1] - 15 * s + 4;
      if (ny2 < 19) { ny2 = 19; nx2 = e2[0] + (c >= -0.25 ? 14 : -14); }
      inner += T(nx2, ny2, opt.names[2], { size: 11, fill: C.navy, weight: '700' });
    }
    return svgBox(inner);
  }
  function miniAngleAt(vx, cy, dir, deg, label, opt) {
    opt = opt || {};
    var col = opt.color || C.navy;
    var arcCol = opt.arcColor || C.terra;
    var len = opt.len || 50;
    var rr = opt.r || 20;
    var t0 = dir > 0 ? 0 : Math.PI;
    var t1 = dir > 0 ? deg * Math.PI / 180 : Math.PI - deg * Math.PI / 180;
    var p0 = [vx + len * Math.cos(t0), cy - len * Math.sin(t0)];
    var p1 = [vx + len * Math.cos(t1), cy - len * Math.sin(t1)];
    var inner = LN(vx, cy, p0[0], p0[1], { stroke: col, w: 2.4 }) + LN(vx, cy, p1[0], p1[1], { stroke: col, w: 2.4 });
    var a0 = [vx + rr * Math.cos(t0), cy - rr * Math.sin(t0)];
    var a1 = [vx + rr * Math.cos(t1), cy - rr * Math.sin(t1)];
    var sweep = dir > 0 ? 0 : 1;
    inner += "<path d='M " + R(a0[0]) + " " + R(a0[1]) + " A " + rr + " " + rr + " 0 0 " + sweep + ' ' + R(a1[0]) + ' ' + R(a1[1]) + "' fill='none' stroke='" + arcCol + "' stroke-width='2'/>";
    inner += CIRC(vx, cy, 3, { fill: col });
    var tm = dir > 0 ? t1 / 2 : Math.PI - (deg * Math.PI / 180) / 2;
    var lr = rr + 15;
    inner += T(vx + lr * Math.cos(tm), cy - lr * Math.sin(tm) + 4, label, { fill: arcCol, size: opt.size || 12, weight: '800' });
    return inner;
  }
  function pairAngle(cx, cy, deg, label, opt) {
    opt = opt || {};
    var len = opt.len || 48;
    var vx, dir;
    if (deg <= 90) { dir = 1; vx = cx - 0.35 * len; }
    else { dir = -1; vx = cx + 0.35 * len; }
    return miniAngleAt(vx, cy, dir, deg, label, { len: len, r: opt.r || 19, arcColor: opt.arcColor, color: opt.color, size: opt.size });
  }
  function twoAnglesSVG(a, b, la, lb) {
    var cy = 138;
    var inner = LN(140, 28, 140, 156, { stroke: C.sand, w: 1.5, dash: '5 5' });
    inner += pairAngle(70, cy, a, la == null ? a + '°' : la);
    inner += pairAngle(210, cy, b, lb == null ? b + '°' : lb);
    return svgBox(inner);
  }
  function splitAngleSVG(total, part, opt) {
    opt = opt || {};
    var partLabel = opt.partLabel == null ? part + '°' : opt.partLabel;
    var otherLabel = opt.otherLabel == null ? '?' : opt.otherLabel;
    var totalLabel = opt.totalLabel;
    var vy = 142;
    var inner = '';
    var vx, len;
    if (total >= 179.5) {
      vx = 140; len = 104;
      inner += LN(vx - len, vy, vx + len, vy, { stroke: C.navy, w: 2.6 });
      var m = rayEnd(vx, vy, part, 96);
      inner += LN(vx, vy, m[0], m[1], { stroke: C.navy, w: 2.2 });
      inner += CIRC(vx, vy, 3.4, { fill: C.navy });
      var r1 = 26;
      var a0 = [vx + r1, vy], a1 = rayEnd(vx, vy, part, r1), a2 = [vx - r1, vy];
      inner += "<path d='M " + R(a0[0]) + ' ' + R(a0[1]) + ' A ' + r1 + ' ' + r1 + ' 0 0 0 ' + R(a1[0]) + ' ' + R(a1[1]) + "' fill='none' stroke='" + C.sage + "' stroke-width='2'/>";
      inner += "<path d='M " + R(a1[0]) + ' ' + R(a1[1]) + ' A ' + r1 + ' ' + r1 + ' 0 0 0 ' + R(a2[0]) + ' ' + R(a2[1]) + "' fill='none' stroke='" + C.terra + "' stroke-width='2'/>";
      var lp = rayEnd(vx, vy, part / 2, 48);
      inner += T(lp[0], lp[1] + 4, partLabel, { fill: C.sage, size: 12, weight: '800' });
      var op = rayEnd(vx, vy, (part + 180) / 2, 52);
      inner += T(op[0], op[1] + 4, otherLabel, { fill: C.terra, size: 13, weight: '800' });
      if (totalLabel) inner += T(vx, 44, totalLabel, { fill: C.navy, size: 11, weight: '700' });
      return svgBox(inner);
    }
    var radT = total * Math.PI / 180;
    if (total <= 90) {
      vx = 70;
      len = Math.min(150, 124 / Math.max(Math.sin(radT), 0.2));
    } else {
      vx = 150;
      len = Math.min(112, (vx - 16) / Math.max(-Math.cos(radT), 0.05), 122 / Math.max(Math.sin(radT), 0.05));
    }
    var e1 = rayEnd(vx, vy, total, len);
    var e2 = rayEnd(vx, vy, part, len * 0.92);
    inner += LN(vx, vy, vx + len, vy, { stroke: C.navy, w: 2.6 });
    inner += LN(vx, vy, e1[0], e1[1], { stroke: C.navy, w: 2.6 });
    inner += LN(vx, vy, e2[0], e2[1], { stroke: C.navy, w: 2.2 });
    inner += CIRC(vx, vy, 3.4, { fill: C.navy });
    var q = 24;
    var b0 = [vx + q, vy], b1 = rayEnd(vx, vy, part, q), b2 = rayEnd(vx, vy, total, q);
    inner += "<path d='M " + R(b0[0]) + ' ' + R(b0[1]) + ' A ' + q + ' ' + q + ' 0 0 0 ' + R(b1[0]) + ' ' + R(b1[1]) + "' fill='none' stroke='" + C.sage + "' stroke-width='2'/>";
    inner += "<path d='M " + R(b1[0]) + ' ' + R(b1[1]) + ' A ' + q + ' ' + q + ' 0 0 0 ' + R(b2[0]) + ' ' + R(b2[1]) + "' fill='none' stroke='" + C.terra + "' stroke-width='2'/>";
    var lp2 = rayEnd(vx, vy, part / 2, 42);
    inner += T(lp2[0], lp2[1] + 4, partLabel, { fill: C.sage, size: 12, weight: '800' });
    var op2 = rayEnd(vx, vy, (part + total) / 2, 46);
    inner += T(op2[0], op2[1] + 4, otherLabel, { fill: C.terra, size: 13, weight: '800' });
    if (totalLabel) {
      var tp = rayEnd(vx, vy, total / 2, 70);
      inner += T(tp[0], tp[1] + 4, totalLabel, { fill: C.navy, size: 11, weight: '700' });
    }
    return svgBox(inner);
  }
  function flatThreeSVG(a, b) {
    var vx = 140, vy = 142, len = 104;
    var inner = LN(vx - len, vy, vx + len, vy, { stroke: C.navy, w: 2.6 });
    var m1 = rayEnd(vx, vy, a, 92);
    var m2 = rayEnd(vx, vy, a + b, 92);
    inner += LN(vx, vy, m1[0], m1[1], { stroke: C.navy, w: 2.1 });
    inner += LN(vx, vy, m2[0], m2[1], { stroke: C.navy, w: 2.1 });
    inner += CIRC(vx, vy, 3.4, { fill: C.navy });
    var q = 24;
    var p0 = [vx + q, vy], p1 = rayEnd(vx, vy, a, q), p2 = rayEnd(vx, vy, a + b, q), p3 = [vx - q, vy];
    inner += "<path d='M " + R(p0[0]) + ' ' + R(p0[1]) + ' A ' + q + ' ' + q + ' 0 0 0 ' + R(p1[0]) + ' ' + R(p1[1]) + "' fill='none' stroke='" + C.sage + "' stroke-width='2'/>";
    inner += "<path d='M " + R(p1[0]) + ' ' + R(p1[1]) + ' A ' + q + ' ' + q + ' 0 0 0 ' + R(p2[0]) + ' ' + R(p2[1]) + "' fill='none' stroke='" + C.amber + "' stroke-width='2'/>";
    inner += "<path d='M " + R(p2[0]) + ' ' + R(p2[1]) + ' A ' + q + ' ' + q + ' 0 0 0 ' + R(p3[0]) + ' ' + R(p3[1]) + "' fill='none' stroke='" + C.terra + "' stroke-width='2'/>";
    var l1 = rayEnd(vx, vy, a / 2, 42);
    inner += T(l1[0], l1[1] + 4, a + '°', { fill: C.sage, size: 11, weight: '800' });
    var l2 = rayEnd(vx, vy, a + b / 2, 46);
    inner += T(l2[0], l2[1] + 4, b + '°', { fill: C.amber, size: 11, weight: '800' });
    var l3 = rayEnd(vx, vy, (a + b + 180) / 2, 50);
    inner += T(l3[0], l3[1] + 4, '?', { fill: C.terra, size: 13, weight: '800' });
    return svgBox(inner);
  }
  function clockSVG(hour, minute, showNums) {
    minute = minute || 0;
    var cx = 140, cy = 94, r = 50;
    var inner = CIRC(cx, cy, r, { fill: C.paper, stroke: C.navy, w: 2.6 });
    var innerDot = '';
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180;
      var long = (i % 3 === 0);
      var r1 = r - (long ? 12 : 7), r2 = r - 2;
      innerDot += LN(cx + r1 * Math.sin(a), cy - r1 * Math.cos(a), cx + r2 * Math.sin(a), cy - r2 * Math.cos(a), { stroke: long ? C.navy : C.sand, w: long ? 2 : 1.4 });
    }
    inner += innerDot;
    if (showNums) {
      inner += T(cx, cy - r + 21, '12', { size: 9, fill: C.navy });
      inner += T(cx + r - 18, cy + 3, '3', { size: 9, fill: C.navy });
      inner += T(cx, cy + r - 12, '6', { size: 9, fill: C.navy });
      inner += T(cx - r + 18, cy + 3, '9', { size: 9, fill: C.navy });
    }
    var ha = ((hour % 12) * 30 + minute * 0.5) * Math.PI / 180;
    var ma = (minute * 6) * Math.PI / 180;
    inner += LN(cx, cy, cx + 26 * Math.sin(ha), cy - 26 * Math.cos(ha), { stroke: C.navy, w: 4.2 });
    inner += LN(cx, cy, cx + 38 * Math.sin(ma), cy - 38 * Math.cos(ma), { stroke: C.terra, w: 2.8 });
    inner += CIRC(cx, cy, 4, { fill: C.navy, stroke: C.paper, w: 1.5 });
    return svgBox(inner);
  }

  /* ------------------------------ 삼각형 SVG ------------------------------ */
  function triSVG(angles, opt) {
    opt = opt || {};
    var A = angles[0], B = angles[1], Cc = angles[2];
    var rad = Math.PI / 180;
    var sA = Math.sin(A * rad), sB = Math.sin(B * rad), sC = Math.sin(Cc * rad);
    var AC = sB / sC;
    var Cx = AC * Math.cos(A * rad), Cy = AC * sA;
    var pts = [[0, 0], [1, 0], [Cx, Cy]];
    var minX = Math.min(pts[0][0], pts[1][0], pts[2][0]);
    var maxX = Math.max(pts[0][0], pts[1][0], pts[2][0]);
    var minY = Math.min(pts[0][1], pts[1][1], pts[2][1]);
    var maxY = Math.max(pts[0][1], pts[1][1], pts[2][1]);
    var w = Math.max(maxX - minX, 0.2), h = Math.max(maxY - minY, 0.2);
    var reg = opt.region || { x: 62, y: 28, w: 156, h: 104 };
    var sc = Math.min(reg.w / w, reg.h / h);
    var offX = reg.x + (reg.w - w * sc) / 2;
    var offY = reg.y + (reg.h - h * sc) / 2;
    var P = pts.map(function (p) {
      return [offX + (p[0] - minX) * sc, offY + (maxY - p[1]) * sc];
    });
    var G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
    var inner = POLY(P, { fill: C.paper, stroke: C.navy, w: 2.4 });
    P.forEach(function (p, i) { inner += CIRC(p[0], p[1], 3, { fill: C.navy }); });
    // 오른쪽 각 표시
    if (opt.right != null && opt.right >= 0) {
      var ri0 = opt.right;
      var v = P[ri0], n1 = P[(ri0 + 1) % 3], n2 = P[(ri0 + 2) % 3];
      function unit(from, to) {
        var dx = to[0] - from[0], dy = to[1] - from[1];
        var L = Math.sqrt(dx * dx + dy * dy) || 1;
        return [dx / L, dy / L];
      }
      var u1 = unit(v, n1), u2 = unit(v, n2);
      var q = 11;
      var q1 = [v[0] + u1[0] * q, v[1] + u1[1] * q];
      var q3 = [v[0] + u2[0] * q, v[1] + u2[1] * q];
      var q2 = [q1[0] + u2[0] * q, q1[1] + u2[1] * q];
      inner += "<path d='M " + R(q1[0]) + ' ' + R(q1[1]) + ' L ' + R(q2[0]) + ' ' + R(q2[1]) + ' L ' + R(q3[0]) + ' ' + R(q3[1]) + "' fill='none' stroke='" + C.terra + "' stroke-width='2'/>";
    }
    // 변의 같음 표시 (AB, BC, CA)
    var sidePairs = [[0, 1], [1, 2], [2, 0]];
    if (opt.ticks) {
      sidePairs.forEach(function (pr, si) {
        var n = opt.ticks[si] || 0;
        if (!n) return;
        var a = P[pr[0]], b = P[pr[1]];
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        var dx = b[0] - a[0], dy = b[1] - a[1];
        var L = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / L, ny = dx / L;
        for (var k = 0; k < n; k++) {
          var off = (k - (n - 1) / 2) * 4;
          inner += LN(mx + dx / L * off - nx * 5, my + dy / L * off - ny * 5, mx + dx / L * off + nx * 5, my + dy / L * off + ny * 5, { stroke: C.terra, w: 2 });
        }
      });
    }
    // 꼭짓점 이름표
    var vl = opt.vlabels || [];
    for (var i = 0; i < 3; i++) {
      if (!vl[i]) continue;
      var dx2 = P[i][0] - G[0], dy2 = P[i][1] - G[1];
      var L2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
      var tx = P[i][0] + dx2 / L2 * 17, ty = P[i][1] + dy2 / L2 * 17;
      inner += T(tx, ty + 4, vl[i], { fill: labFill(vl[i]), size: 12, weight: '800' });
    }
    // 변 이름표
    var sl = opt.sides || [];
    sidePairs.forEach(function (pr, si) {
      if (!sl[si]) return;
      var a = P[pr[0]], b = P[pr[1]];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var dx = mx - G[0], dy = my - G[1];
      var L = Math.sqrt(dx * dx + dy * dy) || 1;
      var tx = mx + dx / L * 15, ty = my + dy / L * 15;
      inner += T(tx, ty + 4, sl[si], { fill: labFill(sl[si]), size: 11, weight: '800' });
    });
    return svgBox(inner);
  }

  /* ------------------------------ 사각형 SVG ------------------------------ */
  var QUAD_SHAPES = {
    rectangle: [[58, 134], [222, 134], [222, 54], [58, 54]],
    square: [[90, 146], [190, 146], [190, 46], [90, 46]],
    parallelogram: [[54, 138], [204, 138], [230, 58], [80, 58]],
    rhombus: [[140, 150], [224, 90], [140, 30], [56, 90]],
    trapezoid: [[50, 142], [230, 142], [186, 56], [94, 56]],
    irregular: [[62, 140], [216, 144], [236, 64], [86, 44]]
  };
  function quadSVG(type, opt) {
    opt = opt || {};
    var P = QUAD_SHAPES[type] || QUAD_SHAPES.rectangle;
    var G = [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4];
    var inner = '';
    if (opt.diag) {
      inner += LN(P[0][0], P[0][1], P[2][0], P[2][1], { stroke: C.amber, w: 1.8, dash: '5 4' });
      inner += LN(P[1][0], P[1][1], P[3][0], P[3][1], { stroke: C.amber, w: 1.8, dash: '5 4' });
    }
    inner += POLY(P, { fill: C.paper, stroke: C.navy, w: 2.4 });
    P.forEach(function (p) { inner += CIRC(p[0], p[1], 3, { fill: C.navy }); });
    if (opt.right) {
      for (var k = 0; k < 4; k++) {
        if (!opt.right[k]) continue;
        var v = P[k], n1 = P[(k + 1) % 4], n2 = P[(k + 3) % 4];
        function unit(from, to) {
          var dx = to[0] - from[0], dy = to[1] - from[1];
          var L = Math.sqrt(dx * dx + dy * dy) || 1;
          return [dx / L, dy / L];
        }
        var u1 = unit(v, n1), u2 = unit(v, n2);
        var q = Math.min(10, Math.min(Math.abs(n1[0] - v[0]), Math.abs(n2[0] - v[0]), 10));
        q = 10;
        var q1 = [v[0] + u1[0] * q, v[1] + u1[1] * q];
        var q3 = [v[0] + u2[0] * q, v[1] + u2[1] * q];
        var q2 = [q1[0] + u2[0] * q, q1[1] + u2[1] * q];
        inner += "<path d='M " + R(q1[0]) + ' ' + R(q1[1]) + ' L ' + R(q2[0]) + ' ' + R(q2[1]) + ' L ' + R(q3[0]) + ' ' + R(q3[1]) + "' fill='none' stroke='" + C.terra + "' stroke-width='2'/>";
      }
    }
    // 같음 표시
    if (opt.ticks) {
      for (var si = 0; si < 4; si++) {
        var n = opt.ticks[si] || 0;
        if (!n) continue;
        var a = P[si], b = P[(si + 1) % 4];
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        var dx = b[0] - a[0], dy = b[1] - a[1];
        var L = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / L, ny = dx / L;
        for (var k2 = 0; k2 < n; k2++) {
          var off = (k2 - (n - 1) / 2) * 4;
          inner += LN(mx + dx / L * off - nx * 5, my + dy / L * off - ny * 5, mx + dx / L * off + nx * 5, my + dy / L * off + ny * 5, { stroke: C.terra, w: 2 });
        }
      }
    }
    var vl = opt.vlabels || [];
    for (var i = 0; i < 4; i++) {
      if (!vl[i]) continue;
      var dx2 = P[i][0] - G[0], dy2 = P[i][1] - G[1];
      var L2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
      inner += T(P[i][0] + dx2 / L2 * 19, P[i][1] + dy2 / L2 * 19 + 4, vl[i], { fill: labFill(vl[i]), size: 11, weight: '800' });
    }
    var sl = opt.slabels || [];
    for (var s2 = 0; s2 < 4; s2++) {
      if (!sl[s2]) continue;
      var a2 = P[s2], b2 = P[(s2 + 1) % 4];
      var mx2 = (a2[0] + b2[0]) / 2, my2 = (a2[1] + b2[1]) / 2;
      var ddx = mx2 - G[0], ddy = my2 - G[1];
      var LL = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
      inner += T(mx2 + ddx / LL * 16, my2 + ddy / LL * 16 + 4, sl[s2], { fill: labFill(sl[s2]), size: 11, weight: '800' });
    }
    return svgBox(inner);
  }

  /* ------------------------------ 격자 SVG (도형의 이동) ------------------------------ */
  var GRID = { x0: 46, y0: 24, cell: 27, cols: 7, rows: 5 };
  function gridSVG(opt) {
    opt = opt || {};
    var g = GRID;
    var W = g.cols * g.cell, H = g.rows * g.cell;
    function px(x) { return g.x0 + x * g.cell; }
    function py(y) { return g.y0 + (g.rows - y) * g.cell; }
    var inner = '';
    for (var i = 0; i <= g.cols; i++) inner += LN(px(i), g.y0, px(i), g.y0 + H, { stroke: C.sand, w: 1 });
    for (var j = 0; j <= g.rows; j++) inner += LN(g.x0, g.y0 + j * g.cell, g.x0 + W, g.y0 + j * g.cell, { stroke: C.sand, w: 1 });
    inner += "<rect x='" + g.x0 + "' y='" + g.y0 + "' width='" + W + "' height='" + H + "' fill='none' stroke='" + C.navy + "' stroke-width='1.6' rx='3'/>";
    for (var xi = 1; xi <= g.cols; xi++) inner += T(px(xi), g.y0 + H + 15, String(xi), { size: 9, fill: C.navy });
    for (var yj = 1; yj <= g.rows; yj++) inner += T(g.x0 - 11, py(yj) + 3, String(yj), { size: 9, fill: C.navy });
    if (opt.axis === 'v') inner += LN(px(4), g.y0 + 2, px(4), g.y0 + H - 2, { stroke: C.amber, w: 2.4, dash: '6 4' });
    if (opt.axis === 'h') inner += LN(g.x0 + 2, py(3), g.x0 + W - 2, py(3), { stroke: C.amber, w: 2.4, dash: '6 4' });
    if (opt.center) {
      inner += CIRC(px(4), py(3), 4.5, { fill: C.terra });
      inner += T(px(4) + 11, py(3) - 8, 'O', { size: 11, fill: C.terra, weight: '800' });
    }
    (opt.pts || []).forEach(function (p) {
      var X = px(p.x), Y = py(p.y);
      var col = p.color || C.navy;
      inner += CIRC(X, Y, 5.5, { fill: col, stroke: C.paper, w: 1.5 });
      inner += T(X + (p.dx == null ? -10 : p.dx), Y + (p.dy == null ? -8 : p.dy), p.label, { size: 12, fill: col, weight: '800' });
    });
    return svgBox(inner);
  }

  /* ------------------------------ 막대그래프 SVG ------------------------------ */
  function barSVG(ds, opt) {
    opt = opt || {};
    var x0 = 46, xRight = 264, yTop = 34, yBase = 148, ticks = 5;
    var step = (yBase - yTop) / ticks;
    var inner = '';
    if (ds.title) inner += T(142, 20, ds.title, { size: 12, fill: C.navy, weight: '800' });
    if (ds.unit) inner += T(x0 - 4, 30, '단위: ' + ds.unit, { size: 8.5, fill: C.terra, weight: '700', anchor: 'start' });
    for (var i = 0; i <= ticks; i++) {
      var y = yBase - i * step;
      inner += LN(x0, y, xRight, y, { stroke: i === 0 ? C.navy : C.sand, w: i === 0 ? 2 : 1 });
      if (!opt.hideTicks) inner += T(x0 - 8, y + 3.5, String(i * ds.scale), { size: 9, fill: C.navy, anchor: 'end' });
      else if (i === 0) inner += T(x0 - 8, y + 3.5, '0', { size: 9, fill: C.navy, anchor: 'end' });
    }
    inner += LN(x0, yTop - 4, x0, yBase, { stroke: C.navy, w: 2 });
    var n = ds.cats.length;
    var slot = (xRight - x0 - 8) / n;
    var bw = Math.min(30, slot * 0.55);
    var cols = [C.terra, C.sage, C.amber, C.navy];
    for (var k = 0; k < n; k++) {
      var v = ds.vals[k];
      var h = v / ds.scale * step;
      var cx = x0 + 8 + slot * k + slot / 2;
      inner += "<rect x='" + R(cx - bw / 2) + "' y='" + R(yBase - h) + "' width='" + bw + "' height='" + R(h) + "' rx='4' fill='" + cols[k % 4] + "' opacity='0.92'/>";
      inner += T(cx, yBase + 16, ds.cats[k], { size: 10, fill: C.navy, weight: '700' });
    }
    return svgBox(inner);
  }

  /* ------------------------------ 꺾은선그래프 SVG ------------------------------ */
  function lineSVG(ds, opt) {
    opt = opt || {};
    var x0 = 46, xRight = 264, yTop = 30, yBase = 148, ticks = 5;
    var step = (yBase - yTop) / ticks;
    var inner = '';
    if (ds.title) inner += T(142, 19, ds.title, { size: 12, fill: C.navy, weight: '800' });
    if (ds.unit) inner += T(x0 - 4, 28, '단위: ' + ds.unit, { size: 8.5, fill: C.terra, weight: '700', anchor: 'start' });
    for (var i = 0; i <= ticks; i++) {
      var y = yBase - i * step;
      inner += LN(x0, y, xRight, y, { stroke: i === 0 ? C.navy : C.sand, w: i === 0 ? 2 : 1 });
      if (!opt.hideTicks) inner += T(x0 - 8, y + 3.5, String(i * ds.scale), { size: 9, fill: C.navy, anchor: 'end' });
      else if (i === 0) inner += T(x0 - 8, y + 3.5, '0', { size: 9, fill: C.navy, anchor: 'end' });
    }
    inner += LN(x0, yTop - 2, x0, yBase, { stroke: C.navy, w: 2 });
    var n = ds.cats.length;
    var slot = (xRight - x0 - 12) / n;
    var px = function (i) { return x0 + 12 + slot * i + slot / 2; };
    var py = function (v) { return yBase - (v / ds.scale) * step; };
    for (var k = 0; k < n; k++) {
      inner += LN(px(k), yTop, px(k), yBase, { stroke: C.sand, w: 1, dash: '2 5' });
    }
    var pts = [];
    for (var m = 0; m < n; m++) pts.push([px(m), py(ds.vals[m])]);
    inner += "<polyline points='" + pts.map(function (p) { return R(p[0]) + ',' + R(p[1]); }).join(' ') + "' fill='none' stroke='" + C.terra + "' stroke-width='2.6' stroke-linejoin='round' stroke-linecap='round'/>";
    for (var d = 0; d < n; d++) {
      inner += CIRC(pts[d][0], pts[d][1], 4.6, { fill: C.terra, stroke: C.paper, w: 1.6 });
      inner += T(px(d), yBase + 16, ds.cats[d], { size: 10, fill: C.navy, weight: '700' });
    }
    return svgBox(inner);
  }

  /* ------------------------------ 다각형 SVG ------------------------------ */
  function polySVG(n, opt) {
    opt = opt || {};
    var cx = 140, cy = 94;
    var rad = n <= 4 ? 58 : (n <= 6 ? 60 : 56);
    var start = (n % 2 === 0) ? (-Math.PI / 2 + Math.PI / n) : (-Math.PI / 2);
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = start + i * 2 * Math.PI / n;
      pts.push([R(cx + rad * Math.cos(a)), R(cy + rad * Math.sin(a))]);
    }
    var inner = POLY(pts, { fill: C.paper, stroke: C.navy, w: 2.4 });
    pts.forEach(function (p) { inner += CIRC(p[0], p[1], 2.8, { fill: C.navy }); });
    if (opt.sideLabel) {
      // 가장 아래에 있는 변의 바깥쪽에 변의 길이 표시
      var bi = 0, bestY = -1;
      for (var s = 0; s < n; s++) {
        var a1 = pts[s], b1 = pts[(s + 1) % n];
        var my = (a1[1] + b1[1]) / 2;
        if (my > bestY) { bestY = my; bi = s; }
      }
      var p1 = pts[bi], p2 = pts[(bi + 1) % n];
      var mx = (p1[0] + p2[0]) / 2, my2 = (p1[1] + p2[1]) / 2;
      // 아래쪽 바깥으로
      var below = my2 >= cy - 4;
      inner += T(mx, below ? my2 + 20 : my2 - 12, opt.sideLabel, { fill: labFill(opt.sideLabel), size: 11, weight: '800' });
    }
    if (opt.caption) inner += T(140, 170, opt.caption, { size: 10, fill: C.terra, weight: '700' });
    return svgBox(inner);
  }

  /* ------------------------------ 공통 오답 도우미 ------------------------------ */
  function degWrong(d) {
    var cands = [d + 30, d - 30, 180 - d, d / 2, d * 2, 90, 180, 360 - d, d + 15, d - 15].map(Math.round);
    var out = [];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c > 0 && c < 360 && c !== d && out.indexOf(c) < 0) out.push(c);
      if (out.length === 3) break;
    }
    var k = 5;
    while (out.length < 3) {
      var c2 = d + k;
      if (c2 > 0 && c2 < 360 && c2 !== d && out.indexOf(c2) < 0) out.push(c2);
      k += 5;
    }
    return out.map(function (x) { return x + '°'; });
  }
  function F(make, bank, rand) {
    return { make: make, bank: bank, rand: rand };
  }

  var SPECS = {};
  /* ======================================================================
     UNIT 1. angles — 각도 (60문제: L1~L4 각 15문제)
     ====================================================================== */
  var ANG_TYPES = ['예각', '직각', '둔각', '평각'];
  function angType(d) { return d < 90 ? '예각' : d === 90 ? '직각' : d < 180 ? '둔각' : '평각'; }
  function angOther(t) { return ANG_TYPES.filter(function (x) { return x !== t; }); }

  var angClassifyDeg = F(
    function (p) {
      var t = angType(p.d);
      return {
        prompt: '각도가 ' + p.d + '°인 각은 어떤 각인가요?',
        svg: angleSVG(p.d, '?'),
        ans: t,
        wrong: angOther(t),
        hint: '0°·90°·180°를 기준으로 각의 종류를 나누어 생각해 보세요.',
        steps: [
          '예각은 90°보다 작은 각, 직각은 90°, 둔각은 90°보다 크고 180°보다 작은 각, 평각은 180°인 각입니다.',
          p.d + '°는 ' + t + '의 조건에 맞습니다.',
          '따라서 정답은 ' + t + '입니다.'
        ]
      };
    },
    [{ d: 55 }, { d: 90 }, { d: 140 }, { d: 180 }],
    function (rng) {
      return { d: pick(rng, [30, 40, 50, 60, 75, 85, 90, 95, 105, 120, 135, 145, 160, 170, 180]) };
    }
  );

  var angDefineRange = F(
    function (p) {
      if (p.k === 'acuteMax') {
        return {
          prompt: '예각은 0°보다 크고 몇 도보다 작은 각인가요?',
          svg: angleSVG(50, '?'),
          ans: '90°',
          wrong: ['180°', '120°', '45°'],
          hint: '직각보다 작은 각이에요. 직각의 크기를 기준으로 생각해 보세요.',
          steps: ['예각은 0°보다 크고 90°보다 작은 각입니다.', '직각이 90°이므로 예각은 90°보다 작습니다.', '따라서 정답은 90°입니다.']
        };
      }
      if (p.k === 'obtuseMax') {
        return {
          prompt: '둔각은 90°보다 크고 몇 도보다 작은 각인가요?',
          svg: angleSVG(130, '?'),
          ans: '180°',
          wrong: ['90°', '360°', '270°'],
          hint: '직각보다 크고 평각보다 작은 각이에요. 평각의 크기를 기준으로 생각해 보세요.',
          steps: ['둔각은 90°보다 크고 180°보다 작은 각입니다.', '평각이 180°이므로 둔각은 180°보다 작습니다.', '따라서 정답은 180°입니다.']
        };
      }
      if (p.k === 'rightSize') {
        return {
          prompt: '직각의 크기는 몇 도인가요?',
          svg: angleSVG(90, '?'),
          ans: '90°',
          wrong: ['45°', '60°', '180°'],
          hint: '직사각형의 한 각과 크기가 같아요.',
          steps: ['직각은 종이를 반듯하게 접었을 때 생기는 각으로 90°입니다.', '따라서 정답은 90°입니다.']
        };
      }
      return {
        prompt: '평각의 크기는 몇 도인가요?',
        svg: angleSVG(180, '?'),
        ans: '180°',
        wrong: ['90°', '360°', '270°'],
        hint: '직각 두 개를 이어 붙인 각과 같아요.',
        steps: ['평각은 직선처럼 펼쳐진 각으로 180°입니다.', '따라서 정답은 180°입니다.']
      };
    },
    [{ k: 'acuteMax' }, { k: 'obtuseMax' }, { k: 'rightSize' }, { k: 'flatSize' }],
    function (rng) { return { k: pick(rng, ['acuteMax', 'obtuseMax', 'rightSize', 'flatSize']) }; }
  );

  var angDiagramType = F(
    function (p) {
      var t = angType(p.d);
      var nm = p.nm || ['ㄱ', 'ㄴ', 'ㄷ'];
      return {
        prompt: '그림의 각 ' + nm.join('') + '은 어떤 각인가요?',
        svg: angleSVG(p.d, '?', { names: nm }),
        ans: t,
        wrong: angOther(t),
        hint: '90°를 기준으로 더 작은지, 같은지, 큰지, 180°인지 살펴보세요.',
        steps: [
          '그림의 각을 90°와 비교합니다.',
          p.d + '°는 ' + t + '의 조건에 맞습니다.',
          '따라서 정답은 ' + t + '입니다.'
        ]
      };
    },
    [{ d: 35, nm: ['ㄱ', 'ㄴ', 'ㄷ'] }, { d: 90, nm: ['ㄹ', 'ㅁ', 'ㅂ'] }, { d: 125, nm: ['ㅅ', 'ㅇ', 'ㅈ'] }, { d: 170, nm: ['ㅊ', 'ㅋ', 'ㅌ'] }],
    function (rng) { return { d: pick(rng, [25, 45, 60, 80, 90, 100, 115, 135, 150, 165]), nm: pick(rng, [['ㄱ', 'ㄴ', 'ㄷ'], ['ㄹ', 'ㅁ', 'ㅂ'], ['ㅅ', 'ㅇ', 'ㅈ'], ['ㅊ', 'ㅋ', 'ㅌ']]) }; }
  );

  var angClock = F(
    function (p) {
      var raw = (p.h % 12) * 30;
      var d = raw <= 180 ? raw : 360 - raw;
      var steps = p.h <= 6
        ? ['시침과 분침 사이는 ' + p.h + '칸 떨어져 있습니다.', '한 칸은 30°이므로 ' + p.h + '×30°=' + d + '°입니다.']
        : [p.h + '시이면 두 바늘이 이루는 각은 ' + p.h + '×30°=' + raw + '°입니다.', '작은 각은 360°-' + raw + '°=' + d + '°입니다.'];
      return {
        prompt: '시계가 ' + p.h + '시를 가리킬 때, 시침과 분침이 이루는 작은 각은 몇 도인가요?',
        svg: clockSVG(p.h, 0, true),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '시계 한 칸(1시간)의 각도는 30°예요. 두 바늘이 이루는 작은 각을 구해요.',
        steps: steps
      };
    },
    [{ h: 3 }, { h: 6 }, { h: 9 }],
    function (rng) { return { h: pick(rng, [3, 6, 9]) }; }
  );

  var angTriMissing = F(
    function (p) {
      var a = p.a, b = p.b, c = 180 - a - b;
      return {
        prompt: '아래 삼각형에서 두 각의 크기가 ' + a + '°, ' + b + '°입니다. 나머지 한 각의 크기는 몇 도인가요?',
        svg: triSVG([a, b, c], { vlabels: [a + '°', b + '°', '?'] }),
        ans: c + '°',
        wrong: degWrong(c),
        hint: '삼각형의 세 각의 크기의 합은 180°예요. 두 각을 더한 만큼을 180°에서 빼요.',
        steps: [
          '삼각형의 세 각의 크기의 합은 180°입니다.',
          a + '° + ' + b + '° = ' + (a + b) + '°',
          '180° - ' + (a + b) + '° = ' + c + '°'
        ]
      };
    },
    [{ a: 55, b: 65 }, { a: 40, b: 90 }, { a: 35, b: 75 }, { a: 100, b: 45 }, { a: 60, b: 60 }, { a: 25, b: 110 }, { a: 80, b: 30 }, { a: 52, b: 68 }],
    function (rng) {
      var a, b, c;
      do {
        a = ri(rng, 5, 18) * 5;
        b = ri(rng, 5, 18) * 5;
        c = 180 - a - b;
      } while (c < 20 || c > 110 || a === b && a === 90);
      return { a: a, b: b };
    }
  );

  var angSumTwo = F(
    function (p) {
      var s = p.a + p.b;
      return {
        prompt: '두 각의 크기가 각각 ' + p.a + '°와 ' + p.b + '°입니다. 두 각도의 합은 몇 도인가요?',
        svg: twoAnglesSVG(p.a, p.b),
        ans: s + '°',
        wrong: [(s + 10) + '°', (s - 10) + '°', Math.abs(p.a - p.b) + '°'],
        hint: '두 각도를 더하면 합이 돼요. 일의 자리부터 차근차근 더해 보세요.',
        steps: [p.a + '° + ' + p.b + '° = ' + s + '°', '따라서 두 각도의 합은 ' + s + '°입니다.']
      };
    },
    [{ a: 38, b: 47 }, { a: 65, b: 85 }],
    function (rng) {
      var a, b;
      do { a = ri(rng, 2, 12) * 5; b = ri(rng, 2, 12) * 5; } while (a === b || a + b > 170);
      return { a: a, b: b };
    }
  );

  var angDiffTwo = F(
    function (p) {
      var d = p.a - p.b;
      return {
        prompt: '한 각은 ' + p.a + '°이고 다른 각은 ' + p.b + '°입니다. 두 각도의 차는 몇 도인가요?',
        svg: twoAnglesSVG(p.a, p.b),
        ans: d + '°',
        wrong: [(p.a + p.b) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '큰 각에서 작은 각을 빼면 두 각도의 차가 돼요.',
        steps: [p.a + '° - ' + p.b + '° = ' + d + '°', '따라서 두 각도의 차는 ' + d + '°입니다.']
      };
    },
    [{ a: 125, b: 40 }, { a: 136, b: 48 }],
    function (rng) {
      var b = ri(rng, 4, 12) * 5;
      var a = b + ri(rng, 3, 16) * 5;
      if (a > 170) a = 170;
      return { a: a, b: b };
    }
  );

  var angRightSplit = F(
    function (p) {
      var d = 90 - p.p;
      return {
        prompt: '직각을 두 각으로 나누었을 때 한 각이 ' + p.p + '°이면 다른 각은 몇 도인가요?',
        svg: splitAngleSVG(90, p.p, { partLabel: p.p + '°', otherLabel: '?' }),
        ans: d + '°',
        wrong: [(180 - p.p) + '°', (90 + p.p) + '°', (p.p + 10) + '°'],
        hint: '직각은 90°예요. 전체 각에서 한 각의 크기를 빼요.',
        steps: ['직각의 크기는 90°입니다.', '90° - ' + p.p + '° = ' + d + '°']
      };
    },
    [{ p: 32 }],
    function (rng) { var p; do { p = ri(rng, 2, 16) * 5; } while (p === 45); return { p: p }; }
  );

  var angFlatSplit = F(
    function (p) {
      var d = 180 - p.p;
      return {
        prompt: '평각을 두 각으로 나누었을 때 한 각이 ' + p.p + '°이면 다른 각은 몇 도인가요?',
        svg: splitAngleSVG(180, p.p, { partLabel: p.p + '°', otherLabel: '?' }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '평각은 180°예요. 180°에서 한 각을 빼요.',
        steps: ['평각의 크기는 180°입니다.', '180° - ' + p.p + '° = ' + d + '°']
      };
    },
    [{ p: 115 }],
    function (rng) { return { p: ri(rng, 16, 34) * 5 }; }
  );

  var angRightTri = F(
    function (p) {
      var d = 90 - p.x;
      return {
        prompt: '직각삼각형에서 한 예각이 ' + p.x + '°일 때 다른 예각은 몇 도인가요?',
        svg: triSVG([d, 90, p.x], { vlabels: ['?', '', p.x + '°'], right: 1 }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '직각삼각형에는 직각이 하나 있어요. 삼각형의 세 각의 합은 180°예요.',
        steps: ['직각삼각형의 한 각은 90°입니다.', '180° - 90° - ' + p.x + '° = ' + d + '°']
      };
    },
    [{ x: 35 }],
    function (rng) { return { x: ri(rng, 4, 16) * 5 }; }
  );

  var angQuadFourth = F(
    function (p) {
      var d = 360 - p.a - p.b - p.c;
      return {
        prompt: '사각형에서 세 각의 크기가 각각 ' + p.a + '°, ' + p.b + '°, ' + p.c + '°입니다. 나머지 한 각의 크기는 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.b + '°', p.c + '°', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 크기의 합은 360°예요. 세 각을 더한 만큼을 360°에서 빼요.',
        steps: [
          '사각형의 네 각의 크기의 합은 360°입니다.',
          p.a + '° + ' + p.b + '° + ' + p.c + '° = ' + (p.a + p.b + p.c) + '°',
          '360° - ' + (p.a + p.b + p.c) + '° = ' + d + '°'
        ]
      };
    },
    [{ a: 85, b: 95, c: 100 }, { a: 110, b: 70, c: 80 }, { a: 65, b: 115, c: 95 }, { a: 90, b: 90, c: 105 }],
    function (rng) {
      var a, b, c, d;
      do {
        a = ri(rng, 10, 22) * 5;
        b = ri(rng, 10, 22) * 5;
        c = ri(rng, 10, 22) * 5;
        d = 360 - a - b - c;
      } while (d < 50 || d > 140);
      return { a: a, b: b, c: c };
    }
  );

  var angQuadEqualPair3 = F(
    function (p) {
      var d = (360 - 2 * p.a) / 2;
      return {
        prompt: '사각형에서 두 각이 각각 ' + p.a + '°이고 나머지 두 각의 크기가 같습니다. 나머지 한 각의 크기는 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.a + '°', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요. 같은 두 각을 빼고 남은 것을 반으로 나눠요.',
        steps: [
          '사각형의 네 각의 크기의 합은 360°입니다.',
          '360° - ' + p.a + '° - ' + p.a + '° = ' + (360 - 2 * p.a) + '°',
          (360 - 2 * p.a) + '° ÷ 2 = ' + d + '°'
        ]
      };
    },
    [{ a: 100 }, { a: 105 }],
    function (rng) { return { a: pick(rng, [95, 110, 120, 125]) }; }
  );

  var angQuadSum = F(
    function () {
      return {
        prompt: '사각형의 네 각의 크기의 합은 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: ['?', '?', '?', '?'] }),
        ans: '360°',
        wrong: ['180°', '270°', '540°'],
        hint: '사각형을 대각선으로 나누어 삼각형 두 개로 생각해 보세요.',
        steps: ['사각형은 대각선으로 삼각형 두 개로 나눌 수 있습니다.', '삼각형의 세 각의 합은 180°이므로 180°×2=360°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var angClock3 = F(
    function (p) {
      var raw = (p.h % 12) * 30;
      var d = raw <= 180 ? raw : 360 - raw;
      var steps = p.h <= 6
        ? ['시침과 분침 사이는 ' + p.h + '칸 떨어져 있습니다.', '한 칸은 30°이므로 ' + p.h + '×30°=' + d + '°입니다.']
        : [p.h + '시이면 두 바늘이 이루는 각은 ' + p.h + '×30°=' + raw + '°입니다.', '작은 각은 360°-' + raw + '°=' + d + '°입니다.'];
      return {
        prompt: '시계가 ' + p.h + '시를 가리킬 때, 시침과 분침이 이루는 작은 각은 몇 도인가요?',
        svg: clockSVG(p.h, 0, true),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '시계 한 칸(1시간)의 각도는 30°예요. 두 바늘이 이루는 작은 각을 구해요.',
        steps: steps
      };
    },
    [{ h: 2 }, { h: 4 }, { h: 5 }, { h: 7 }, { h: 8 }],
    function (rng) { return { h: pick(rng, [2, 4, 5, 7, 8]) }; }
  );

  var angWordAdd = F(
    function (p) {
      var d = p.base + p.diff;
      return {
        prompt: '민지가 잰 각은 ' + p.base + '°이고, 지민이의 각은 민지보다 ' + p.diff + '° 더 큽니다. 지민이의 각은 몇 도인가요?',
        svg: twoAnglesSVG(p.base, d, p.base + '°', '?'),
        ans: d + '°',
        wrong: [(p.base - p.diff) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '민지보다 더 큰 각이므로 두 수를 더해요.',
        steps: ['민지의 각 ' + p.base + '°에 ' + p.diff + '°를 더합니다.', p.base + '° + ' + p.diff + '° = ' + d + '°']
      };
    },
    [{ base: 68, diff: 27 }],
    function (rng) { return { base: ri(rng, 8, 14) * 5, diff: ri(rng, 3, 7) * 5 }; }
  );

  var angWordSub = F(
    function (p) {
      var d = p.sub + p.res;
      return {
        prompt: '어떤 각에서 ' + p.sub + '°를 뺐더니 ' + p.res + '°가 되었습니다. 어떤 각은 몇 도인가요?',
        svg: splitAngleSVG(d, p.sub, { partLabel: p.sub + '°', otherLabel: p.res + '°', totalLabel: '?' }),
        ans: d + '°',
        wrong: [Math.abs(p.res - p.sub) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '뺀 각과 남은 각을 다시 더하면 처음 각이 돼요.',
        steps: ['처음 각을 □라고 하면 □ - ' + p.sub + '° = ' + p.res + '°입니다.', '□ = ' + p.sub + '° + ' + p.res + '° = ' + d + '°']
      };
    },
    [{ sub: 38, res: 95 }],
    function (rng) { return { sub: ri(rng, 5, 12) * 5, res: ri(rng, 12, 20) * 5 }; }
  );

  var angIsoRight = F(
    function () {
      return {
        prompt: '삼각형에서 한 각이 90°이고 다른 두 각의 크기가 같을 때, 한 각의 크기는 몇 도인가요?',
        svg: triSVG([45, 90, 45], { vlabels: ['?', '', '?'], right: 1, ticks: [1, 1, 0] }),
        ans: '45°',
        wrong: ['90°', '60°', '30°'],
        hint: '삼각형의 세 각의 합은 180°예요. 직각을 빼고 남은 각을 반으로 나눠요.',
        steps: ['삼각형의 세 각의 합은 180°입니다.', '180° - 90° = 90°', '90° ÷ 2 = 45°']
      };
    },
    [{}],
    function () { return {}; }
  );

  var angIsoApex = F(
    function (p) {
      var d = (180 - p.a) / 2;
      return {
        prompt: '이등변삼각형에서 꼭지각이 ' + p.a + '°일 때, 두 밑각 중 한 각의 크기는 몇 도인가요?',
        svg: triSVG([d, d, p.a], { vlabels: ['?', '?', p.a + '°'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.a) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '이등변삼각형의 두 밑각의 크기는 같아요. 삼각형의 세 각의 합은 180°예요.',
        steps: ['이등변삼각형의 두 밑각의 크기는 같습니다.', '180° - ' + p.a + '° = ' + (180 - p.a) + '°', (180 - p.a) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ a: 40 }, { a: 100 }],
    function (rng) { return { a: ri(rng, 2, 14) * 10 }; }
  );

  var angIsoBase = F(
    function (p) {
      var d = 180 - 2 * p.b;
      return {
        prompt: '이등변삼각형에서 한 밑각이 ' + p.b + '°일 때, 꼭지각의 크기는 몇 도인가요?',
        svg: triSVG([p.b, p.b, d], { vlabels: [p.b + '°', p.b + '°', '?'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.b) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '이등변삼각형의 두 밑각의 크기는 같아요. 두 밑각을 더한 만큼을 180°에서 빼요.',
        steps: ['두 밑각의 크기가 같으므로 ' + p.b + '° + ' + p.b + '° = ' + (2 * p.b) + '°입니다.', '180° - ' + (2 * p.b) + '° = ' + d + '°']
      };
    },
    [{ b: 55 }, { b: 65 }],
    function (rng) { return { b: pick(rng, [25, 30, 35, 40, 45, 50, 60, 70, 75]) }; }
  );

  var angSumDiffBig = F(
    function (p) {
      var big = (p.sum + p.diff) / 2;
      var small = (p.sum - p.diff) / 2;
      return {
        prompt: '두 각의 합이 ' + p.sum + '°이고 차가 ' + p.diff + '°입니다. 두 각 중 큰 각은 몇 도인가요?',
        svg: iconSVG('∠', '합과 차'),
        ans: big + '°',
        wrong: [small + '°', (big + 10) + '°', (big - 10) + '°'],
        hint: '큰 각과 작은 각을 더하면 합, 빼면 차가 돼요. 합과 차를 더해 반으로 나눠 보세요.',
        steps: ['큰 각 = (합 + 차) ÷ 2', '(' + p.sum + '° + ' + p.diff + '°) ÷ 2 = ' + big + '°', '작은 각은 ' + small + '°입니다.']
      };
    },
    [{ sum: 150, diff: 30 }],
    function (rng) {
      var small, diff, sum;
      do { diff = ri(rng, 2, 8) * 10; small = ri(rng, 3, 10) * 10; sum = 2 * small + diff; } while (sum > 170);
      return { sum: sum, diff: diff };
    }
  );

  var angSumDiffSmall = F(
    function (p) {
      var big = (p.sum + p.diff) / 2;
      var small = (p.sum - p.diff) / 2;
      return {
        prompt: '두 각의 합이 ' + p.sum + '°이고 차가 ' + p.diff + '°입니다. 두 각 중 작은 각은 몇 도인가요?',
        svg: iconSVG('∠', '합과 차'),
        ans: small + '°',
        wrong: [big + '°', (small + 10) + '°', (small - 10) + '°'],
        hint: '큰 각과 작은 각을 더하면 합, 빼면 차가 돼요. 합에서 차를 빼고 반으로 나눠 보세요.',
        steps: ['작은 각 = (합 - 차) ÷ 2', '(' + p.sum + '° - ' + p.diff + '°) ÷ 2 = ' + small + '°', '큰 각은 ' + big + '°입니다.']
      };
    },
    [{ sum: 120, diff: 40 }],
    function (rng) {
      var small, diff, sum;
      do { diff = ri(rng, 2, 6) * 10; small = ri(rng, 3, 8) * 10; sum = 2 * small + diff; } while (sum > 170);
      return { sum: sum, diff: diff };
    }
  );

  var angTriDiff = F(
    function (p) {
      var rem = 180 - p.big;
      var small = (rem - p.diff) / 2;
      var large = (rem + p.diff) / 2;
      return {
        prompt: '삼각형에서 가장 큰 각이 ' + p.big + '°이고 나머지 두 각의 차가 ' + p.diff + '°입니다. 나머지 두 각 중 작은 각은 몇 도인가요?',
        svg: triSVG([small, large, p.big], { vlabels: ['?', '?', p.big + '°'] }),
        ans: small + '°',
        wrong: [large + '°', (small + 10) + '°', (small - 10) + '°'],
        hint: '삼각형의 세 각의 합은 180°예요. 가장 큰 각을 빼면 나머지 두 각의 합이 나와요.',
        steps: [
          '나머지 두 각의 합은 180° - ' + p.big + '° = ' + rem + '°입니다.',
          '작은 각 = (합 - 차) ÷ 2 = (' + rem + '° - ' + p.diff + '°) ÷ 2 = ' + small + '°'
        ]
      };
    },
    [{ big: 100, diff: 20 }],
    function (rng) {
      var big, diff, rem;
      do { big = ri(rng, 9, 13) * 10; diff = ri(rng, 1, 3) * 10; rem = 180 - big; } while (diff >= rem - 20);
      return { big: big, diff: diff };
    }
  );

  var angRepeatAngle = F(
    function (p) {
      var d = p.base * p.n;
      return {
        prompt: '각도가 ' + p.base + '°인 각을 ' + p.n + '개 이어 붙여 만든 각은 몇 도인가요?',
        svg: angleSVG(d, '?'),
        ans: d + '°',
        wrong: [(d + p.base) + '°', (d - p.base) + '°', (d + 10) + '°'],
        hint: '한 각의 크기를 이어 붙인 개수만큼 더해요. 곱셈으로 구할 수도 있어요.',
        steps: [p.base + '°씩 ' + p.n + '개이므로 ' + p.base + '×' + p.n + '=' + d + '입니다.', '따라서 ' + d + '°입니다.']
      };
    },
    [{ base: 35, n: 4 }],
    function (rng) {
      var base, n;
      do { base = pick(rng, [15, 20, 25, 30, 35, 40, 45]); n = ri(rng, 2, 4); } while (base * n > 170 || base * n < 40);
      return { base: base, n: n };
    }
  );

  var angRepeatToFlat = F(
    function (p) {
      var n = 180 / p.base;
      return {
        prompt: '각도가 ' + p.base + '°인 각을 이어 붙여 평각을 만들려면 몇 개의 각이 필요한가요?',
        svg: angleSVG(p.base, p.base + '°'),
        ans: n + '개',
        wrong: [(n - 1) + '개', (n + 1) + '개', (n + 2) + '개'],
        hint: '평각은 180°예요. 180을 한 각의 크기로 나누어 보세요.',
        steps: ['평각은 180°입니다.', '180° ÷ ' + p.base + '° = ' + n, '따라서 ' + n + '개가 필요합니다.']
      };
    },
    [{ base: 30 }],
    function (rng) { return { base: pick(rng, [20, 30, 36, 45, 60]) }; }
  );

  var angTriPartialSum = F(
    function (p) {
      var d = 180 - p.s;
      return {
        prompt: '삼각형의 세 각 중 두 각의 크기의 합이 ' + p.s + '°일 때, 나머지 한 각의 크기는 몇 도인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '삼각형의 세 각의 합은 180°예요. 두 각의 합을 빼면 나머지 각이 나와요.',
        steps: ['삼각형의 세 각의 합은 180°입니다.', '180° - ' + p.s + '° = ' + d + '°']
      };
    },
    [{ s: 115 }],
    function (rng) { return { s: ri(rng, 8, 30) * 5 }; }
  );

  var angQuadPartialSum = F(
    function (p) {
      var d = 360 - p.s;
      return {
        prompt: '사각형의 네 각 중 세 각의 크기의 합이 ' + p.s + '°일 때, 나머지 한 각의 크기는 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: ['?', '?', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요. 세 각의 합을 빼면 나머지 각이 나와요.',
        steps: ['사각형의 네 각의 합은 360°입니다.', '360° - ' + p.s + '° = ' + d + '°']
      };
    },
    [{ s: 280 }],
    function (rng) { return { s: ri(rng, 46, 66) * 5 }; }
  );

  var angClock330 = F(
    function (p) {
      var hourA = p.h * 30 + 0.5 * p.m;
      var minA = p.m * 6;
      var diff = Math.abs(hourA - minA);
      var d = Math.min(diff, 360 - diff);
      return {
        prompt: '시계가 ' + p.h + '시 ' + p.m + '분을 가리킬 때, 시침과 분침이 이루는 작은 각은 몇 도인가요?',
        svg: clockSVG(p.h, p.m, true),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '분침이 30분이면 6을 가리키고, 시침은 두 숫자 사이의 반 칸만큼 더 움직여요. 한 칸은 30°예요.',
        steps: [
          '시침의 위치: ' + p.h + '×30° + 30×0.5° = ' + hourA + '°',
          '분침의 위치: 30×6° = ' + minA + '°',
          '두 바늘의 차: ' + Math.max(hourA, minA) + '° - ' + Math.min(hourA, minA) + '° = ' + d + '°'
        ]
      };
    },
    [{ h: 3, m: 30 }],
    function (rng) { return { h: pick(rng, [1, 2, 3, 4, 5, 7, 8, 9, 10]), m: 30 }; }
  );

  var angQuadEqualPair4 = F(
    function (p) {
      var d = (360 - 2 * p.a) / 2;
      return {
        prompt: '사각형에서 두 각이 각각 ' + p.a + '°이고 나머지 두 각의 크기가 같습니다. 나머지 한 각의 크기는 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.a + '°', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요. 같은 두 각을 빼고 남은 것을 반으로 나눠요.',
        steps: [
          '사각형의 네 각의 크기의 합은 360°입니다.',
          '360° - ' + p.a + '° - ' + p.a + '° = ' + (360 - 2 * p.a) + '°',
          (360 - 2 * p.a) + '° ÷ 2 = ' + d + '°'
        ]
      };
    },
    [{ a: 115 }],
    function (rng) { return { a: pick(rng, [90, 95, 110, 120, 125, 130]) }; }
  );

  var angFlatThird = F(
    function (p) {
      var d = 180 - p.a - p.b;
      return {
        prompt: '평각을 세 각으로 나누었을 때 두 각이 ' + p.a + '°와 ' + p.b + '°이면 나머지 한 각은 몇 도인가요?',
        svg: flatThreeSVG(p.a, p.b),
        ans: d + '°',
        wrong: [(180 - p.a) + '°', (180 - p.b) + '°', (p.a + p.b) + '°'],
        hint: '평각은 180°예요. 두 각을 더한 만큼을 180°에서 빼요.',
        steps: [p.a + '° + ' + p.b + '° = ' + (p.a + p.b) + '°', '180° - ' + (p.a + p.b) + '° = ' + d + '°']
      };
    },
    [{ a: 45, b: 60 }],
    function (rng) {
      var a, b;
      do { a = ri(rng, 4, 10) * 5; b = ri(rng, 6, 12) * 5; } while (a + b >= 160 || a === b);
      return { a: a, b: b };
    }
  );

  var angAngleSubtract = F(
    function (p) {
      var d = 180 - p.add;
      return {
        prompt: '어떤 각에 ' + p.add + '°를 더했더니 평각이 되었습니다. 어떤 각은 몇 도인가요?',
        svg: splitAngleSVG(180, p.add, { partLabel: p.add + '°', otherLabel: '?' }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '평각은 180°예요. 180°에서 더한 각을 빼요.',
        steps: ['평각의 크기는 180°입니다.', '180° - ' + p.add + '° = ' + d + '°']
      };
    },
    [{ add: 47 }],
    function (rng) { return { add: ri(rng, 3, 15) * 5 }; }
  );

  SPECS.angles = {
    1: [angClassifyDeg, angDefineRange, angDiagramType, angClock],
    2: [angTriMissing, angSumTwo, angDiffTwo, angRightSplit, angFlatSplit, angRightTri],
    3: [angQuadFourth, angQuadEqualPair3, angQuadSum, angClock3, angWordAdd, angWordSub, angIsoRight],
    4: [angIsoApex, angIsoBase, angSumDiffBig, angSumDiffSmall, angTriDiff, angRepeatAngle, angRepeatToFlat, angTriPartialSum, angQuadPartialSum, angClock330, angQuadEqualPair4, angFlatThird, angAngleSubtract]
  };
  /* ======================================================================
     UNIT 2. transforms — 평면도형의 이동 (60문제: L1~L4 각 15문제)
     격자: 가로 1~7, 세로 1~5 / 돌리기 중심 O(4, 3)
     ====================================================================== */
  function coord(x, y) { return '(' + x + ', ' + y + ')'; }
  function trMove(x, y, dx, dy) { return [x + dx, y + dy]; }
  function trFlipV(x) { return 8 - x; }
  function trFlipH(y) { return 6 - y; }
  function trRotCW(x, y) { return [y + 1, 7 - x]; }
  function trRotCCW(x, y) { return [7 - y, x - 1]; }
  function trRot180(x, y) { return [8 - x, 6 - y]; }
  function trWrongCoords(cands, ax, ay) {
    var out = [];
    var seen = [coord(ax, ay)];
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var c = cands[i];
      if (c[0] < 1 || c[0] > 7 || c[1] < 1 || c[1] > 5) continue;
      var s = coord(c[0], c[1]);
      if (seen.indexOf(s) >= 0) continue;
      seen.push(s);
      out.push(s);
    }
    for (var x = 1; x <= 7 && out.length < 3; x++) {
      for (var y = 1; y <= 5 && out.length < 3; y++) {
        var s2 = coord(x, y);
        if (seen.indexOf(s2) < 0) { seen.push(s2); out.push(s2); }
      }
    }
    return out;
  }
  function trVecText(dx, dy) {
    var parts = [];
    if (dx > 0) parts.push('오른쪽으로 ' + dx + '칸');
    if (dx < 0) parts.push('왼쪽으로 ' + (-dx) + '칸');
    if (dy > 0) parts.push('위로 ' + dy + '칸');
    if (dy < 0) parts.push('아래로 ' + (-dy) + '칸');
    return parts.length ? parts.join(', ') : '그 자리';
  }
  var DIR_LABEL = {
    R: function (k) { return '오른쪽으로 ' + k + '칸 밀기'; },
    L: function (k) { return '왼쪽으로 ' + k + '칸 밀기'; },
    U: function (k) { return '위로 ' + k + '칸 밀기'; },
    D: function (k) { return '아래로 ' + k + '칸 밀기'; }
  };
  function trDirWrong(dir, k) {
    var all = ['R', 'L', 'U', 'D'];
    var out = [];
    all.forEach(function (d) { if (d !== dir) out.push(DIR_LABEL[d](k)); });
    return out;
  }
  function trDirVec(dir, k) {
    if (dir === 'R') return [k, 0];
    if (dir === 'L') return [-k, 0];
    if (dir === 'U') return [0, k];
    return [0, -k];
  }

  /* ---------- L1 ---------- */
  var trnTranslatePoint = F(
    function (p) {
      var v = trDirVec(p.dir, p.k);
      var nx = p.x + v[0], ny = p.y + v[1];
      var cands = [];
      if (p.dir === 'R') cands = [[p.x, p.y + p.k], [p.x - p.k, p.y], [nx, ny + 1], [nx, ny - 1], [p.x + 1, p.y + p.k]];
      if (p.dir === 'L') cands = [[p.x, p.y + p.k], [p.x + p.k, p.y], [nx, ny + 1], [nx, ny - 1], [p.x - 1, p.y + p.k]];
      if (p.dir === 'U') cands = [[p.x + p.k, p.y], [p.x, p.y - p.k], [nx + 1, ny], [nx - 1, ny], [p.x + p.k, p.y + 1]];
      if (p.dir === 'D') cands = [[p.x + p.k, p.y], [p.x, p.y + p.k], [nx + 1, ny], [nx - 1, ny], [p.x + p.k, p.y - 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 ' + DIR_LABEL[p.dir](p.k).replace('밀기', '밀었습니다') + '. 옮겨진 점의 위치는 어디인가요?',
        svg: gridSVG({ pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(nx, ny),
        wrong: trWrongCoords(cands, nx, ny),
        hint: '밀기는 정한 방향으로 칸 수만큼 옮기는 것이에요. 가로와 세로 중 어느 쪽이 움직이는지 확인해요.',
        steps: [
          '점 A' + coord(p.x, p.y) + '에서 ' + DIR_LABEL[p.dir](p.k) + '을 하면 ' + trVecText(v[0], v[1]) + ' 이동합니다.',
          (v[0] !== 0 ? '가로: ' + p.x + (v[0] > 0 ? ' + ' : ' - ') + Math.abs(v[0]) + ' = ' + nx : '가로: 그대로 ' + p.x) +
            (v[1] !== 0 ? ', 세로: ' + p.y + (v[1] > 0 ? ' + ' : ' - ') + Math.abs(v[1]) + ' = ' + ny : ', 세로: 그대로 ' + p.y),
          '따라서 옮겨진 점은 ' + coord(nx, ny) + '입니다.'
        ]
      };
    },
    [
      { x: 2, y: 4, dir: 'R', k: 3 }, { x: 3, y: 2, dir: 'R', k: 2 }, { x: 5, y: 3, dir: 'L', k: 3 },
      { x: 4, y: 2, dir: 'U', k: 2 }, { x: 3, y: 5, dir: 'D', k: 3 }, { x: 6, y: 4, dir: 'L', k: 2 }
    ],
    function (rng) {
      var dir = pick(rng, ['R', 'L', 'U', 'D']);
      var x, y, k, v;
      do {
        x = ri(rng, 1, 7); y = ri(rng, 1, 5); k = ri(rng, 2, 4);
        v = trDirVec(dir, k);
      } while (x + v[0] < 1 || x + v[0] > 7 || y + v[1] < 1 || y + v[1] > 5 || (Math.abs(v[0]) === k && x === 4) || (Math.abs(v[1]) === k && y === 3));
      return { x: x, y: y, dir: dir, k: k };
    }
  );

  var trnDescribeMove = F(
    function (p) {
      var dx = p.bx - p.ax, dy = p.by - p.ay;
      var dir = dx !== 0 ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'U' : 'D');
      var k = Math.abs(dx !== 0 ? dx : dy);
      return {
        prompt: '점 A' + coord(p.ax, p.ay) + '가 점 B' + coord(p.bx, p.by) + '로 옮겨졌습니다. 어떤 이동을 한 것인가요?',
        svg: gridSVG({ pts: [{ x: p.ax, y: p.ay, label: 'A' }, { x: p.bx, y: p.by, label: 'B', color: C.terra }] }),
        ans: DIR_LABEL[dir](k),
        wrong: trDirWrong(dir, k),
        hint: 'A에서 B로 가는 동안 가로가 움직였는지, 세로가 움직였는지 먼저 살펴보세요.',
        steps: [
          'A' + coord(p.ax, p.ay) + '에서 B' + coord(p.bx, p.by) + '로 ' + trVecText(dx, dy) + ' 옮겨졌습니다.',
          '따라서 ' + DIR_LABEL[dir](k) + '입니다.'
        ]
      };
    },
    [
      { ax: 2, ay: 2, bx: 5, by: 2 }, { ax: 5, ay: 2, bx: 5, by: 5 }, { ax: 6, ay: 4, bx: 2, by: 4 },
      { ax: 3, ay: 5, bx: 3, by: 1 }, { ax: 2, ay: 5, bx: 2, by: 2 }
    ],
    function (rng) {
      var dir = pick(rng, ['R', 'L', 'U', 'D']);
      var k = ri(rng, 2, 4), ax, ay, v;
      do {
        ax = ri(rng, 1, 7); ay = ri(rng, 1, 5); v = trDirVec(dir, k);
      } while (ax + v[0] < 1 || ax + v[0] > 7 || ay + v[1] < 1 || ay + v[1] > 5);
      return { ax: ax, ay: ay, bx: ax + v[0], by: ay + v[1] };
    }
  );

  var trnConcept1 = F(
    function (p) {
      if (p.k === 'unchanged') {
        return {
          prompt: '도형을 밀었을 때 변하지 않는 것은 무엇인가요?',
          svg: iconSVG('→', '밀기'),
          ans: '모양과 크기',
          wrong: ['도형의 위치', '꼭짓점의 위치', '놓인 자리'],
          hint: '밀기는 도형을 옮기기만 해요. 도형 자체가 달라지는지 생각해 보세요.',
          steps: ['밀기는 도형을 일정한 방향으로 일정한 거리만큼 옮기는 것입니다.', '옮겨도 도형의 모양과 크기는 그대로입니다.', '따라서 정답은 모양과 크기입니다.']
        };
      }
      if (p.k === 'changed') {
        return {
          prompt: '도형을 밀었을 때 변하는 것은 무엇인가요?',
          svg: iconSVG('→', '밀기'),
          ans: '도형의 위치',
          wrong: ['모양', '크기', '변의 개수'],
          hint: '옮기면 도형이 놓인 자리만 달라져요.',
          steps: ['밀기는 도형을 옮기는 것이므로 놓인 자리가 바뀝니다.', '모양, 크기, 변의 개수는 변하지 않습니다.', '따라서 정답은 도형의 위치입니다.']
        };
      }
      if (p.k === 'shapeSize') {
        return {
          prompt: '도형을 오른쪽으로 4칸 밀면 도형의 모양과 크기는 어떻게 되나요?',
          svg: iconSVG('→', '밀기'),
          ans: '변하지 않습니다',
          wrong: ['커집니다', '작아집니다', '뒤집힙니다'],
          hint: '밀기는 도형을 옮기기만 할 뿐, 모양을 바꾸지 않아요.',
          steps: ['밀기는 도형의 위치만 옮깁니다.', '도형의 모양과 크기는 그대로입니다.', '따라서 정답은 ‘변하지 않습니다’입니다.']
        };
      }
      return {
        prompt: '밀기는 도형을 어느 방향으로 일정한 거리만큼 옮기는 것입니다. 밀기에서 함께 정해야 하는 것은 방향과 무엇인가요?',
        svg: iconSVG('→', '밀기'),
        ans: '거리',
        wrong: ['색깔', '모양', '크기'],
        hint: '얼마나 멀리 옮기는지도 함께 정해야 해요.',
        steps: ['밀기는 방향과 거리를 정해야 합니다.', '정한 방향으로 정한 거리만큼 옮깁니다.', '따라서 정답은 거리입니다.']
      };
    },
    [{ k: 'unchanged' }, { k: 'changed' }, { k: 'shapeSize' }, { k: 'distance' }],
    function (rng) { return { k: pick(rng, ['unchanged', 'changed', 'shapeSize', 'distance']) }; }
  );

  /* ---------- L2 ---------- */
  var trnTranslate2Step = F(
    function (p) {
      var v1 = trDirVec(p.d1, p.k1);
      var v2 = trDirVec(p.d2, p.k2);
      var mx = p.x + v1[0], my = p.y + v1[1];
      var nx = mx + v2[0], ny = my + v2[1];
      var cands = [[p.x + v1[0] + v2[0], p.y], [p.x, p.y + v1[1] + v2[1]], [nx + 1, ny], [nx, ny + 1], [p.x + v2[0], p.y + v2[1]]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 ' + DIR_LABEL[p.d1](p.k1).replace('밀기', '민 다음') + ' ' + DIR_LABEL[p.d2](p.k2).replace('밀기', '밀었습니다') + '. 옮겨진 점의 위치는 어디인가요?',
        svg: gridSVG({ pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(nx, ny),
        wrong: trWrongCoords(cands, nx, ny),
        hint: '첫 번째 밀기를 한 위치를 먼저 구하고, 그 점에서 두 번째 밀기를 해요.',
        steps: [
          '첫 번째: A' + coord(p.x, p.y) + ' → ' + coord(mx, my),
          '두 번째: ' + coord(mx, my) + ' → ' + coord(nx, ny),
          '따라서 옮겨진 점은 ' + coord(nx, ny) + '입니다.'
        ]
      };
    },
    [
      { x: 2, y: 2, d1: 'R', k1: 2, d2: 'U', k2: 3 }, { x: 5, y: 4, d1: 'L', k1: 3, d2: 'D', k2: 2 },
      { x: 3, y: 1, d1: 'R', k1: 4, d2: 'U', k2: 1 }, { x: 6, y: 3, d1: 'L', k1: 2, d2: 'U', k2: 2 }
    ],
    function (rng) {
      var d1, d2, v1, v2, k1, k2, x, y;
      do {
        d1 = pick(rng, ['R', 'L', 'U', 'D']);
        d2 = pick(rng, d1 === 'R' || d1 === 'L' ? ['U', 'D'] : ['R', 'L']);
        v1 = trDirVec(d1, ri(rng, 1, 3));
        v2 = trDirVec(d2, ri(rng, 1, 3));
        k1 = Math.abs(v1[0] || v1[1]); k2 = Math.abs(v2[0] || v2[1]);
        x = ri(rng, 1, 7); y = ri(rng, 1, 5);
      } while (x + v1[0] + v2[0] < 1 || x + v1[0] + v2[0] > 7 || y + v1[1] + v2[1] < 1 || y + v1[1] + v2[1] > 5);
      return { x: x, y: y, d1: d1, k1: k1, d2: d2, k2: k2 };
    }
  );

  var trnFlipV = F(
    function (p) {
      var nx = trFlipV(p.x), ny = p.y;
      var cands = [[p.x, p.y], [nx + 1, ny], [nx - 1, ny], [p.x, ny + 1], [8 - ny, p.x]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 세로선을 기준으로 좌우를 뒤집으면 어디로 옮겨지나요?',
        svg: gridSVG({ axis: 'v', pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(nx, ny),
        wrong: trWrongCoords(cands, nx, ny),
        hint: '세로선을 거울처럼 생각해 보세요. 선에서 같은 거리만큼 반대쪽으로 옮겨져요.',
        steps: [
          '세로선은 x=4인 직선입니다.',
          '점 A' + coord(p.x, p.y) + '은 세로선에서 ' + Math.abs(p.x - 4) + '칸 떨어져 있습니다.',
          '반대쪽으로 같은 거리만큼 가면 ' + coord(nx, ny) + '입니다.'
        ]
      };
    },
    [{ x: 2, y: 3 }, { x: 3, y: 1 }, { x: 6, y: 2 }, { x: 1, y: 4 }],
    function (rng) {
      var x = pick(rng, [1, 2, 3, 5, 6, 7]);
      return { x: x, y: ri(rng, 1, 5) };
    }
  );

  var trnFlipH = F(
    function (p) {
      var nx = p.x, ny = trFlipH(p.y);
      var cands = [[p.x, p.y], [nx + 1, ny], [nx - 1, ny], [nx, ny + 1], [p.x + 1, ny + 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 가로선을 기준으로 위아래를 뒤집으면 어디로 옮겨지나요?',
        svg: gridSVG({ axis: 'h', pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(nx, ny),
        wrong: trWrongCoords(cands, nx, ny),
        hint: '가로선을 거울처럼 생각해 보세요. 선에서 같은 거리만큼 반대쪽으로 옮겨져요.',
        steps: [
          '가로선은 y=3인 직선입니다.',
          '점 A' + coord(p.x, p.y) + '은 가로선에서 ' + Math.abs(p.y - 3) + '칸 떨어져 있습니다.',
          '반대쪽으로 같은 거리만큼 가면 ' + coord(nx, ny) + '입니다.'
        ]
      };
    },
    [{ x: 3, y: 1 }, { x: 5, y: 2 }, { x: 2, y: 4 }],
    function (rng) {
      var y = pick(rng, [1, 2, 4, 5]);
      return { x: ri(rng, 1, 7), y: y };
    }
  );

  var trnConcept2 = F(
    function (p) {
      if (p.k === 'vertical') {
        return {
          prompt: '도형을 좌우로 뒤집을 때 기준이 되는 선은 어느 것인가요?',
          svg: iconSVG('⇋', '뒤집기'),
          ans: '세로선',
          wrong: ['가로선', '대각선', '곡선'],
          hint: '좌우로 뒤집을 때는 위아래로 길게 선 선을 기준으로 해요.',
          steps: ['좌우로 뒤집을 때는 세로선을 기준으로 합니다.', '따라서 정답은 세로선입니다.']
        };
      }
      if (p.k === 'horizontal') {
        return {
          prompt: '도형을 위아래로 뒤집을 때 기준이 되는 선은 어느 것인가요?',
          svg: iconSVG('⇅', '뒤집기'),
          ans: '가로선',
          wrong: ['세로선', '대각선', '곡선'],
          hint: '위아래로 뒤집을 때는 옆으로 길게 누운 선을 기준으로 해요.',
          steps: ['위아래로 뒤집을 때는 가로선을 기준으로 합니다.', '따라서 정답은 가로선입니다.']
        };
      }
      if (p.k === 'axis') {
        return {
          prompt: '뒤집기는 어떤 선을 기준으로 도형을 뒤집는 것인가요?',
          svg: iconSVG('⇋', '뒤집기'),
          ans: '대칭인 선',
          wrong: ['수직인 선', '평행한 선', '짧은 선'],
          hint: '그 선을 따라 접었을 때 양쪽이 서로 겹쳐지는 선이에요.',
          steps: ['뒤집기는 대칭인 선을 기준으로 도형을 뒤집는 것입니다.', '따라서 정답은 대칭인 선입니다.']
        };
      }
      return {
        prompt: '도형을 뒤집으면 모양과 크기는 그대로이고 도형의 ( )이 바뀝니다.',
        svg: iconSVG('⇋', '뒤집기'),
        ans: '방향',
        wrong: ['크기', '모양', '변의 수'],
        hint: '거울에 비친 것처럼 좌우의 자리가 서로 바뀌어요.',
        steps: ['뒤집기는 모양과 크기는 그대로이고 방향이 바뀝니다.', '따라서 정답은 방향입니다.']
      };
    },
    [{ k: 'vertical' }, { k: 'horizontal' }, { k: 'axis' }, { k: 'dir' }],
    function (rng) { return { k: pick(rng, ['vertical', 'horizontal', 'axis', 'dir']) }; }
  );

  /* ---------- L3 ---------- */
  var trnRotCW = F(
    function (p) {
      var r = trRotCW(p.x, p.y);
      var dx = p.x - 4, dy = p.y - 3;
      var ndx = r[0] - 4, ndy = r[1] - 3;
      var cands = [[p.x, p.y], [7 - p.y, p.x - 1], [8 - p.x, 6 - p.y], [p.x - dy, p.y + dx], [r[0] + 1, r[1]], [r[0], r[1] + 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 점 O' + coord(4, 3) + '를 중심으로 시계 방향으로 90° 돌리면 어디로 옮겨지나요?',
        svg: gridSVG({ center: true, pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(r[0], r[1]),
        wrong: trWrongCoords(cands, r[0], r[1]),
        hint: 'O를 중심으로 시계 방향으로 90° 돌리면 방향이 오른쪽→아래, 아래→왼쪽, 왼쪽→위, 위→오른쪽으로 바뀌어요.',
        steps: [
          '점 A' + coord(p.x, p.y) + '은 O' + coord(4, 3) + '에서 ' + trVecText(dx, dy) + ' 떨어져 있습니다.',
          '시계 방향으로 90° 돌리면 이 방향이 바뀌어 ' + trVecText(ndx, ndy) + ' 위치로 옮겨집니다.',
          '따라서 옮겨진 점은 ' + coord(r[0], r[1]) + '입니다.'
        ]
      };
    },
    [{ x: 2, y: 3 }, { x: 6, y: 3 }, { x: 4, y: 4 }, { x: 4, y: 2 }, { x: 5, y: 3 }, { x: 3, y: 4 }],
    function (rng) {
      var x, y;
      do { x = ri(rng, 2, 6); y = ri(rng, 2, 4); } while (x === 4 && y === 3);
      return { x: x, y: y };
    }
  );

  var trnRotCCW = F(
    function (p) {
      var r = trRotCCW(p.x, p.y);
      var dx = p.x - 4, dy = p.y - 3;
      var ndx = r[0] - 4, ndy = r[1] - 3;
      var cands = [[p.x, p.y], [p.y + 1, 7 - p.x], [8 - p.x, 6 - p.y], [p.x - dy, p.y + dx], [r[0] + 1, r[1]], [r[0], r[1] + 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 점 O' + coord(4, 3) + '를 중심으로 시계 반대 방향으로 90° 돌리면 어디로 옮겨지나요?',
        svg: gridSVG({ center: true, pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(r[0], r[1]),
        wrong: trWrongCoords(cands, r[0], r[1]),
        hint: '시계 반대 방향으로 90° 돌리면 방향이 오른쪽→위, 위→왼쪽, 왼쪽→아래, 아래→오른쪽으로 바뀌어요.',
        steps: [
          '점 A' + coord(p.x, p.y) + '은 O' + coord(4, 3) + '에서 ' + trVecText(dx, dy) + ' 떨어져 있습니다.',
          '시계 반대 방향으로 90° 돌리면 이 방향이 바뀌어 ' + trVecText(ndx, ndy) + ' 위치로 옮겨집니다.',
          '따라서 옮겨진 점은 ' + coord(r[0], r[1]) + '입니다.'
        ]
      };
    },
    [{ x: 2, y: 3 }, { x: 6, y: 3 }, { x: 4, y: 4 }, { x: 5, y: 3 }],
    function (rng) {
      var x, y;
      do { x = ri(rng, 2, 6); y = ri(rng, 2, 4); } while (x === 4 && y === 3);
      return { x: x, y: y };
    }
  );

  var trnConcept3 = F(
    function (p) {
      if (p.k === 'centerFixed') {
        return {
          prompt: '도형을 점 O를 중심으로 시계 방향으로 90° 돌렸을 때, 점 O의 위치는 어떻게 되나요?',
          svg: iconSVG('↻', '돌리기'),
          ans: '그대로입니다',
          wrong: ['오른쪽으로 갑니다', '위로 갑니다', '아래로 갑니다'],
          hint: '돌릴 때 중심이 되는 점은 제자리에 있어요.',
          steps: ['돌리기의 중심이 되는 점은 움직이지 않습니다.', '따라서 점 O의 위치는 그대로입니다.']
        };
      }
      if (p.k === 'ccw90eq') {
        return {
          prompt: '시계 반대 방향으로 90° 돌리기는 시계 방향으로 몇 도 돌리는 것과 같나요?',
          svg: iconSVG('↺', '돌리기'),
          ans: '270°',
          wrong: ['90°', '180°', '360°'],
          hint: '한 바퀴는 360°예요. 360°에서 90°를 빼 보세요.',
          steps: ['한 바퀴는 360°입니다.', '360° - 90° = 270°', '따라서 시계 방향으로 270° 돌리는 것과 같습니다.']
        };
      }
      if (p.k === 'cw180eq') {
        return {
          prompt: '시계 방향으로 180° 돌리기는 시계 반대 방향으로 몇 도 돌리는 것과 같나요?',
          svg: iconSVG('↻', '돌리기'),
          ans: '180°',
          wrong: ['90°', '270°', '360°'],
          hint: '반 바퀴를 도는 것은 어느 쪽으로 돌아도 같은 자리예요.',
          steps: ['시계 방향으로 반 바퀴 돌리는 것은 시계 반대 방향으로 반 바퀴 돌리는 것과 같습니다.', '따라서 정답은 180°입니다.']
        };
      }
      if (p.k === 'full') {
        return {
          prompt: '시계 방향으로 360° 돌리면 도형은 어떻게 되나요?',
          svg: iconSVG('↻', '돌리기'),
          ans: '처음 자리로 돌아옵니다',
          wrong: ['반대쪽에 놓입니다', '뒤집힙니다', '작아집니다'],
          hint: '한 바퀴를 다 돌면 처음 방향과 같아져요.',
          steps: ['360°는 한 바퀴입니다.', '한 바퀴를 돌면 도형은 처음 자리로 돌아옵니다.', '따라서 정답은 ‘처음 자리로 돌아옵니다’입니다.']
        };
      }
      return {
        prompt: '도형을 돌릴 때 기준이 되는 점은 무엇이라고 하나요?',
        svg: iconSVG('↻', '돌리기'),
        ans: '돌리는 중심',
        wrong: ['꼭짓점', '변의 가운데', '대각선의 교점'],
        hint: '그 점을 중심으로 도형이 빙글빙글 돌아가요.',
        steps: ['도형을 돌릴 때 기준이 되는 점은 돌리는 중심입니다.', '따라서 정답은 돌리는 중심입니다.']
      };
    },
    [{ k: 'centerFixed' }, { k: 'ccw90eq' }, { k: 'cw180eq' }, { k: 'full' }, { k: 'centerTerm' }],
    function (rng) { return { k: pick(rng, ['centerFixed', 'ccw90eq', 'cw180eq', 'full', 'centerTerm']) }; }
  );

  /* ---------- L4 ---------- */
  var trnRot180 = F(
    function (p) {
      var r = trRot180(p.x, p.y);
      var dx = p.x - 4, dy = p.y - 3;
      var cands = [[p.x, p.y], [8 - p.y, 6 - p.x], [p.y + 1, 7 - p.x], [p.x + dy, p.y - dx], [r[0] + 1, r[1]], [r[0], r[1] + 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 점 O' + coord(4, 3) + '를 중심으로 시계 방향으로 180° 돌리면 어디로 옮겨지나요?',
        svg: gridSVG({ center: true, pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(r[0], r[1]),
        wrong: trWrongCoords(cands, r[0], r[1]),
        hint: 'O를 중심으로 180° 돌리면 O를 사이에 두고 반대쪽 같은 거리로 옮겨져요.',
        steps: [
          '점 A' + coord(p.x, p.y) + '은 O' + coord(4, 3) + '에서 ' + trVecText(dx, dy) + ' 떨어져 있습니다.',
          '180° 돌리면 반대 방향의 같은 거리, 즉 ' + trVecText(-dx, -dy) + ' 위치로 옮겨집니다.',
          '따라서 옮겨진 점은 ' + coord(r[0], r[1]) + '입니다.'
        ]
      };
    },
    [{ x: 2, y: 2 }, { x: 3, y: 4 }, { x: 6, y: 3 }, { x: 2, y: 4 }],
    function (rng) {
      var x, y;
      do { x = ri(rng, 1, 7); y = ri(rng, 1, 5); } while ((x === 4 && y === 3) || (x === 4 && y === 3));
      return { x: x, y: y };
    }
  );

  var trnRot270 = F(
    function (p) {
      var r = trRotCCW(p.x, p.y);
      var dx = p.x - 4, dy = p.y - 3;
      var ndx = r[0] - 4, ndy = r[1] - 3;
      var cands = [[p.x, p.y], [p.y + 1, 7 - p.x], [8 - p.x, 6 - p.y], [p.x - dy, p.y + dx], [r[0] + 1, r[1]], [r[0], r[1] + 1]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 점 O' + coord(4, 3) + '를 중심으로 시계 방향으로 270° 돌리면 어디로 옮겨지나요?',
        svg: gridSVG({ center: true, pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(r[0], r[1]),
        wrong: trWrongCoords(cands, r[0], r[1]),
        hint: '시계 방향으로 270°는 시계 반대 방향으로 90°와 같아요.',
        steps: [
          '시계 방향으로 270° 돌리기는 시계 반대 방향으로 90° 돌리기와 같습니다.',
          '점 A' + coord(p.x, p.y) + '은 O' + coord(4, 3) + '에서 ' + trVecText(dx, dy) + ' 떨어져 있어, 반대 방향으로 90° 돌리면 ' + trVecText(ndx, ndy) + ' 위치가 됩니다.',
          '따라서 옮겨진 점은 ' + coord(r[0], r[1]) + '입니다.'
        ]
      };
    },
    [{ x: 2, y: 3 }, { x: 6, y: 3 }, { x: 4, y: 4 }, { x: 3, y: 2 }],
    function (rng) {
      var x, y;
      do { x = ri(rng, 2, 6); y = ri(rng, 2, 4); } while (x === 4 && y === 3);
      return { x: x, y: y };
    }
  );

  var trnCombine = F(
    function (p) {
      var v = trDirVec(p.dir, p.k);
      var mx = p.x + v[0], my = p.y + v[1];
      var r = trRotCW(mx, my);
      var cands = [[r[0], r[1] + 1], [r[0] + 1, r[1]], [mx, my], [p.y + 1, 7 - p.x], [8 - r[0], 6 - r[1]]];
      return {
        prompt: '점 A' + coord(p.x, p.y) + '를 ' + DIR_LABEL[p.dir](p.k).replace('밀기', '민 다음') + ', 점 O' + coord(4, 3) + '를 중심으로 시계 방향으로 90° 돌리면 어디로 옮겨지나요?',
        svg: gridSVG({ center: true, pts: [{ x: p.x, y: p.y, label: 'A' }] }),
        ans: coord(r[0], r[1]),
        wrong: trWrongCoords(cands, r[0], r[1]),
        hint: '밀기로 먼저 옮긴 위치를 구한 다음, 그 점을 O를 중심으로 돌려요.',
        steps: [
          '먼저 ' + DIR_LABEL[p.dir](p.k) + ': A' + coord(p.x, p.y) + ' → ' + coord(mx, my),
          '그다음 O' + coord(4, 3) + '를 중심으로 시계 방향으로 90° 돌리면 ' + coord(mx, my) + ' → ' + coord(r[0], r[1]),
          '따라서 옮겨진 점은 ' + coord(r[0], r[1]) + '입니다.'
        ]
      };
    },
    [
      { x: 2, y: 2, dir: 'U', k: 1 }, { x: 4, y: 2, dir: 'R', k: 1 },
      { x: 5, y: 4, dir: 'D', k: 1 }, { x: 2, y: 4, dir: 'R', k: 1 }
    ],
    function (rng) {
      var dir = pick(rng, ['R', 'L', 'U', 'D']);
      var k = 1;
      var v = trDirVec(dir, k);
      var x = ri(rng, 2, 6), y = ri(rng, 2, 4);
      var mx = x + v[0], my = y + v[1];
      var r = trRotCW(mx, my);
      if (mx < 1 || mx > 7 || my < 1 || my > 5 || r[0] < 1 || r[0] > 7 || r[1] < 1 || r[1] > 5) { x = 3; y = 3; }
      return { x: x, y: y, dir: dir, k: k };
    }
  );

  var trnConcept4 = F(
    function (p) {
      if (p.k === 'cw270eq') {
        return {
          prompt: '시계 방향으로 270° 돌리기는 시계 반대 방향으로 몇 도 돌리는 것과 같나요?',
          svg: iconSVG('↻', '돌리기'),
          ans: '90°',
          wrong: ['270°', '180°', '360°'],
          hint: '한 바퀴는 360°예요. 360°에서 270°를 빼 보세요.',
          steps: ['한 바퀴는 360°입니다.', '360° - 270° = 90°', '따라서 시계 반대 방향으로 90° 돌리는 것과 같습니다.']
        };
      }
      if (p.k === 'ccw180eq') {
        return {
          prompt: '시계 반대 방향으로 180° 돌리기는 시계 방향으로 몇 도 돌리는 것과 같나요?',
          svg: iconSVG('↺', '돌리기'),
          ans: '180°',
          wrong: ['90°', '270°', '360°'],
          hint: '반 바퀴는 어느 쪽으로 돌아도 같은 자리예요.',
          steps: ['시계 반대 방향으로 반 바퀴 돌리는 것은 시계 방향으로 반 바퀴 돌리는 것과 같습니다.', '따라서 정답은 180°입니다.']
        };
      }
      return {
        prompt: '시계 방향으로 90° 돌리기를 두 번 하면 몇 도 돌린 것과 같나요?',
        svg: iconSVG('↻', '돌리기'),
        ans: '180°',
        wrong: ['90°', '270°', '360°'],
        hint: '90°씩 두 번이면 90°+90°예요.',
        steps: ['90° + 90° = 180°', '따라서 시계 방향으로 180° 돌린 것과 같습니다.']
      };
    },
    [{ k: 'cw270eq' }, { k: 'ccw180eq' }, { k: 'twice' }],
    function (rng) { return { k: pick(rng, ['cw270eq', 'ccw180eq', 'twice']) }; }
  );

  SPECS.transforms = {
    1: [trnTranslatePoint, trnDescribeMove, trnConcept1],
    2: [trnTranslate2Step, trnFlipV, trnFlipH, trnConcept2],
    3: [trnRotCW, trnRotCCW, trnConcept3],
    4: [trnRot180, trnRot270, trnCombine, trnConcept4]
  };
  /* ======================================================================
     UNIT 3. bar_graph — 막대그래프 (60문제: L1~L4 각 15문제)
     ====================================================================== */
  var BAR_SETS = [
    { title: '좋아하는 과목', cats: ['국어', '수학', '과학', '체육'], vals: [20, 15, 25, 10], scale: 5, unit: '명' },
    { title: '좋아하는 과일', cats: ['사과', '배', '귤', '포도'], vals: [16, 8, 12, 4], scale: 4, unit: '명' },
    { title: '좋아하는 운동', cats: ['축구', '야구', '수영', '농구'], vals: [30, 20, 10, 40], scale: 10, unit: '명' },
    { title: '기르고 싶은 동물', cats: ['강아지', '고양이', '토끼', '햄스터'], vals: [18, 12, 6, 24], scale: 6, unit: '명' },
    { title: '좋아하는 음료', cats: ['우유', '주스', '물', '차'], vals: [15, 5, 25, 10], scale: 5, unit: '명' },
    { title: '도서관에서 빌린 책', cats: ['동화', '과학', '역사', '만화'], vals: [20, 30, 10, 40], scale: 10, unit: '권' },
    { title: '소풍 참가 신청', cats: ['1반', '2반', '3반', '4반'], vals: [24, 18, 30, 12], scale: 6, unit: '명' },
    { title: '읽은 책의 종류', cats: ['소설', '전기', '시', '동화'], vals: [16, 12, 4, 20], scale: 4, unit: '권' },
    { title: '좋아하는 계절', cats: ['봄', '여름', '가을', '겨울'], vals: [10, 25, 20, 15], scale: 5, unit: '명' },
    { title: '동아리 가입 학생', cats: ['미술', '음악', '체육', '과학'], vals: [12, 24, 18, 30], scale: 6, unit: '명' },
    { title: '좋아하는 간식', cats: ['떡볶이', '김밥', '피자', '과자'], vals: [25, 15, 20, 10], scale: 5, unit: '명' },
    { title: '수집한 구슬', cats: ['빨강', '파랑', '초록', '노랑'], vals: [30, 24, 12, 18], scale: 6, unit: '개' },
    { title: '좋아하는 장난감', cats: ['로봇', '인형', '퍼즐', '공'], vals: [8, 12, 16, 4], scale: 4, unit: '명' },
    { title: '우리 반 낸 공책', cats: ['수학', '국어', '과학', '사회'], vals: [12, 18, 24, 6], scale: 6, unit: '권' },
    { title: '요일별 마신 물', cats: ['월', '화', '수', '목'], vals: [10, 15, 20, 25], scale: 5, unit: '컵' }
  ];
  function hasB(word) {
    var ch = String(word).charAt(String(word).length - 1);
    var code = ch.charCodeAt(0);
    return code >= 0xac00 && code <= 0xd7a3 ? (code - 0xac00) % 28 !== 0 : false;
  }
  function J(word, b, nb) { return word + (hasB(word) ? b : nb); }
  function unitWrong(ansNum, unit, cands) {
    var out = [];
    var seen = [String(ansNum)];
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var c = cands[i];
      if (!(c > 0) || seen.indexOf(String(c)) >= 0) continue;
      seen.push(String(c));
      out.push(c + unit);
    }
    var k = 1;
    while (out.length < 3) {
      var c2 = ansNum + k;
      if (seen.indexOf(String(c2)) < 0) { seen.push(String(c2)); out.push(c2 + unit); }
      k++;
    }
    return out;
  }
  function dsValWrong(ds, v, extra) {
    var cands = [v + ds.scale, v - ds.scale, v + 2 * ds.scale, v - 2 * ds.scale].concat(ds.vals.slice()).concat(extra || []);
    return unitWrong(v, ds.unit, cands);
  }
  function dsCopy(ds) {
    return { title: ds.title, cats: ds.cats.slice(), vals: ds.vals.slice(), scale: ds.scale, unit: ds.unit };
  }
  function randBarDs(rng, needRatio) {
    var base = pick(rng, BAR_SETS);
    var scale = base.scale;
    var vals = null;
    if (needRatio) {
      var tk = shuffle(rng, [1, 2, 3, 4, 5]);
      if (tk[3] % tk[4] !== 0 && tk[4] !== 1) { tk = [4, 3, 2, 1]; shuffle(rng, tk); }
      tk = [1, 2, 3, 4].slice();
      if (rng() < 0.5) tk = tk.map(function (t) { return 5 - t; }).sort(function (a, b) { return a - b; });
      // 항상 max/min 이 정수가 되는 구성 (1,2,3,4 배 -> 4배)
      var sh = shuffle(rng, tk);
      vals = sh.map(function (t) { return t * scale; });
    } else {
      vals = [ri(rng, 1, 5), ri(rng, 1, 5), ri(rng, 1, 5), ri(rng, 1, 5)].map(function (t) { return t * scale; });
    }
    return { title: base.title, cats: base.cats.slice(), vals: vals, scale: scale, unit: base.unit };
  }

  /* ---------- L1 ---------- */
  var barScale = F(
    function (p) {
      var ds = p.ds;
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 세로 눈금 한 칸은 몇 ' + ds.unit + (hasB(ds.unit) ? '을' : '를') + ' 나타낼까요?',
        svg: barSVG(ds),
        ans: ds.scale + ds.unit,
        wrong: unitWrong(ds.scale, ds.unit, [ds.scale * 2, ds.scale + 2, ds.scale - 2, ds.scale + 1]),
        hint: '세로축에서 0 다음에 쓰인 수를 읽어 보세요. 눈금 한 칸마다 같은 수씩 커져요.',
        steps: [
          '세로축의 눈금은 0, ' + ds.scale + ', ' + (2 * ds.scale) + ', … 처럼 ' + ds.scale + '씩 커집니다.',
          '따라서 세로 눈금 한 칸은 ' + ds.scale + ds.unit + '입니다.'
        ]
      };
    },
    [{ ds: BAR_SETS[0] }, { ds: BAR_SETS[1] }, { ds: BAR_SETS[3] }, { ds: BAR_SETS[5] }, { ds: BAR_SETS[12] }],
    function (rng) { return { ds: randBarDs(rng) }; }
  );

  var barRead = F(
    function (p) {
      var ds = p.ds, i = p.i, v = ds.vals[i], cat = ds.cats[i];
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 ' + J(cat, '은', '는') + ' 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: v + ds.unit,
        wrong: dsValWrong(ds, v),
        hint: '막대의 윗부분이 세로축의 어느 눈금에 맞는지 확인해 보세요.',
        steps: [
          cat + '의 막대는 세로 눈금 ' + (v / ds.scale) + '칸의 높이입니다.',
          '한 칸이 ' + ds.scale + ds.unit + '이므로 ' + (v / ds.scale) + '×' + ds.scale + '=' + v + ds.unit + '입니다.'
        ]
      };
    },
    [
      { ds: BAR_SETS[4], i: 0 }, { ds: BAR_SETS[6], i: 2 }, { ds: BAR_SETS[7], i: 1 },
      { ds: BAR_SETS[8], i: 1 }, { ds: BAR_SETS[9], i: 0 }
    ],
    function (rng) { return { ds: randBarDs(rng), i: ri(rng, 0, 3) }; }
  );

  var barMaxMin = F(
    function (p) {
      var ds = p.ds;
      var isMax = p.kind === 'max';
      var v = isMax ? Math.max.apply(null, ds.vals) : Math.min.apply(null, ds.vals);
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 가장 ' + (isMax ? '큰' : '작은') + ' 값을 나타내는 항목의 값은 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: v + ds.unit,
        wrong: dsValWrong(ds, v),
        hint: '가장 ' + (isMax ? '긴' : '짧은') + ' 막대를 찾아 그 높이를 세로축에서 읽어 보세요.',
        steps: [
          '가장 ' + (isMax ? '긴' : '짧은') + ' 막대는 ' + (v / ds.scale) + '칸의 높이입니다.',
          '한 칸이 ' + ds.scale + ds.unit + '이므로 ' + v + ds.unit + '입니다.'
        ]
      };
    },
    [
      { ds: BAR_SETS[2], kind: 'max' }, { ds: BAR_SETS[3], kind: 'min' }, { ds: BAR_SETS[10], kind: 'max' },
      { ds: BAR_SETS[11], kind: 'min' }, { ds: BAR_SETS[13], kind: 'max' }
    ],
    function (rng) { return { ds: randBarDs(rng), kind: pick(rng, ['max', 'min']) }; }
  );

  /* ---------- L2 ---------- */
  var barSumTwo = F(
    function (p) {
      var ds = p.ds, a = p.a, b = p.b;
      var s = ds.vals[a] + ds.vals[b];
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 ' + J(ds.cats[a], '과', '와') + ' ' + ds.cats[b] + '의 합은 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: s + ds.unit,
        wrong: unitWrong(s, ds.unit, [s + ds.scale, s - ds.scale, Math.abs(ds.vals[a] - ds.vals[b]), s + 2 * ds.scale]),
        hint: '두 항목의 막대 높이를 각각 읽고, 두 값을 더해요.',
        steps: [
          ds.cats[a] + ': ' + ds.vals[a] + ds.unit + ', ' + ds.cats[b] + ': ' + ds.vals[b] + ds.unit,
          ds.vals[a] + ' + ' + ds.vals[b] + ' = ' + s + ' → ' + s + ds.unit
        ]
      };
    },
    [
      { ds: BAR_SETS[0], a: 0, b: 2 }, { ds: BAR_SETS[1], a: 0, b: 2 }, { ds: BAR_SETS[2], a: 0, b: 1 },
      { ds: BAR_SETS[3], a: 0, b: 2 }, { ds: BAR_SETS[5], a: 0, b: 2 }
    ],
    function (rng) {
      var a = ri(rng, 0, 3), b;
      do { b = ri(rng, 0, 3); } while (b === a);
      return { ds: randBarDs(rng), a: a, b: b };
    }
  );

  var barDiffMaxMin = F(
    function (p) {
      var ds = p.ds;
      var hi = Math.max.apply(null, ds.vals), lo = Math.min.apply(null, ds.vals);
      var d = hi - lo;
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 가장 큰 값과 가장 작은 값의 차이는 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: d + ds.unit,
        wrong: unitWrong(d, ds.unit, [d + ds.scale, d - ds.scale, hi + lo, d + 2 * ds.scale]),
        hint: '가장 긴 막대와 가장 짧은 막대의 값을 각각 읽고, 큰 값에서 작은 값을 빼요.',
        steps: [
          '가장 큰 값: ' + hi + ds.unit + ', 가장 작은 값: ' + lo + ds.unit,
          hi + ' - ' + lo + ' = ' + d + ' → ' + d + ds.unit
        ]
      };
    },
    [{ ds: BAR_SETS[4] }, { ds: BAR_SETS[6] }, { ds: BAR_SETS[7] }, { ds: BAR_SETS[8] }, { ds: BAR_SETS[12] }],
    function (rng) { return { ds: randBarDs(rng) }; }
  );

  var barPairDiff = F(
    function (p) {
      var ds = p.ds, a = p.a, b = p.b;
      if (ds.vals[a] < ds.vals[b]) { var t = a; a = b; b = t; }
      var d = ds.vals[a] - ds.vals[b];
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 ' + J(ds.cats[a], '은', '는') + ' ' + ds.cats[b] + '보다 몇 ' + ds.unit + ' 더 많나요?',
        svg: barSVG(ds),
        ans: d + ds.unit,
        wrong: unitWrong(d, ds.unit, [d + ds.scale, d - ds.scale, ds.vals[a] + ds.vals[b], d + 2 * ds.scale]),
        hint: '두 항목의 값을 각각 읽고, 큰 값에서 작은 값을 빼요.',
        steps: [
          ds.cats[a] + ': ' + ds.vals[a] + ds.unit + ', ' + ds.cats[b] + ': ' + ds.vals[b] + ds.unit,
          ds.vals[a] + ' - ' + ds.vals[b] + ' = ' + d + ' → ' + d + ds.unit
        ]
      };
    },
    [
      { ds: BAR_SETS[9], a: 0, b: 2 }, { ds: BAR_SETS[10], a: 0, b: 3 }, { ds: BAR_SETS[11], a: 0, b: 2 },
      { ds: BAR_SETS[13], a: 0, b: 2 }, { ds: BAR_SETS[14], a: 0, b: 3 }
    ],
    function (rng) {
      var ds;
      var a, b;
      do {
        ds = randBarDs(rng);
        a = ri(rng, 0, 3); b = ri(rng, 0, 3);
      } while (a === b || ds.vals[a] === ds.vals[b]);
      return { ds: ds, a: a, b: b };
    }
  );

  /* ---------- L3 ---------- */
  var barTotal = F(
    function (p) {
      var ds = p.ds;
      var s = ds.vals.reduce(function (x, y) { return x + y; }, 0);
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 네 항목의 값을 모두 더하면 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: s + ds.unit,
        wrong: unitWrong(s, ds.unit, [s + ds.scale, s - ds.scale, s + 2 * ds.scale, s - 2 * ds.scale]),
        hint: '네 막대의 값을 차례로 읽어 모두 더해 보세요.',
        steps: [
          '네 항목의 값: ' + ds.vals.join(', ') + ' (' + ds.unit + ')',
          ds.vals.join(' + ') + ' = ' + s + ' → ' + s + ds.unit
        ]
      };
    },
    [{ ds: BAR_SETS[0] }, { ds: BAR_SETS[2] }, { ds: BAR_SETS[3] }, { ds: BAR_SETS[5] }, { ds: BAR_SETS[12] }],
    function (rng) { return { ds: randBarDs(rng) }; }
  );

  var barHiddenScale = F(
    function (p) {
      var ds = p.ds;
      var mx = Math.max.apply(null, ds.vals);
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 가장 긴 막대가 ' + mx + ds.unit + (hasB(ds.unit) ? '을' : '를') + ' 나타낼 때, 세로 눈금 한 칸은 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds, { hideTicks: true }),
        ans: ds.scale + ds.unit,
        wrong: unitWrong(ds.scale, ds.unit, [ds.scale * 2, ds.scale + 2, ds.scale + 1, ds.scale - 2]),
        hint: '가장 긴 막대가 몇 칸인지 세어 보고, 그 값을 칸 수로 나누어 보세요.',
        steps: [
          '가장 긴 막대는 ' + (mx / ds.scale) + '칸의 높이입니다.',
          mx + ' ÷ ' + (mx / ds.scale) + ' = ' + ds.scale + ' → 한 칸은 ' + ds.scale + ds.unit + '입니다.'
        ]
      };
    },
    [{ ds: BAR_SETS[1] }, { ds: BAR_SETS[6] }, { ds: BAR_SETS[8] }, { ds: BAR_SETS[11] }, { ds: BAR_SETS[14] }],
    function (rng) { return { ds: randBarDs(rng) }; }
  );

  var barRatio = F(
    function (p) {
      var ds = p.ds;
      var hi = Math.max.apply(null, ds.vals), lo = Math.min.apply(null, ds.vals);
      var r = hi / lo;
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 가장 큰 값은 가장 작은 값의 몇 배인가요?',
        svg: barSVG(ds),
        ans: r + '배',
        wrong: [(r + 1) + '배', Math.max(1, r - 1) + '배', (r + 2) + '배'],
        hint: '가장 큰 값과 가장 작은 값을 각각 읽고, 큰 값을 작은 값으로 나누어 보세요.',
        steps: [
          '가장 큰 값: ' + hi + ds.unit + ', 가장 작은 값: ' + lo + ds.unit,
          hi + ' ÷ ' + lo + ' = ' + r + ' → ' + r + '배'
        ]
      };
    },
    [{ ds: BAR_SETS[2] }, { ds: BAR_SETS[4] }, { ds: BAR_SETS[5] }, { ds: BAR_SETS[7] }, { ds: BAR_SETS[12] }],
    function (rng) { return { ds: randBarDs(rng, true) }; }
  );

  /* ---------- L4 ---------- */
  var barAddAfter = F(
    function (p) {
      var ds = p.ds, i = p.i, k = p.k;
      var s = ds.vals.reduce(function (x, y) { return x + y; }, 0);
      var ns = s + k;
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 ' + J(ds.cats[i], '은', '는') + ' ' + k + ds.unit + ' 더 늘어나면 네 항목의 합은 모두 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: ns + ds.unit,
        wrong: unitWrong(ns, ds.unit, [s, ns + ds.scale, ns - ds.scale, s - k]),
        hint: '먼저 네 항목의 합을 구한 다음, 늘어난 만큼을 더해요.',
        steps: [
          '처음 네 항목의 합: ' + ds.vals.join(' + ') + ' = ' + s + ds.unit,
          s + ' + ' + k + ' = ' + ns + ' → ' + ns + ds.unit
        ]
      };
    },
    [
      { ds: BAR_SETS[9], i: 0, k: 12 }, { ds: BAR_SETS[0], i: 3, k: 10 }, { ds: BAR_SETS[1], i: 0, k: 8 },
      { ds: BAR_SETS[5], i: 3, k: 20 }, { ds: BAR_SETS[11], i: 3, k: 18 }
    ],
    function (rng) {
      var ds = randBarDs(rng);
      return { ds: ds, i: ri(rng, 0, 3), k: ds.scale * ri(rng, 1, 2) };
    }
  );

  var barGroupDiff = F(
    function (p) {
      var ds = p.ds;
      var g1 = ds.vals[p.a] + ds.vals[p.b];
      var g2 = ds.vals[p.c] + ds.vals[p.d];
      var diff = Math.abs(g1 - g2);
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 (' + ds.cats[p.a] + ', ' + ds.cats[p.b] + ')의 합과 (' + ds.cats[p.c] + ', ' + ds.cats[p.d] + ')의 합의 차이는 몇 ' + ds.unit + '인가요?',
        svg: barSVG(ds),
        ans: diff + ds.unit,
        wrong: unitWrong(diff, ds.unit, [diff + ds.scale, diff - ds.scale, g1 + g2, diff + 2 * ds.scale]),
        hint: '두 모둠의 합을 각각 구한 다음, 큰 값에서 작은 값을 빼요.',
        steps: [
          '(' + ds.cats[p.a] + ', ' + ds.cats[p.b] + ')의 합: ' + ds.vals[p.a] + ' + ' + ds.vals[p.b] + ' = ' + g1 + ds.unit,
          '(' + ds.cats[p.c] + ', ' + ds.cats[p.d] + ')의 합: ' + ds.vals[p.c] + ' + ' + ds.vals[p.d] + ' = ' + g2 + ds.unit,
          '|' + g1 + ' - ' + g2 + '| = ' + diff + ' → ' + diff + ds.unit
        ]
      };
    },
    [
      { ds: BAR_SETS[0], a: 0, b: 2, c: 1, d: 3 }, { ds: BAR_SETS[3], a: 0, b: 2, c: 1, d: 3 },
      { ds: BAR_SETS[4], a: 0, b: 1, c: 2, d: 3 }, { ds: BAR_SETS[5], a: 0, b: 2, c: 1, d: 3 },
      { ds: BAR_SETS[6], a: 0, b: 2, c: 1, d: 3 }
    ],
    function (rng) {
      var ds, a, b, c, d;
      do {
        ds = randBarDs(rng);
        var idx = shuffle(rng, [0, 1, 2, 3]);
        a = idx[0]; b = idx[1]; c = idx[2]; d = idx[3];
      } while (Math.abs((ds.vals[a] + ds.vals[b]) - (ds.vals[c] + ds.vals[d])) === 0);
      return { ds: ds, a: a, b: b, c: c, d: d };
    }
  );

  var barTargetTotal = F(
    function (p) {
      var ds = p.ds, i = p.i, delta = p.delta;
      var s = ds.vals.reduce(function (x, y) { return x + y; }, 0);
      var target = s + delta;
      var nv = ds.vals[i] + delta;
      return {
        prompt: '‘' + ds.title + '’ 막대그래프에서 네 항목의 합이 ' + target + ds.unit + (hasB(ds.unit) ? '이' : '가') + ' 되려면 ' + J(ds.cats[i], '은', '는') + ' 몇 ' + ds.unit + (hasB(ds.unit) ? '이어야' : '여야') + ' 하나요?',
        svg: barSVG(ds),
        ans: nv + ds.unit,
        wrong: unitWrong(nv, ds.unit, [nv + ds.scale, nv - ds.scale, ds.vals[i], nv + 2 * ds.scale]),
        hint: '지금 네 항목의 합과 목표 합의 차이를 구해, 그만큼을 문제의 항목에 더해요.',
        steps: [
          '지금 합: ' + s + ds.unit + ', 목표 합: ' + target + ds.unit,
          '늘어나야 하는 양: ' + target + ' - ' + s + ' = ' + delta + ds.unit,
          ds.cats[i] + ': ' + ds.vals[i] + ' + ' + delta + ' = ' + nv + ' → ' + nv + ds.unit
        ]
      };
    },
    [
      { ds: BAR_SETS[0], i: 3, delta: 10 }, { ds: BAR_SETS[1], i: 2, delta: 8 }, { ds: BAR_SETS[2], i: 2, delta: 20 },
      { ds: BAR_SETS[8], i: 0, delta: 5 }, { ds: BAR_SETS[12], i: 3, delta: 8 }
    ],
    function (rng) {
      var ds = randBarDs(rng);
      var i = ri(rng, 0, 3);
      var delta = ds.scale * ri(rng, 1, 2) * (rng() < 0.25 ? -1 : 1);
      if (ds.vals[i] + delta <= 0) delta = ds.scale;
      return { ds: ds, i: i, delta: delta };
    }
  );

  SPECS.bar_graph = {
    1: [barScale, barRead, barMaxMin],
    2: [barSumTwo, barDiffMaxMin, barPairDiff],
    3: [barTotal, barHiddenScale, barRatio],
    4: [barAddAfter, barGroupDiff, barTargetTotal]
  };
  /* ======================================================================
     UNIT 4. triangles — 삼각형 (60문제: L1~L4 각 15문제)
     triSVG(angles=[A,B,C], {vlabels:[A,B,C], sides:[AB,BC,CA], ticks, right})
     ====================================================================== */
  var TRI_WRONG_ANGLE_TYPES = ['예각삼각형', '직각삼각형', '둔각삼각형'];

  var triClassL1 = F(
    function (p) {
      var k = p.k;
      if (k === 'twoSides') return {
        prompt: '두 변의 길이가 같은 삼각형을 무엇이라고 하나요?',
        svg: triSVG([70, 70, 40], { vlabels: ['?', '?', '?'], ticks: [0, 1, 1] }),
        ans: '이등변삼각형', wrong: ['정삼각형', '직각삼각형', '둔각삼각형'],
        hint: '두 변의 길이가 같다는 뜻을 생각해 보세요.',
        steps: ['두 변의 길이가 같은 삼각형을 이등변삼각형이라고 합니다.', '따라서 정답은 이등변삼각형입니다.']
      };
      if (k === 'threeSides') return {
        prompt: '세 변의 길이가 모두 같은 삼각형을 무엇이라고 하나요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], ticks: [1, 1, 1] }),
        ans: '정삼각형', wrong: ['이등변삼각형', '예각삼각형', '직각삼각형'],
        hint: '세 변이 모두 같아서 ' + '모양이 아주 반듯한 삼각형이에요.',
        steps: ['세 변의 길이가 모두 같은 삼각형을 정삼각형이라고 합니다.', '따라서 정답은 정삼각형입니다.']
      };
      if (k === 'threeAngles') return {
        prompt: '세 각의 크기가 모두 같은 삼각형은 어떤 삼각형인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], ticks: [1, 1, 1] }),
        ans: '정삼각형', wrong: ['이등변삼각형', '직각삼각형', '둔각삼각형'],
        hint: '세 각이 모두 같으면 세 변의 길이도 모두 같아요.',
        steps: ['세 각의 크기가 모두 같은 삼각형은 정삼각형입니다.', '따라서 정답은 정삼각형입니다.']
      };
      if (k === 'rightAngle') return {
        prompt: '한 각이 직각인 삼각형을 무엇이라고 하나요?',
        svg: triSVG([50, 90, 40], { vlabels: ['?', '', '?'], right: 1 }),
        ans: '직각삼각형', wrong: ['예각삼각형', '둔각삼각형', '이등변삼각형'],
        hint: '직각을 품고 있는 삼각형이에요.',
        steps: ['한 각이 직각인 삼각형을 직각삼각형이라고 합니다.', '따라서 정답은 직각삼각형입니다.']
      };
      if (k === 'allAcute') return {
        prompt: '세 각이 모두 90°보다 작은 삼각형은 어떤 삼각형인가요?',
        svg: triSVG([60, 70, 50], { vlabels: ['?', '?', '?'] }),
        ans: '예각삼각형', wrong: ['직각삼각형', '둔각삼각형', '정삼각형'],
        hint: '90°보다 작은 각을 예각이라고 해요.',
        steps: ['세 각이 모두 예각인 삼각형을 예각삼각형이라고 합니다.', '따라서 정답은 예각삼각형입니다.']
      };
      if (k === 'oneObtuse') return {
        prompt: '한 각이 90°보다 큰 삼각형은 어떤 삼각형인가요?',
        svg: triSVG([30, 40, 110], { vlabels: ['?', '?', '?'] }),
        ans: '둔각삼각형', wrong: ['예각삼각형', '직각삼각형', '정삼각형'],
        hint: '90°보다 큰 각을 둔각이라고 해요.',
        steps: ['한 각이 둔각인 삼각형을 둔각삼각형이라고 합니다.', '따라서 정답은 둔각삼각형입니다.']
      };
      if (k === 'givenAcute') return {
        prompt: '세 각의 크기가 50°, 60°, 70°인 삼각형은 각에 따라 어떤 삼각형인가요?',
        svg: triSVG([50, 60, 70], { vlabels: ['50°', '60°', '70°'] }),
        ans: '예각삼각형', wrong: TRI_WRONG_ANGLE_TYPES.concat(['정삼각형']).filter(function (x) { return x !== '예각삼각형'; }).slice(0, 3),
        hint: '세 각이 모두 90°보다 작은지 살펴보세요.',
        steps: ['50°, 60°, 70°는 모두 90°보다 작습니다.', '세 각이 모두 예각이므로 예각삼각형입니다.']
      };
      if (k === 'givenObtuse') return {
        prompt: '세 각의 크기가 30°, 40°, 110°인 삼각형은 각에 따라 어떤 삼각형인가요?',
        svg: triSVG([30, 40, 110], { vlabels: ['30°', '40°', '110°'] }),
        ans: '둔각삼각형', wrong: ['예각삼각형', '직각삼각형', '정삼각형'],
        hint: '90°보다 큰 각이 있는지 찾아보세요.',
        steps: ['110°는 90°보다 큰 둔각입니다.', '한 각이 둔각이므로 둔각삼각형입니다.']
      };
      if (k === 'givenRight') return {
        prompt: '세 각의 크기가 45°, 45°, 90°인 삼각형은 각에 따라 어떤 삼각형인가요?',
        svg: triSVG([45, 90, 45], { vlabels: ['45°', '', '45°'], right: 1 }),
        ans: '직각삼각형', wrong: ['예각삼각형', '둔각삼각형', '정삼각형'],
        hint: '90°인 각이 있는지 찾아보세요.',
        steps: ['90°인 각이 하나 있습니다.', '한 각이 직각이므로 직각삼각형입니다.']
      };
      if (k === 'sidesEqui') return {
        prompt: '변의 길이가 8cm, 8cm, 8cm인 삼각형은 변의 길이에 따라 어떤 삼각형인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: ['8cm', '8cm', '8cm'], ticks: [1, 1, 1] }),
        ans: '정삼각형', wrong: ['이등변삼각형', '직각삼각형', '둔각삼각형'],
        hint: '세 변이 모두 같은지 살펴보세요.',
        steps: ['세 변의 길이가 8cm로 모두 같습니다.', '따라서 정삼각형입니다.']
      };
      if (k === 'sidesIso') return {
        prompt: '변의 길이가 7cm, 7cm, 5cm인 삼각형은 변의 길이에 따라 어떤 삼각형인가요?',
        svg: triSVG([69, 69, 42], { vlabels: ['?', '?', '?'], sides: ['5cm', '7cm', '7cm'], ticks: [0, 1, 1] }),
        ans: '이등변삼각형', wrong: ['정삼각형', '예각삼각형', '둔각삼각형'],
        hint: '길이가 같은 변이 몇 개인지 세어 보세요.',
        steps: ['길이가 7cm인 두 변이 같습니다.', '두 변의 길이가 같은 삼각형은 이등변삼각형입니다.']
      };
      if (k === 'rightSize') return {
        prompt: '직각삼각형에서 직각의 크기는 몇 도인가요?',
        svg: triSVG([50, 90, 40], { vlabels: ['?', '', '?'], right: 1 }),
        ans: '90°', wrong: ['60°', '180°', '45°'],
        hint: '직각의 크기를 생각해 보세요.',
        steps: ['직각삼각형에는 직각이 하나 있습니다.', '직각의 크기는 90°입니다.']
      };
      if (k === 'equiAngleSize') return {
        prompt: '정삼각형의 한 각의 크기는 몇 도인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], ticks: [1, 1, 1] }),
        ans: '60°', wrong: ['90°', '45°', '120°'],
        hint: '세 각의 합은 180°이고, 세 각의 크기가 모두 같아요.',
        steps: ['정삼각형의 세 각의 크기는 모두 같습니다.', '180° ÷ 3 = 60°']
      };
      if (k === 'diagRight') return {
        prompt: '그림의 삼각형 ' + p.nm.join('') + '은 각에 따라 어떤 삼각형인가요?',
        svg: triSVG([55, 90, 35], { vlabels: [p.nm[0], p.nm[1], p.nm[2]], right: 1 }),
        ans: '직각삼각형', wrong: ['예각삼각형', '둔각삼각형', '정삼각형'],
        hint: '그림에서 직각 표시를 찾아보세요.',
        steps: ['그림에 직각 표시가 있습니다.', '한 각이 직각이므로 직각삼각형입니다.']
      };
      return {
        prompt: '그림의 삼각형 ' + p.nm.join('') + '은 각에 따라 어떤 삼각형인가요?',
        svg: triSVG([25, 40, 115], { vlabels: [p.nm[0], p.nm[1], p.nm[2]] }),
        ans: '둔각삼각형', wrong: ['예각삼각형', '직각삼각형', '정삼각형'],
        hint: '90°보다 벌어진 각이 있는지 살펴보세요.',
        steps: ['그림에는 90°보다 큰 각이 하나 있습니다.', '한 각이 둔각이므로 둔각삼각형입니다.']
      };
    },
    [
      { k: 'twoSides' }, { k: 'threeSides' }, { k: 'threeAngles' }, { k: 'rightAngle' },
      { k: 'allAcute' }, { k: 'oneObtuse' }, { k: 'givenAcute' }, { k: 'givenObtuse' },
      { k: 'givenRight' }, { k: 'sidesEqui' }, { k: 'sidesIso' }, { k: 'rightSize' },
      { k: 'equiAngleSize' }, { k: 'diagRight', nm: ['ㄱ', 'ㄴ', 'ㄷ'] }, { k: 'diagObtuse', nm: ['ㄹ', 'ㅁ', 'ㅂ'] }
    ],
    function (rng) { return { k: pick(rng, ['twoSides', 'threeSides', 'threeAngles', 'rightAngle', 'allAcute', 'oneObtuse', 'sidesEqui', 'sidesIso', 'diagRight', 'diagObtuse']), nm: pick(rng, [['ㄱ', 'ㄴ', 'ㄷ'], ['ㄹ', 'ㅁ', 'ㅂ'], ['ㅅ', 'ㅇ', 'ㅈ'], ['ㅊ', 'ㅋ', 'ㅌ']]) }; }
  );

  var triIsoSide = F(
    function (p) {
      var s = p.side;
      return {
        prompt: '이등변삼각형에서 길이가 같은 두 변 중 한 변이 ' + s + 'cm일 때, 다른 한 변의 길이는 몇 cm인가요?',
        svg: triSVG([70, 70, 40], { vlabels: ['?', '?', '?'], sides: ['', s + 'cm', '?'], ticks: [0, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 2) + 'cm', (s * 2) + 'cm'],
        hint: '이등변삼각형에서 길이가 같은 두 변의 길이는 서로 같아요.',
        steps: ['이등변삼각형의 두 변의 길이는 같습니다.', '한 변이 ' + s + 'cm이므로 다른 한 변도 ' + s + 'cm입니다.']
      };
    },
    [{ side: 7 }, { side: 11 }],
    function (rng) { return { side: ri(rng, 4, 15) }; }
  );

  var triEquiSide = F(
    function (p) {
      var s = p.side;
      return {
        prompt: '정삼각형에서 한 변의 길이가 ' + s + 'cm일 때, 다른 한 변의 길이는 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: ['?', s + 'cm', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 2) + 'cm', (s * 2) + 'cm'],
        hint: '정삼각형은 세 변의 길이가 모두 같아요.',
        steps: ['정삼각형의 세 변의 길이는 모두 같습니다.', '한 변이 ' + s + 'cm이므로 다른 한 변도 ' + s + 'cm입니다.']
      };
    },
    [{ side: 8 }, { side: 12 }],
    function (rng) { return { side: ri(rng, 4, 15) }; }
  );

  var triIsoBaseAngle = F(
    function (p) {
      var b = p.b;
      return {
        prompt: '이등변삼각형에서 두 밑각 중 한 각이 ' + b + '°일 때, 다른 밑각의 크기는 몇 도인가요?',
        svg: triSVG([b, b, 180 - 2 * b], { vlabels: [b + '°', '?', '?'], ticks: [0, 1, 1] }),
        ans: b + '°',
        wrong: [(b + 10) + '°', (b - 10) + '°', (180 - b) + '°'],
        hint: '이등변삼각형의 두 밑각의 크기는 서로 같아요.',
        steps: ['이등변삼각형의 두 밑각의 크기는 같습니다.', '한 밑각이 ' + b + '°이므로 다른 밑각도 ' + b + '°입니다.']
      };
    },
    [{ b: 50 }, { b: 65 }],
    function (rng) { return { b: ri(rng, 4, 7) * 10 + 5 }; }
  );

  var triSum = F(
    function () {
      return {
        prompt: '삼각형의 세 각의 크기의 합은 몇 도인가요?',
        svg: triSVG([60, 70, 50], { vlabels: ['?', '?', '?'] }),
        ans: '180°', wrong: ['90°', '360°', '270°'],
        hint: '삼각형의 세 각을 한곳에 모아 보면 직선처럼 펼쳐져요.',
        steps: ['삼각형의 세 각의 크기의 합은 180°입니다.', '따라서 정답은 180°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var triTwoAngles = F(
    function (p) {
      var c = 180 - p.a - p.b;
      return {
        prompt: '삼각형에서 두 각의 크기가 ' + p.a + '°와 ' + p.b + '°일 때, 나머지 한 각의 크기는 몇 도인가요?',
        svg: triSVG([p.a, p.b, c], { vlabels: [p.a + '°', p.b + '°', '?'] }),
        ans: c + '°',
        wrong: degWrong(c),
        hint: '삼각형의 세 각의 합은 180°예요. 두 각을 더한 만큼을 빼요.',
        steps: [p.a + '° + ' + p.b + '° = ' + (p.a + p.b) + '°', '180° - ' + (p.a + p.b) + '° = ' + c + '°']
      };
    },
    [{ a: 48, b: 57 }, { a: 66, b: 34 }],
    function (rng) {
      var a, b, c;
      do { a = ri(rng, 4, 16) * 5; b = ri(rng, 4, 16) * 5; c = 180 - a - b; } while (c < 25 || c > 110);
      return { a: a, b: b };
    }
  );

  var triPerimeter = F(
    function (p) {
      var s = p.a + p.b + p.c;
      return {
        prompt: '세 변의 길이가 각각 ' + p.a + 'cm, ' + p.b + 'cm, ' + p.c + 'cm인 삼각형의 둘레는 몇 cm인가요?',
        svg: triSVG([62, 58, 60], { vlabels: ['?', '?', '?'], sides: [p.a + 'cm', p.b + 'cm', p.c + 'cm'] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 2) + 'cm', (s + 4) + 'cm'],
        hint: '삼각형의 둘레는 세 변의 길이를 모두 더한 값이에요.',
        steps: [p.a + ' + ' + p.b + ' + ' + p.c + ' = ' + s, '따라서 둘레는 ' + s + 'cm입니다.']
      };
    },
    [{ a: 5, b: 6, c: 7 }, { a: 6, b: 8, c: 9 }],
    function (rng) {
      var a, b, c;
      do { a = ri(rng, 3, 9); b = ri(rng, 4, 10); c = ri(rng, 5, 12); } while (a + b <= c || a + c <= b || b + c <= a);
      return { a: a, b: b, c: c };
    }
  );

  var triEquiPerim = F(
    function (p) {
      var s = p.side * 3;
      return {
        prompt: '정삼각형에서 한 변의 길이가 ' + p.side + 'cm일 때 둘레는 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: [p.side + 'cm', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.side * 2) + 'cm', (s + 3) + 'cm', (s - 3) + 'cm'],
        hint: '정삼각형은 세 변의 길이가 모두 같아요.',
        steps: ['세 변의 길이가 모두 ' + p.side + 'cm입니다.', p.side + ' × 3 = ' + s + 'cm']
      };
    },
    [{ side: 5 }],
    function (rng) { return { side: ri(rng, 3, 12) }; }
  );

  var triIsoPerim = F(
    function (p) {
      var s = p.equal * 2 + p.base;
      return {
        prompt: '이등변삼각형에서 길이가 같은 두 변이 각각 ' + p.equal + 'cm이고 밑변이 ' + p.base + 'cm일 때 둘레는 몇 cm인가요?',
        svg: triSVG([70, 70, 40], { vlabels: ['?', '?', '?'], sides: [p.base + 'cm', p.equal + 'cm', p.equal + 'cm'], ticks: [0, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.equal * 2) + 'cm', (s + 4) + 'cm', (s - 2) + 'cm'],
        hint: '세 변의 길이를 모두 더해요. 같은 두 변이 두 번 들어가요.',
        steps: [p.equal + ' + ' + p.equal + ' + ' + p.base + ' = ' + s, '따라서 둘레는 ' + s + 'cm입니다.']
      };
    },
    [{ equal: 9, base: 4 }],
    function (rng) {
      var equal = ri(rng, 5, 12), base = ri(rng, 3, 9);
      if (base >= equal * 2) base = 4;
      return { equal: equal, base: base };
    }
  );

  var triRightOtherAngle = F(
    function (p) {
      var d = 90 - p.x;
      return {
        prompt: '직각삼각형에서 한 예각이 ' + p.x + '°일 때 다른 예각은 몇 도인가요?',
        svg: triSVG([d, 90, p.x], { vlabels: ['?', '', p.x + '°'], right: 1 }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '직각삼각형에는 90°인 각이 하나 있어요.',
        steps: ['180° - 90° - ' + p.x + '° = ' + d + '°']
      };
    },
    [{ x: 40 }],
    function (rng) { return { x: ri(rng, 4, 16) * 5 }; }
  );

  var triPartialSum = F(
    function (p) {
      var d = 180 - p.a;
      return {
        prompt: '삼각형에서 한 각이 ' + p.a + '°일 때 나머지 두 각의 크기의 합은 몇 도인가요?',
        svg: triSVG([60, 60, 60], { vlabels: [p.a + '°', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '삼각형의 세 각의 합은 180°예요. 한 각을 빼면 나머지 두 각의 합이 돼요.',
        steps: ['180° - ' + p.a + '° = ' + d + '°']
      };
    },
    [{ a: 100 }],
    function (rng) { return { a: ri(rng, 14, 30) * 5 }; }
  );

  /* ---------- L3 ---------- */
  var triEquiPerimGiven = F(
    function (p) {
      var s = p.perim / 3;
      return {
        prompt: '정삼각형의 둘레가 ' + p.perim + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: ['?', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s + 1) + 'cm', (s - 1) + 'cm', (s * 2) + 'cm'],
        hint: '정삼각형의 세 변은 길이가 모두 같아요. 둘레를 3으로 나누어요.',
        steps: [p.perim + ' ÷ 3 = ' + s, '따라서 한 변은 ' + s + 'cm입니다.']
      };
    },
    [{ perim: 27 }, { perim: 36 }],
    function (rng) { return { perim: ri(rng, 4, 15) * 3 }; }
  );

  var triIsoPerimFindSide = F(
    function (p) {
      var s = (p.perim - p.base) / 2;
      return {
        prompt: '이등변삼각형의 둘레가 ' + p.perim + 'cm이고 밑변이 ' + p.base + 'cm일 때, 길이가 같은 두 변 중 한 변은 몇 cm인가요?',
        svg: triSVG([68, 68, 44], { vlabels: ['?', '?', '?'], sides: [p.base + 'cm', '?', '?'], ticks: [0, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.perim - p.base) + 'cm', (s + 1) + 'cm', (s - 1) + 'cm'],
        hint: '둘레에서 밑변을 빼면 같은 두 변의 길이의 합이 돼요. 그것을 2로 나누어요.',
        steps: [p.perim + ' - ' + p.base + ' = ' + (p.perim - p.base) + 'cm', (p.perim - p.base) + ' ÷ 2 = ' + s + 'cm']
      };
    },
    [{ perim: 28, base: 8 }, { perim: 32, base: 6 }],
    function (rng) {
      var base = ri(rng, 3, 8) * 2; // 짝수
      var s = ri(rng, base / 2 + 3, base / 2 + 9);
      return { perim: 2 * s + base, base: base };
    }
  );

  var triIsoApexGiven = F(
    function (p) {
      var d = (180 - p.apex) / 2;
      return {
        prompt: '이등변삼각형의 꼭지각이 ' + p.apex + '°일 때, 밑각 중 한 각의 크기는 몇 도인가요?',
        svg: triSVG([d, d, p.apex], { vlabels: ['?', '?', p.apex + '°'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.apex) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '두 밑각의 크기는 같아요. 꼭지각을 빼고 남은 각을 반으로 나누어요.',
        steps: ['180° - ' + p.apex + '° = ' + (180 - p.apex) + '°', (180 - p.apex) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ apex: 100 }, { apex: 60 }],
    function (rng) { return { apex: ri(rng, 2, 13) * 10 }; }
  );

  var triIsoBaseGiven = F(
    function (p) {
      var d = 180 - 2 * p.base;
      return {
        prompt: '이등변삼각형의 한 밑각이 ' + p.base + '°일 때, 꼭지각의 크기는 몇 도인가요?',
        svg: triSVG([p.base, p.base, d], { vlabels: [p.base + '°', p.base + '°', '?'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.base) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '두 밑각의 크기는 같아요. 두 밑각을 더한 만큼을 180°에서 빼요.',
        steps: ['두 밑각의 합: ' + p.base + '° + ' + p.base + '° = ' + (2 * p.base) + '°', '180° - ' + (2 * p.base) + '° = ' + d + '°']
      };
    },
    [{ base: 70 }, { base: 55 }],
    function (rng) { return { base: pick(rng, [25, 30, 35, 45, 50, 60, 65]) }; }
  );

  var triTwoAnglesRight = F(
    function (p) {
      var d = 180 - 90 - p.x;
      return {
        prompt: '삼각형의 세 각 중 두 각이 90°와 ' + p.x + '°일 때, 나머지 각은 몇 도인가요?',
        svg: triSVG([d, 90, p.x], { vlabels: ['?', '', p.x + '°'], right: 1 }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '삼각형의 세 각의 합은 180°예요.',
        steps: ['180° - 90° - ' + p.x + '° = ' + d + '°']
      };
    },
    [{ x: 35 }],
    function (rng) { return { x: ri(rng, 4, 16) * 5 }; }
  );

  var triAllEqual = F(
    function () {
      return {
        prompt: '삼각형에서 세 각의 크기가 모두 같을 때, 한 각의 크기는 몇 도인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'] }),
        ans: '60°', wrong: ['90°', '45°', '120°'],
        hint: '세 각의 합은 180°이고, 세 각이 똑같이 나누어 가져요.',
        steps: ['180° ÷ 3 = 60°', '따라서 한 각은 60°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var triRight25 = F(
    function (p) {
      var d = 90 - p.x;
      return {
        prompt: '직각삼각형에서 한 예각이 ' + p.x + '°일 때, 다른 예각은 몇 도인가요?',
        svg: triSVG([d, 90, p.x], { vlabels: ['?', '', p.x + '°'], right: 1 }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '직각삼각형의 세 각의 합은 180°이고 한 각은 90°예요.',
        steps: ['180° - 90° - ' + p.x + '° = ' + d + '°']
      };
    },
    [{ x: 25 }],
    function (rng) { return { x: ri(rng, 4, 16) * 5 }; }
  );

  var triIsoRightApex = F(
    function (p) {
      var d = (180 - p.apex) / 2;
      return {
        prompt: '이등변삼각형에서 꼭지각이 ' + p.apex + '°일 때, 밑각 중 한 각의 크기는 몇 도인가요?',
        svg: triSVG([d, d, p.apex], { vlabels: ['?', '?', p.apex + '°'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.apex) + '°', (d + 15) + '°', (d - 15) + '°'],
        hint: '두 밑각의 크기는 같아요. 남은 각을 반으로 나누어요.',
        steps: ['180° - ' + p.apex + '° = ' + (180 - p.apex) + '°', (180 - p.apex) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ apex: 90 }],
    function (rng) { return { apex: pick(rng, [40, 50, 70, 80, 90, 110, 120]) }; }
  );

  var triEquiSide7Perim = F(
    function (p) {
      var s = p.side * 3;
      return {
        prompt: '정삼각형의 한 변이 ' + p.side + 'cm일 때, 세 변의 길이의 합은 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: [p.side + 'cm', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.side * 2) + 'cm', (s + 3) + 'cm', (s - 3) + 'cm'],
        hint: '정삼각형은 세 변의 길이가 모두 같아요.',
        steps: [p.side + 'cm인 변이 3개입니다.', p.side + ' × 3 = ' + s + 'cm']
      };
    },
    [{ side: 7 }],
    function (rng) { return { side: ri(rng, 3, 12) }; }
  );

  var triIsoSides886 = F(
    function (p) {
      var s = p.a + p.b + p.c;
      return {
        prompt: '세 변의 길이가 각각 ' + p.a + 'cm, ' + p.b + 'cm, ' + p.c + 'cm인 삼각형의 둘레는 몇 cm인가요?',
        svg: triSVG([68, 68, 44], { vlabels: ['?', '?', '?'], sides: [p.c + 'cm', p.a + 'cm', p.b + 'cm'] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 2) + 'cm', (p.a + p.c) + 'cm'],
        hint: '세 변의 길이를 모두 더해요.',
        steps: [p.a + ' + ' + p.b + ' + ' + p.c + ' = ' + s + 'cm']
      };
    },
    [{ a: 8, b: 8, c: 6 }],
    function (rng) {
      var a, c;
      do { a = ri(rng, 5, 12); c = ri(rng, 3, 10); } while (c >= 2 * a);
      return { a: a, b: a, c: c };
    }
  );

  var triPerimMissing = F(
    function (p) {
      var d = p.perim - p.a - p.b;
      return {
        prompt: '삼각형의 둘레가 ' + p.perim + 'cm이고 두 변이 ' + p.a + 'cm, ' + p.b + 'cm일 때, 나머지 한 변은 몇 cm인가요?',
        svg: triSVG([58, 48, 74], { vlabels: ['?', '?', '?'], sides: [p.a + 'cm', '?', p.b + 'cm'] }),
        ans: d + 'cm',
        wrong: [(d + 1) + 'cm', (d - 1) + 'cm', (p.perim + p.a - p.b) + 'cm'],
        hint: '둘레에서 두 변의 길이를 빼면 나머지 한 변이 나와요.',
        steps: [p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + 'cm', p.perim + ' - ' + (p.a + p.b) + ' = ' + d + 'cm']
      };
    },
    [{ perim: 24, a: 7, b: 9 }],
    function (rng) {
      var a, b, d;
      do { a = ri(rng, 4, 10); b = ri(rng, 5, 11); d = ri(rng, 4, 12); } while (a + b <= d || a + d <= b || b + d <= a);
      return { perim: a + b + d, a: a, b: b };
    }
  );

  /* ---------- L4 ---------- */
  var triIsoPerimBaseFind = F(
    function (p) {
      var base = p.perim - 2 * p.equal;
      return {
        prompt: '이등변삼각형의 둘레가 ' + p.perim + 'cm이고 길이가 같은 두 변이 각각 ' + p.equal + 'cm일 때, 밑변은 몇 cm인가요?',
        svg: triSVG([68, 68, 44], { vlabels: ['?', '?', '?'], sides: ['?', p.equal + 'cm', p.equal + 'cm'], ticks: [0, 1, 1] }),
        ans: base + 'cm',
        wrong: [(base + 2) + 'cm', (base - 2) + 'cm', (p.perim - p.equal) + 'cm'],
        hint: '같은 두 변의 길이를 두 번 빼요.',
        steps: [p.equal + ' + ' + p.equal + ' = ' + (2 * p.equal) + 'cm', p.perim + ' - ' + (2 * p.equal) + ' = ' + base + 'cm']
      };
    },
    [{ perim: 30, equal: 11 }],
    function (rng) {
      var equal = ri(rng, 6, 14);
      var base = ri(rng, 3, 10);
      return { perim: 2 * equal + base, equal: equal };
    }
  );

  var triIsoApex30 = F(
    function () {
      return {
        prompt: '이등변삼각형의 꼭지각이 30°일 때, 밑각 중 한 각의 크기는 몇 도인가요?',
        svg: triSVG([75, 75, 30], { vlabels: ['?', '?', '30°'], ticks: [0, 1, 1] }),
        ans: '75°', wrong: ['150°', '85°', '65°'],
        hint: '꼭지각을 빼고 남은 각을 반으로 나누어요.',
        steps: ['180° - 30° = 150°', '150° ÷ 2 = 75°']
      };
    },
    [{}],
    function () { return {}; }
  );

  var triLargestEqual = F(
    function (p) {
      var d = (180 - p.big) / 2;
      return {
        prompt: '삼각형에서 가장 큰 각이 ' + p.big + '°이고 나머지 두 각의 크기가 같을 때, 나머지 한 각의 크기는 몇 도인가요?',
        svg: triSVG([d, d, p.big], { vlabels: ['?', '?', p.big + '°'] }),
        ans: d + '°',
        wrong: [(180 - p.big) + '°', (d + 10) + '°', (d - 10) + '°'],
        hint: '나머지 두 각의 합을 구한 뒤 반으로 나누어요.',
        steps: ['나머지 두 각의 합: 180° - ' + p.big + '° = ' + (180 - p.big) + '°', (180 - p.big) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ big: 100 }],
    function (rng) { return { big: pick(rng, [80, 90, 100, 110, 120, 130]) }; }
  );

  var triDiffLarge = F(
    function (p) {
      var rem = 180 - p.a;
      var large = (rem + p.diff) / 2;
      var small = (rem - p.diff) / 2;
      return {
        prompt: '삼각형에서 한 각이 ' + p.a + '°이고 나머지 두 각의 차가 ' + p.diff + '°일 때, 나머지 두 각 중 큰 각은 몇 도인가요?',
        svg: triSVG([p.a, large, small], { vlabels: [p.a + '°', '?', '?'] }),
        ans: large + '°',
        wrong: [small + '°', (large + 10) + '°', (large - 10) + '°'],
        hint: '나머지 두 각의 합을 구한 뒤, 합과 차를 더해 반으로 나누면 큰 각이 돼요.',
        steps: [
          '나머지 두 각의 합: 180° - ' + p.a + '° = ' + rem + '°',
          '큰 각 = (' + rem + '° + ' + p.diff + '°) ÷ 2 = ' + large + '°'
        ]
      };
    },
    [{ a: 40, diff: 20 }],
    function (rng) {
      var a, diff, rem;
      do { a = ri(rng, 5, 9) * 5; diff = ri(rng, 2, 4) * 10; rem = 180 - a; } while (diff >= rem - 20);
      return { a: a, diff: diff };
    }
  );

  var triRightDiff = F(
    function (p) {
      var large = (90 + p.diff) / 2;
      var small = (90 - p.diff) / 2;
      return {
        prompt: '직각삼각형에서 두 예각의 크기의 차가 ' + p.diff + '°일 때, 두 예각 중 큰 각은 몇 도인가요?',
        svg: triSVG([large, 90, small], { vlabels: ['?', '', '?'], right: 1 }),
        ans: large + '°',
        wrong: [small + '°', (large + 10) + '°', (large - 10) + '°'],
        hint: '두 예각의 합은 90°예요. 합과 차를 더해 반으로 나누면 큰 각이 돼요.',
        steps: ['두 예각의 합은 180° - 90° = 90°입니다.', '큰 예각 = (90° + ' + p.diff + '°) ÷ 2 = ' + large + '°']
      };
    },
    [{ diff: 20 }],
    function (rng) { return { diff: pick(rng, [10, 20, 30, 40]) }; }
  );

  var triIsoApexMore = F(
    function (p) {
      var base = (180 - p.more) / 3;
      var apex = base + p.more;
      return {
        prompt: '이등변삼각형에서 꼭지각이 밑각보다 ' + p.more + '° 클 때, 꼭지각의 크기는 몇 도인가요?',
        svg: triSVG([base, base, apex], { vlabels: ['?', '?', '?'], ticks: [0, 1, 1] }),
        ans: apex + '°',
        wrong: [base + '°', (apex + 10) + '°', (apex - 10) + '°'],
        hint: '밑각을 □라고 하면 꼭지각은 □보다 큰 각이에요. 세 각의 합은 180°예요.',
        steps: [
          '밑각을 □라 하면 꼭지각은 □+' + p.more + '°입니다.',
          '□ + □ + (□+' + p.more + '°) = 180° → 3×□ = ' + (180 - p.more) + '° → 밑각 = ' + base + '°',
          '꼭지각 = ' + base + '° + ' + p.more + '° = ' + apex + '°'
        ]
      };
    },
    [{ more: 30 }],
    function (rng) { return { more: pick(rng, [15, 30, 45, 60]) }; }
  );

  var triIsoBaseMore = F(
    function (p) {
      var base = (180 - p.more) / 3;
      var apex = base + p.more;
      return {
        prompt: '이등변삼각형에서 꼭지각이 밑각보다 ' + p.more + '° 클 때, 밑각의 크기는 몇 도인가요?',
        svg: triSVG([base, base, apex], { vlabels: ['?', '?', '?'], ticks: [0, 1, 1] }),
        ans: base + '°',
        wrong: [apex + '°', (base + 10) + '°', (base - 10) + '°'],
        hint: '밑각을 □라고 하면 꼭지각은 □보다 큰 각이에요. 세 각의 합은 180°예요.',
        steps: [
          '밑각을 □라 하면 꼭지각은 □+' + p.more + '°입니다.',
          '□ + □ + (□+' + p.more + '°) = 180° → 3×□ = ' + (180 - p.more) + '° → 밑각 = ' + base + '°'
        ]
      };
    },
    [{ more: 60 }],
    function (rng) { return { more: pick(rng, [15, 30, 45, 60]) }; }
  );

  var triEquiPerim45 = F(
    function (p) {
      var s = p.perim / 3;
      return {
        prompt: '정삼각형의 둘레가 ' + p.perim + 'cm일 때 한 변은 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: ['?', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s + 1) + 'cm', (s - 1) + 'cm', (s * 3) + 'cm'],
        hint: '세 변의 길이가 같으므로 둘레를 3으로 나누어요.',
        steps: [p.perim + ' ÷ 3 = ' + s + 'cm']
      };
    },
    [{ perim: 45 }],
    function (rng) { return { perim: ri(rng, 4, 16) * 3 }; }
  );

  var triIsoPerim40 = F(
    function (p) {
      var s = (p.perim - p.base) / 2;
      return {
        prompt: '이등변삼각형의 둘레가 ' + p.perim + 'cm이고 밑변이 ' + p.base + 'cm일 때, 길이가 같은 두 변 중 한 변은 몇 cm인가요?',
        svg: triSVG([68, 68, 44], { vlabels: ['?', '?', '?'], sides: [p.base + 'cm', '?', '?'], ticks: [0, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.perim - p.base) + 'cm', (s + 2) + 'cm', (s - 2) + 'cm'],
        hint: '둘레에서 밑변을 빼고 2로 나누어요.',
        steps: [p.perim + ' - ' + p.base + ' = ' + (p.perim - p.base) + 'cm', (p.perim - p.base) + ' ÷ 2 = ' + s + 'cm']
      };
    },
    [{ perim: 40, base: 12 }],
    function (rng) {
      var base = ri(rng, 3, 9) * 2;
      var s = ri(rng, base / 2 + 4, base / 2 + 11);
      return { perim: 2 * s + base, base: base };
    }
  );

  var triRightBigDiff = F(
    function (p) {
      var small = (90 - p.diff) / 2;
      var large = (90 + p.diff) / 2;
      return {
        prompt: '삼각형에서 가장 큰 각이 90°이고 나머지 두 각의 차가 ' + p.diff + '°일 때, 나머지 두 각 중 작은 각은 몇 도인가요?',
        svg: triSVG([large, 90, small], { vlabels: ['?', '', '?'], right: 1 }),
        ans: small + '°',
        wrong: [large + '°', (small + 10) + '°', (small - 10) + '°'],
        hint: '나머지 두 각의 합은 90°예요. 합에서 차를 빼고 반으로 나누어요.',
        steps: ['나머지 두 각의 합: 180° - 90° = 90°', '(' + '90° - ' + p.diff + '°) ÷ 2 = ' + small + '°']
      };
    },
    [{ diff: 30 }],
    function (rng) { return { diff: pick(rng, [10, 20, 30, 40]) }; }
  );

  var triEquiSidesSum = F(
    function (p) {
      var s = p.side * 3;
      return {
        prompt: '정삼각형의 한 변이 ' + p.side + 'cm입니다. 세 변의 길이를 모두 더하면 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: [p.side + 'cm', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.side * 2) + 'cm', (s + 3) + 'cm', (p.side * 4) + 'cm'],
        hint: '정삼각형은 세 변의 길이가 모두 같아요.',
        steps: [p.side + ' × 3 = ' + s + 'cm']
      };
    },
    [{ side: 6 }],
    function (rng) { return { side: ri(rng, 3, 12) }; }
  );

  var triRightDouble = F(
    function () {
      return {
        prompt: '직각삼각형에서 한 예각이 다른 예각의 2배일 때, 작은 예각은 몇 도인가요?',
        svg: triSVG([60, 90, 30], { vlabels: ['?', '', '?'], right: 1 }),
        ans: '30°', wrong: ['45°', '60°', '20°'],
        hint: '작은 예각을 □라 하면 큰 예각은 □×2예요. 두 예각의 합은 90°예요.',
        steps: ['작은 예각을 □라 하면 □ + 2×□ = 90°입니다.', '3×□ = 90° → □ = 30°']
      };
    },
    [{}],
    function () { return {}; }
  );

  var triIsoBaseSum = F(
    function (p) {
      var apex = 180 - p.sum;
      return {
        prompt: '이등변삼각형에서 두 밑각의 크기의 합이 ' + p.sum + '°일 때, 꼭지각의 크기는 몇 도인가요?',
        svg: triSVG([p.sum / 2, p.sum / 2, apex], { vlabels: ['?', '?', '?'], ticks: [0, 1, 1] }),
        ans: apex + '°',
        wrong: [p.sum + '°', (apex + 10) + '°', (apex - 10) + '°'],
        hint: '삼각형의 세 각의 합은 180°예요. 두 밑각의 합을 빼요.',
        steps: ['180° - ' + p.sum + '° = ' + apex + '°']
      };
    },
    [{ sum: 130 }],
    function (rng) { var s = pick(rng, [100, 110, 120, 130, 140]); return { sum: s }; }
  );

  var triIsoApex110 = F(
    function (p) {
      var d = (180 - p.apex) / 2;
      return {
        prompt: '꼭지각이 ' + p.apex + '°인 이등변삼각형에서 두 밑각 중 한 각의 크기는 몇 도인가요?',
        svg: triSVG([d, d, p.apex], { vlabels: ['?', '?', p.apex + '°'], ticks: [0, 1, 1] }),
        ans: d + '°',
        wrong: [(180 - p.apex) + '°', (d + 5) + '°', (d - 5) + '°'],
        hint: '두 밑각의 크기는 같아요. 남은 각을 반으로 나누어요.',
        steps: ['180° - ' + p.apex + '° = ' + (180 - p.apex) + '°', (180 - p.apex) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ apex: 110 }],
    function (rng) { return { apex: pick(rng, [20, 40, 80, 100, 120, 140]) }; }
  );

  var triEquiRibbon = F(
    function (p) {
      var s = p.side * 3;
      return {
        prompt: '정삼각형 모양의 색종이 한 변이 ' + p.side + 'cm입니다. 색종이의 테두리의 길이는 모두 몇 cm인가요?',
        svg: triSVG([60, 60, 60], { vlabels: ['?', '?', '?'], sides: [p.side + 'cm', '', ''], ticks: [1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(p.side * 2) + 'cm', (s + 2) + 'cm', (s - 2) + 'cm'],
        hint: '테두리의 길이는 세 변의 길이를 모두 더한 것과 같아요.',
        steps: ['정삼각형의 세 변의 길이는 모두 ' + p.side + 'cm입니다.', p.side + ' × 3 = ' + s + 'cm']
      };
    },
    [{ side: 9 }],
    function (rng) { return { side: ri(rng, 4, 12) }; }
  );

  SPECS.triangles = {
    1: [triClassL1],
    2: [triIsoSide, triEquiSide, triIsoBaseAngle, triSum, triTwoAngles, triPerimeter, triEquiPerim, triIsoPerim, triRightOtherAngle, triPartialSum],
    3: [triEquiPerimGiven, triIsoPerimFindSide, triIsoApexGiven, triIsoBaseGiven, triTwoAnglesRight, triAllEqual, triRight25, triIsoRightApex, triEquiSide7Perim, triIsoSides886, triPerimMissing],
    4: [triIsoPerimBaseFind, triIsoApex30, triLargestEqual, triDiffLarge, triRightDiff, triIsoApexMore, triIsoBaseMore, triEquiPerim45, triIsoPerim40, triRightBigDiff, triEquiSidesSum, triRightDouble, triIsoBaseSum, triIsoApex110, triEquiRibbon]
  };
  /* ======================================================================
     UNIT 5. quadrilaterals — 사각형 (60문제: L1~L4 각 15문제)
     ====================================================================== */
  var QUAD_NAMES = ['직사각형', '정사각형', '평행사변형', '마름모', '사다리꼴'];
  var QUAD_WRONG = {
    rectangle: ['정사각형', '평행사변형', '사다리꼴'],
    square: ['직사각형', '마름모', '평행사변형'],
    parallelogram: ['사다리꼴', '직사각형', '마름모'],
    rhombus: ['정사각형', '평행사변형', '사다리꼴'],
    trapezoid: ['평행사변형', '직사각형', '마름모']
  };
  var QUAD_ANS = {
    rectangle: '직사각형', square: '정사각형', parallelogram: '평행사변형',
    rhombus: '마름모', trapezoid: '사다리꼴'
  };
  function quadPerimWrong(p, unit) {
    return [p + 2 * (unit === 'cm' ? 2 : 1), p - 2, Math.round(p * 1.5)].map(function (x) { return x + unit; });
  }

  /* ---------- L1 ---------- */
  var quaDiagram = F(
    function (p) {
      var opt = {};
      if (p.type === 'rectangle' || p.type === 'square') opt.right = [1, 1, 1, 1];
      if (p.type === 'rhombus' || p.type === 'square') opt.ticks = [1, 1, 1, 1];
      var nm = p.nm || ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'];
      opt.vlabels = nm;
      return {
        prompt: '그림의 사각형 ' + nm.join('') + '은 무엇이라고 하나요?',
        svg: quadSVG(p.type, opt),
        ans: QUAD_ANS[p.type],
        wrong: QUAD_WRONG[p.type],
        hint: '변의 길이와 각의 크기, 평행한 변의 개수를 살펴보세요.',
        steps: [
          p.type === 'rectangle' ? '네 각이 모두 직각이고 마주 보는 두 변의 길이가 같습니다.' :
            p.type === 'square' ? '네 각이 모두 직각이고 네 변의 길이가 모두 같습니다.' :
              p.type === 'parallelogram' ? '두 쌍의 대변이 각각 평행합니다.' :
                p.type === 'rhombus' ? '네 변의 길이가 모두 같고 두 쌍의 대변이 평행합니다.' :
                  '한 쌍의 대변만 평행합니다.',
          '따라서 ' + QUAD_ANS[p.type] + '입니다.'
        ]
      };
    },
    [
      { type: 'rectangle', nm: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'] },
      { type: 'square', nm: ['ㅁ', 'ㅂ', 'ㅅ', 'ㅇ'] },
      { type: 'parallelogram', nm: ['ㅈ', 'ㅊ', 'ㅋ', 'ㅌ'] },
      { type: 'rhombus', nm: ['ㅍ', 'ㅎ', 'ㄱ', 'ㄴ'] },
      { type: 'trapezoid', nm: ['ㄷ', 'ㄹ', 'ㅁ', 'ㅂ'] }
    ],
    function (rng) { return { type: pick(rng, ['rectangle', 'square', 'parallelogram', 'rhombus', 'trapezoid']), nm: pick(rng, [['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'], ['ㅁ', 'ㅂ', 'ㅅ', 'ㅇ'], ['ㅈ', 'ㅊ', 'ㅋ', 'ㅌ'], ['ㅍ', 'ㅎ', 'ㄱ', 'ㄴ']]) }; }
  );

  var quaConcept1 = F(
    function (p) {
      var k = p.k;
      if (k === 'trapOnly') return {
        prompt: '한 쌍의 대변만 평행한 사각형은 무엇이라고 하나요?',
        svg: iconSVG('□', '사각형'),
        ans: '사다리꼴', wrong: ['평행사변형', '직사각형', '마름모'],
        hint: '평행한 변이 한 쌍뿐인 사각형이에요.',
        steps: ['한 쌍의 대변만 평행한 사각형을 사다리꼴이라고 합니다.', '따라서 정답은 사다리꼴입니다.']
      };
      if (k === 'squareDef') return {
        prompt: '네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은 무엇이라고 하나요?',
        svg: iconSVG('□', '사각형'),
        ans: '정사각형', wrong: ['직사각형', '마름모', '평행사변형'],
        hint: '네 각이 모두 직각이면서 네 변의 길이까지 모두 같아요.',
        steps: ['네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은 정사각형입니다.', '따라서 정답은 정사각형입니다.']
      };
      if (k === 'rectAngles') return {
        prompt: '직사각형의 네 각은 각각 몇 도인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1] }),
        ans: '90°', wrong: ['60°', '180°', '360°'],
        hint: '직사각형은 네 각이 모두 같아요. 사각형의 네 각의 합을 4로 나누어 생각해 보세요.',
        steps: ['직사각형은 네 각의 크기가 모두 같습니다.', '사각형의 네 각의 합은 360°이므로 360° ÷ 4 = 90°입니다.']
      };
      if (k === 'quadSum') return {
        prompt: '사각형 네 각의 크기를 모두 더하면 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: ['?', '?', '?', '?'] }),
        ans: '360°', wrong: ['180°', '270°', '540°'],
        hint: '사각형을 대각선으로 나누어 삼각형 두 개로 생각해 보세요.',
        steps: ['사각형은 대각선으로 삼각형 두 개로 나눌 수 있습니다.', '180° × 2 = 360°입니다.']
      };
      if (k === 'ppOpp') return {
        prompt: '평행사변형에서 마주 보는 두 각의 크기는 서로 어떤가요?',
        svg: quadSVG('parallelogram', { vlabels: ['?', '', '?', ''] }),
        ans: '같습니다', wrong: ['다릅니다', '항상 90°입니다', '두 배입니다'],
        hint: '평행사변형을 반 바퀴 돌려 보면 같은 모양이 돼요.',
        steps: ['평행사변형에서 마주 보는 두 각의 크기는 같습니다.', '따라서 정답은 ‘같습니다’입니다.']
      };
      if (k === 'trapPair') return {
        prompt: '사다리꼴에서 서로 평행한 변은 몇 쌍인가요?',
        svg: quadSVG('trapezoid'),
        ans: '1쌍', wrong: ['2쌍', '3쌍', '0쌍'],
        hint: '사다리꼴은 평행한 변이 딱 한 쌍만 있어요.',
        steps: ['사다리꼴은 한 쌍의 대변만 평행합니다.', '따라서 1쌍입니다.']
      };
      if (k === 'rhombusSides') return {
        prompt: '마름모의 네 변의 길이는 서로 어떤가요?',
        svg: quadSVG('rhombus', { ticks: [1, 1, 1, 1] }),
        ans: '모두 같습니다', wrong: ['모두 다릅니다', '두 변만 같습니다', '마주 보는 두 변만 같습니다'],
        hint: '마름모는 네 변의 길이가 서로 같아요.',
        steps: ['마름모는 네 변의 길이가 모두 같습니다.', '따라서 정답은 ‘모두 같습니다’입니다.']
      };
      if (k === 'rectOppSides') return {
        prompt: '직사각형에서 마주 보는 두 변의 길이는 서로 어떤가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1] }),
        ans: '같습니다', wrong: ['다릅니다', '두 배입니다', '절반입니다'],
        hint: '직사각형의 마주 보는 두 변은 길이가 서로 같아요.',
        steps: ['직사각형은 마주 보는 두 변의 길이가 같습니다.', '따라서 정답은 ‘같습니다’입니다.']
      };
      if (k === 'squareDiagLen') return {
        prompt: '정사각형의 두 대각선의 길이는 서로 어떤가요?',
        svg: quadSVG('square', { diag: true, ticks: [1, 1, 1, 1] }),
        ans: '같습니다', wrong: ['다릅니다', '두 배입니다', '절반입니다'],
        hint: '정사각형의 두 대각선은 길이가 서로 같아요.',
        steps: ['정사각형의 두 대각선은 길이가 같습니다.', '따라서 정답은 ‘같습니다’입니다.']
      };
      return {
        prompt: '마름모의 두 대각선은 서로 어떻게 만나나요?',
        svg: quadSVG('rhombus', { diag: true }),
        ans: '수직으로 만납니다', wrong: ['평행하게 만납니다', '만나지 않습니다', '60°로 만납니다'],
        hint: '마름모의 두 대각선은 직각을 이루며 만나요.',
        steps: ['마름모의 두 대각선은 서로 수직으로 만납니다.', '따라서 정답은 ‘수직으로 만납니다’입니다.']
      };
    },
    [
      { k: 'trapOnly' }, { k: 'squareDef' }, { k: 'rectAngles' }, { k: 'quadSum' }, { k: 'ppOpp' },
      { k: 'trapPair' }, { k: 'rhombusSides' }, { k: 'rectOppSides' }, { k: 'squareDiagLen' }, { k: 'rhombusDiag' }
    ],
    function (rng) { return { k: pick(rng, ['trapOnly', 'squareDef', 'rectAngles', 'quadSum', 'ppOpp', 'trapPair', 'rhombusSides', 'rectOppSides', 'squareDiagLen', 'rhombusDiag']) }; }
  );

  /* ---------- L2 ---------- */
  var quaRectPerim = F(
    function (p) {
      var per = 2 * (p.a + p.b);
      return {
        prompt: '가로가 ' + p.a + 'cm, 세로가 ' + p.b + 'cm인 직사각형의 둘레는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1], slabels: [p.a + 'cm', p.b + 'cm', '', ''] }),
        ans: per + 'cm',
        wrong: [(p.a + p.b) + 'cm', (per + 2) + 'cm', (per - 2) + 'cm'],
        hint: '직사각형의 둘레는 (가로 + 세로) × 2로 구해요.',
        steps: ['(가로 + 세로) = ' + p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + 'cm', '(' + p.a + ' + ' + p.b + ') × 2 = ' + per + 'cm']
      };
    },
    [{ a: 8, b: 5 }, { a: 12, b: 7 }],
    function (rng) { return { a: ri(rng, 5, 14), b: ri(rng, 3, 10) }; }
  );

  var quaSquarePerim = F(
    function (p) {
      var per = 4 * p.s;
      return {
        prompt: '한 변의 길이가 ' + p.s + 'cm인 정사각형의 둘레는 몇 cm인가요?',
        svg: quadSVG('square', { right: [1, 1, 1, 1], ticks: [1, 1, 1, 1], slabels: [p.s + 'cm', '', '', ''] }),
        ans: per + 'cm',
        wrong: [(p.s * 2) + 'cm', (per + 4) + 'cm', (per - 4) + 'cm'],
        hint: '정사각형은 네 변의 길이가 모두 같아요.',
        steps: ['네 변의 길이가 모두 ' + p.s + 'cm입니다.', p.s + ' × 4 = ' + per + 'cm']
      };
    },
    [{ s: 6 }, { s: 9 }],
    function (rng) { return { s: ri(rng, 3, 14) }; }
  );

  var quaPPPerim = F(
    function (p) {
      var per = 2 * (p.a + p.b);
      return {
        prompt: '이웃한 두 변의 길이가 각각 ' + p.a + 'cm, ' + p.b + 'cm인 평행사변형의 둘레는 몇 cm인가요?',
        svg: quadSVG('parallelogram', { slabels: [p.a + 'cm', p.b + 'cm', '', ''] }),
        ans: per + 'cm',
        wrong: [(p.a + p.b) + 'cm', (per + 2) + 'cm', (per - 2) + 'cm'],
        hint: '평행사변형은 마주 보는 두 변의 길이가 같아서 (이웃한 두 변의 합) × 2로 구해요.',
        steps: ['이웃한 두 변의 합: ' + p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + 'cm', '(' + p.a + ' + ' + p.b + ') × 2 = ' + per + 'cm']
      };
    },
    [{ a: 7, b: 4 }, { a: 9, b: 6 }],
    function (rng) { return { a: ri(rng, 5, 12), b: ri(rng, 3, 9) }; }
  );

  var quaRhombusPerim = F(
    function (p) {
      var per = 4 * p.s;
      return {
        prompt: '한 변의 길이가 ' + p.s + 'cm인 마름모의 둘레는 몇 cm인가요?',
        svg: quadSVG('rhombus', { ticks: [1, 1, 1, 1], slabels: [p.s + 'cm', '', '', ''] }),
        ans: per + 'cm',
        wrong: [(p.s * 2) + 'cm', (per + 4) + 'cm', (per - 4) + 'cm'],
        hint: '마름모는 네 변의 길이가 모두 같아요.',
        steps: [p.s + ' × 4 = ' + per + 'cm']
      };
    },
    [{ s: 5 }, { s: 8 }],
    function (rng) { return { s: ri(rng, 3, 14) }; }
  );

  var quaPPOppAngle = F(
    function (p) {
      return {
        prompt: '평행사변형에서 한 각이 ' + p.a + '°일 때, 마주 보는 각의 크기는 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: [p.a + '°', '', '?', ''] }),
        ans: p.a + '°',
        wrong: degWrong(p.a),
        hint: '평행사변형에서 마주 보는 두 각의 크기는 서로 같아요.',
        steps: ['마주 보는 각의 크기는 같습니다.', '한 각이 ' + p.a + '°이므로 마주 보는 각도 ' + p.a + '°입니다.']
      };
    },
    [{ a: 70 }],
    function (rng) { return { a: pick(rng, [55, 65, 70, 75, 110, 115, 120]) }; }
  );

  var quaPPAdjAngle = F(
    function (p) {
      var d = 180 - p.a;
      return {
        prompt: '평행사변형에서 한 각이 ' + p.a + '°일 때, 그 각과 이웃한 각의 크기는 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: [p.a + '°', '?', '', ''] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '평행사변형에서 이웃한 두 각의 크기의 합은 180°예요.',
        steps: ['이웃한 두 각의 합은 180°입니다.', '180° - ' + p.a + '° = ' + d + '°']
      };
    },
    [{ a: 70 }, { a: 115 }],
    function (rng) { return { a: pick(rng, [55, 65, 75, 105, 110, 120, 125]) }; }
  );

  var quaMissingAngle = F(
    function (p) {
      var d = 360 - p.a - p.b - p.c;
      return {
        prompt: '사각형에서 세 각이 ' + p.a + '°, ' + p.b + '°, ' + p.c + '°일 때 나머지 한 각은 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.b + '°', p.c + '°', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요. 세 각을 더한 만큼을 빼요.',
        steps: [p.a + '° + ' + p.b + '° + ' + p.c + '° = ' + (p.a + p.b + p.c) + '°', '360° - ' + (p.a + p.b + p.c) + '° = ' + d + '°']
      };
    },
    [{ a: 80, b: 100, c: 90 }],
    function (rng) {
      var a, b, c, d;
      do { a = ri(rng, 12, 20) * 5; b = ri(rng, 12, 20) * 5; c = ri(rng, 12, 20) * 5; d = 360 - a - b - c; } while (d < 50 || d > 140);
      return { a: a, b: b, c: c };
    }
  );

  var quaPPSum = F(
    function () {
      return {
        prompt: '평행사변형의 네 각의 크기의 합은 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: ['?', '?', '?', '?'] }),
        ans: '360°', wrong: ['180°', '270°', '540°'],
        hint: '평행사변형도 사각형이에요. 사각형의 네 각의 합을 생각해 보세요.',
        steps: ['평행사변형은 사각형이므로 네 각의 합은 360°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaRhombusOpp = F(
    function (p) {
      return {
        prompt: '마름모에서 한 각이 ' + p.a + '°일 때, 마주 보는 각의 크기는 몇 도인가요?',
        svg: quadSVG('rhombus', { vlabels: [p.a + '°', '', '?', ''] }),
        ans: p.a + '°',
        wrong: degWrong(p.a),
        hint: '마름모에서도 마주 보는 두 각의 크기는 서로 같아요.',
        steps: ['마주 보는 각의 크기는 같습니다.', '따라서 ' + p.a + '°입니다.']
      };
    },
    [{ a: 60 }],
    function (rng) { return { a: pick(rng, [50, 60, 70, 110, 120, 130]) }; }
  );

  var quaAdjSum = F(
    function () {
      return {
        prompt: '평행사변형에서 이웃한 두 각의 크기의 합은 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: ['?', '?', '', ''] }),
        ans: '180°', wrong: ['90°', '360°', '270°'],
        hint: '이웃한 두 각은 한 변을 사이에 두고 있어요. 두 각을 이어 붙이면 직선처럼 펼쳐져요.',
        steps: ['평행사변형에서 이웃한 두 각의 합은 180°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  /* ---------- L3 ---------- */
  var quaRectFindSide = F(
    function (p) {
      var s = p.per / 2 - p.a;
      return {
        prompt: '직사각형의 둘레가 ' + p.per + 'cm이고 가로가 ' + p.a + 'cm일 때, 세로는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1], slabels: [p.a + 'cm', '?', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 1) + 'cm', (p.per - p.a) + 'cm'],
        hint: '둘레를 2로 나누면 가로와 세로의 길이의 합이 돼요. 거기서 가로를 빼요.',
        steps: ['가로 + 세로 = ' + p.per + ' ÷ 2 = ' + (p.per / 2) + 'cm', (p.per / 2) + ' - ' + p.a + ' = ' + s + 'cm']
      };
    },
    [{ per: 28, a: 9 }, { per: 36, a: 11 }],
    function (rng) {
      var a = ri(rng, 7, 14), s = ri(rng, 3, 9);
      return { per: 2 * (a + s), a: a };
    }
  );

  var quaSquareFindSide = F(
    function (p) {
      var s = p.per / 4;
      return {
        prompt: '정사각형의 둘레가 ' + p.per + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: quadSVG('square', { right: [1, 1, 1, 1], ticks: [1, 1, 1, 1], slabels: ['?', '', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 1) + 'cm', (s - 1) + 'cm', (p.per / 2) + 'cm'],
        hint: '정사각형은 네 변의 길이가 모두 같아요. 둘레를 4로 나누어요.',
        steps: [p.per + ' ÷ 4 = ' + s + 'cm']
      };
    },
    [{ per: 32 }, { per: 44 }],
    function (rng) { return { per: ri(rng, 4, 15) * 4 }; }
  );

  var quaRhombusFindSide = F(
    function (p) {
      var s = p.per / 4;
      return {
        prompt: '마름모의 둘레가 ' + p.per + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: quadSVG('rhombus', { ticks: [1, 1, 1, 1], slabels: ['?', '', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 1) + 'cm', (s - 1) + 'cm', (p.per / 2) + 'cm'],
        hint: '마름모는 네 변의 길이가 모두 같아요. 둘레를 4로 나누어요.',
        steps: [p.per + ' ÷ 4 = ' + s + 'cm']
      };
    },
    [{ per: 36 }],
    function (rng) { return { per: ri(rng, 4, 14) * 4 }; }
  );

  var quaPPFindSide = F(
    function (p) {
      var s = p.per / 2 - p.a;
      return {
        prompt: '평행사변형의 둘레가 ' + p.per + 'cm이고 이웃한 두 변 중 한 변이 ' + p.a + 'cm일 때, 다른 변은 몇 cm인가요?',
        svg: quadSVG('parallelogram', { slabels: [p.a + 'cm', '?', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 1) + 'cm', (p.per - p.a) + 'cm'],
        hint: '평행사변형의 둘레를 2로 나누면 이웃한 두 변의 길이의 합이 돼요.',
        steps: ['이웃한 두 변의 합: ' + p.per + ' ÷ 2 = ' + (p.per / 2) + 'cm', (p.per / 2) + ' - ' + p.a + ' = ' + s + 'cm']
      };
    },
    [{ per: 30, a: 9 }],
    function (rng) {
      var a = ri(rng, 7, 12), s = ri(rng, 3, 8);
      return { per: 2 * (a + s), a: a };
    }
  );

  var quaQuadFourth = F(
    function (p) {
      var d = 360 - p.a - p.b - p.c;
      return {
        prompt: '사각형의 세 각이 ' + p.a + '°, ' + p.b + '°, ' + p.c + '°일 때 나머지 한 각은 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.b + '°', p.c + '°', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요.',
        steps: [p.a + '° + ' + p.b + '° + ' + p.c + '° = ' + (p.a + p.b + p.c) + '°', '360° - ' + (p.a + p.b + p.c) + '° = ' + d + '°']
      };
    },
    [{ a: 95, b: 85, c: 110 }, { a: 120, b: 60, c: 75 }],
    function (rng) {
      var a, b, c, d;
      do { a = ri(rng, 11, 21) * 5; b = ri(rng, 11, 21) * 5; c = ri(rng, 11, 21) * 5; d = 360 - a - b - c; } while (d < 50 || d > 140);
      return { a: a, b: b, c: c };
    }
  );

  var quaEqualPair = F(
    function (p) {
      var d = (360 - 2 * p.a) / 2;
      return {
        prompt: '사각형의 두 각이 ' + p.a + '°로 같고 나머지 두 각도 서로 같을 때, 나머지 한 각은 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: [p.a + '°', p.a + '°', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요. 같은 두 각을 빼고 남은 것을 반으로 나눠요.',
        steps: ['360° - ' + p.a + '° - ' + p.a + '° = ' + (360 - 2 * p.a) + '°', (360 - 2 * p.a) + '° ÷ 2 = ' + d + '°']
      };
    },
    [{ a: 100 }],
    function (rng) { return { a: pick(rng, [85, 95, 105, 110, 115, 120]) }; }
  );

  var quaRectDiff = F(
    function (p) {
      var longSide = p.short + p.diff;
      var per = 2 * (longSide + p.short);
      return {
        prompt: '가로가 세로보다 ' + p.diff + 'cm 긴 직사각형이 있습니다. 세로가 ' + p.short + 'cm일 때 둘레는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1], slabels: ['?', p.short + 'cm', '', ''] }),
        ans: per + 'cm',
        wrong: [(longSide + p.short) + 'cm', (per - 6) + 'cm', (per + 6) + 'cm'],
        hint: '가로의 길이를 먼저 구한 다음, (가로 + 세로) × 2로 둘레를 구해요.',
        steps: ['가로: ' + p.short + ' + ' + p.diff + ' = ' + longSide + 'cm', '(' + longSide + ' + ' + p.short + ') × 2 = ' + per + 'cm']
      };
    },
    [{ short: 6, diff: 3 }],
    function (rng) { var s = ri(rng, 4, 9); return { short: s, diff: ri(rng, 2, 5) }; }
  );

  var quaSquare7 = F(
    function (p) {
      var per = 4 * p.s;
      return {
        prompt: '한 변이 ' + p.s + 'cm인 정사각형의 둘레는 몇 cm인가요?',
        svg: quadSVG('square', { right: [1, 1, 1, 1], ticks: [1, 1, 1, 1], slabels: [p.s + 'cm', '', '', ''] }),
        ans: per + 'cm',
        wrong: [(p.s * 3) + 'cm', (p.s * 2) + 'cm', (per + 5) + 'cm'],
        hint: '정사각형의 네 변의 길이는 모두 같아요.',
        steps: [p.s + ' × 4 = ' + per + 'cm']
      };
    },
    [{ s: 7 }],
    function (rng) { return { s: ri(rng, 4, 12) }; }
  );

  var quaPPRemainSum = F(
    function (p) {
      var d = 360 - p.a;
      return {
        prompt: '평행사변형에서 한 각이 ' + p.a + '°일 때, 나머지 세 각의 크기를 모두 더하면 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: [p.a + '°', '?', '?', '?'] }),
        ans: d + '°',
        wrong: [(180 - p.a) + '°', (d - 40) + '°', (d + 20) + '°'],
        hint: '평행사변형의 네 각의 합은 360°예요. 한 각을 빼면 나머지 세 각의 합이 돼요.',
        steps: ['360° - ' + p.a + '° = ' + d + '°']
      };
    },
    [{ a: 65 }],
    function (rng) { return { a: pick(rng, [55, 65, 75, 105, 115, 125]) }; }
  );

  var quaRectHalfPerim = F(
    function (p) {
      var s = p.per / 2;
      return {
        prompt: '직사각형의 둘레가 ' + p.per + 'cm일 때 가로와 세로의 길이의 합은 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1] }),
        ans: s + 'cm',
        wrong: [p.per + 'cm', (s + 2) + 'cm', (s - 2) + 'cm'],
        hint: '직사각형의 둘레는 (가로 + 세로) × 2예요. 둘레를 2로 나누어요.',
        steps: [p.per + ' ÷ 2 = ' + s + 'cm']
      };
    },
    [{ per: 26 }],
    function (rng) { return { per: ri(rng, 10, 25) * 2 }; }
  );

  var quaSquareFlowerBed = F(
    function (p) {
      var s = p.per / 4;
      return {
        prompt: '정사각형 모양 화단의 둘레가 ' + p.per + 'm일 때 한 변의 길이는 몇 m인가요?',
        svg: quadSVG('square', { right: [1, 1, 1, 1], ticks: [1, 1, 1, 1], slabels: ['?', '', '', ''] }),
        ans: s + 'm',
        wrong: [(s + 2) + 'm', (s - 2) + 'm', (p.per / 2) + 'm'],
        hint: '정사각형의 네 변의 길이는 모두 같아요. 둘레를 4로 나누어요.',
        steps: [p.per + ' ÷ 4 = ' + s + 'm']
      };
    },
    [{ per: 24 }],
    function (rng) { return { per: ri(rng, 4, 12) * 4 }; }
  );

  var quaRhombusKite = F(
    function (p) {
      var s = p.per / 4;
      return {
        prompt: '마름모 모양의 연의 둘레가 ' + p.per + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: quadSVG('rhombus', { ticks: [1, 1, 1, 1], slabels: ['?', '', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 4) + 'cm', (s - 4) + 'cm', (p.per / 2) + 'cm'],
        hint: '마름모의 네 변의 길이는 모두 같아요.',
        steps: [p.per + ' ÷ 4 = ' + s + 'cm']
      };
    },
    [{ per: 48 }],
    function (rng) { return { per: ri(rng, 6, 16) * 4 }; }
  );

  /* ---------- L4 ---------- */
  var quaRectEq = F(
    function (p) {
      var sum = p.per / 2;
      var s = (sum - p.diff) / 2;
      var l = s + p.diff;
      return {
        prompt: '직사각형의 둘레가 ' + p.per + 'cm이고 가로가 세로보다 ' + p.diff + 'cm 길 때, 세로의 길이는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s + p.diff) + 'cm', (s + 2) + 'cm', (sum - p.diff) + 'cm'],
        hint: '둘레를 2로 나누면 가로와 세로의 합이에요. 세로를 □라 하면 가로는 □보다 조금 더 길어요.',
        steps: ['가로 + 세로 = ' + p.per + ' ÷ 2 = ' + sum + 'cm', '세로를 □라 하면 □ + (□+' + p.diff + ') = ' + sum + ' → 2×□ = ' + (sum - p.diff) + ' → □ = ' + s + 'cm', '가로는 ' + l + 'cm입니다.']
      };
    },
    [{ per: 30, diff: 3 }],
    function (rng) {
      var s = ri(rng, 4, 9), diff = ri(rng, 2, 6);
      return { per: 2 * (s + s + diff), diff: diff };
    }
  );

  var quaRectTriple = F(
    function (p) {
      var sum = p.per / 2;
      var s = sum / 4;
      return {
        prompt: '직사각형의 둘레가 ' + p.per + 'cm이고 가로가 세로의 3배일 때, 세로의 길이는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1] }),
        ans: s + 'cm',
        wrong: [(s * 3) + 'cm', (sum / 2) + 'cm', (s + 2) + 'cm'],
        hint: '둘레를 2로 나누면 가로와 세로의 합이에요. 세로를 □라 하면 가로는 □×3이에요.',
        steps: ['가로 + 세로 = ' + p.per + ' ÷ 2 = ' + sum + 'cm', '□ + 3×□ = ' + sum + ' → 4×□ = ' + sum + ' → □ = ' + s + 'cm']
      };
    },
    [{ per: 40 }],
    function (rng) { var s = ri(rng, 4, 9); return { per: 8 * s }; }
  );

  var quaSquare13 = F(
    function (p) {
      var s = p.per / 4;
      return {
        prompt: '정사각형의 둘레가 ' + p.per + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: quadSVG('square', { right: [1, 1, 1, 1], ticks: [1, 1, 1, 1], slabels: ['?', '', '', ''] }),
        ans: s + 'cm',
        wrong: [(s - 1) + 'cm', (s + 1) + 'cm', (p.per / 2) + 'cm'],
        hint: '정사각형의 네 변의 길이는 모두 같아요. 둘레를 4로 나누어요.',
        steps: [p.per + ' ÷ 4 = ' + s + 'cm']
      };
    },
    [{ per: 52 }],
    function (rng) { return { per: pick(rng, [48, 52, 56, 60, 64, 72]) }; }
  );

  var quaPP36 = F(
    function (p) {
      var s = p.per / 2 - p.a;
      return {
        prompt: '평행사변형의 둘레가 ' + p.per + 'cm이고 이웃한 두 변 중 한 변이 ' + p.a + 'cm일 때, 다른 변은 몇 cm인가요?',
        svg: quadSVG('parallelogram', { slabels: [p.a + 'cm', '?', '', ''] }),
        ans: s + 'cm',
        wrong: [(p.per - p.a) + 'cm', (s + 2) + 'cm', (s - 2) + 'cm'],
        hint: '둘레를 2로 나누면 이웃한 두 변의 길이의 합이 돼요.',
        steps: ['이웃한 두 변의 합: ' + p.per + ' ÷ 2 = ' + (p.per / 2) + 'cm', (p.per / 2) + ' - ' + p.a + ' = ' + s + 'cm']
      };
    },
    [{ per: 36, a: 11 }],
    function (rng) {
      var a = ri(rng, 8, 13), s = ri(rng, 4, 9);
      return { per: 2 * (a + s), a: a };
    }
  );

  var quaSum265 = F(
    function (p) {
      var d = 360 - p.s;
      return {
        prompt: '사각형의 네 각 중 세 각의 크기의 합이 ' + p.s + '°일 때 남은 한 각은 몇 도인가요?',
        svg: quadSVG('irregular', { vlabels: ['?', '?', '?', '?'] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '사각형의 네 각의 합은 360°예요.',
        steps: ['360° - ' + p.s + '° = ' + d + '°']
      };
    },
    [{ s: 265 }],
    function (rng) { return { s: ri(rng, 45, 65) * 5 }; }
  );

  var quaPPLocalDiff = F(
    function (p) {
      var adj = 180 - p.a;
      var d = Math.abs(p.a - adj);
      return {
        prompt: '평행사변형에서 한 각이 ' + p.a + '°일 때, 그 각과 이웃한 각의 크기의 차는 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: [p.a + '°', '?', '', ''] }),
        ans: d + '°',
        wrong: degWrong(d),
        hint: '이웃한 각의 크기는 180°에서 한 각을 뺀 것과 같아요. 두 각의 차를 구해요.',
        steps: ['이웃한 각: 180° - ' + p.a + '° = ' + adj + '°', '두 각의 차: |' + p.a + '° - ' + adj + '°| = ' + d + '°']
      };
    },
    [{ a: 120 }],
    function (rng) { return { a: pick(rng, [100, 110, 120, 130, 140, 150]) }; }
  );

  var quaRhombusAdj = F(
    function (p) {
      var d = 180 - p.a;
      return {
        prompt: '마름모에서 한 각이 ' + p.a + '°일 때, 그 각과 이웃한 각의 크기는 몇 도인가요?',
        svg: quadSVG('rhombus', { vlabels: [p.a + '°', '?', '', ''] }),
        ans: d + '°',
        wrong: [p.a + '°', (d + 20) + '°', (d - 20) + '°'],
        hint: '마름모에서 이웃한 두 각의 크기의 합은 180°예요.',
        steps: ['180° - ' + p.a + '° = ' + d + '°']
      };
    },
    [{ a: 50 }],
    function (rng) { return { a: pick(rng, [40, 50, 55, 60, 70, 110, 120, 130]) }; }
  );

  var quaSquareDiag = F(
    function () {
      return {
        prompt: '정사각형의 두 대각선이 이루는 각은 몇 도인가요?',
        svg: quadSVG('square', { diag: true, ticks: [1, 1, 1, 1] }),
        ans: '90°', wrong: ['45°', '60°', '180°'],
        hint: '정사각형의 두 대각선은 서로 수직으로 만나요.',
        steps: ['정사각형의 두 대각선은 서로 수직으로 만납니다.', '따라서 이루는 각은 90°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaRectDiag = F(
    function () {
      return {
        prompt: '직사각형의 한 대각선을 그으면 어떤 삼각형 두 개가 생기나요?',
        svg: quadSVG('rectangle', { diag: true, right: [1, 1, 1, 1] }),
        ans: '직각삼각형', wrong: ['정삼각형', '예각삼각형', '둔각삼각형'],
        hint: '직사각형의 네 각은 모두 직각이에요. 대각선이 그 각을 나눠요.',
        steps: ['직사각형의 한 각은 90°입니다.', '대각선으로 나뉜 삼각형은 한 각이 직각이므로 직각삼각형입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaRhombusDiag = F(
    function () {
      return {
        prompt: '마름모의 한 대각선을 따라 자르면 어떤 삼각형 두 개가 생기나요?',
        svg: quadSVG('rhombus', { diag: true, ticks: [1, 1, 1, 1] }),
        ans: '이등변삼각형', wrong: ['정삼각형', '직각삼각형', '둔각삼각형'],
        hint: '마름모의 네 변의 길이가 모두 같다는 점을 생각해 보세요.',
        steps: ['잘려서 생긴 삼각형은 마름모의 두 변을 가집니다.', '마름모의 두 변의 길이가 같으므로 이등변삼각형입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaPPAdjEqual = F(
    function () {
      return {
        prompt: '평행사변형에서 이웃한 두 각의 크기가 같을 때, 그 한 각은 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: ['?', '?', '', ''] }),
        ans: '90°', wrong: ['45°', '60°', '180°'],
        hint: '이웃한 두 각의 합은 180°이고, 두 각의 크기가 같아요.',
        steps: ['이웃한 두 각의 합은 180°입니다.', '두 각이 같으므로 180° ÷ 2 = 90°입니다.']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaSumMinusTri = F(
    function () {
      return {
        prompt: '사각형의 네 각의 크기의 합은 삼각형의 세 각의 크기의 합보다 몇 도 큰가요?',
        svg: iconSVG('□', '사각형과 삼각형'),
        ans: '180°', wrong: ['90°', '360°', '120°'],
        hint: '사각형은 삼각형 두 개로 나눌 수 있어요.',
        steps: ['사각형의 네 각의 합: 360°', '삼각형의 세 각의 합: 180°', '360° - 180° = 180°']
      };
    },
    [{}],
    function () { return {}; }
  );

  var quaRectSquareSame = F(
    function (p) {
      var per = 2 * (p.a + p.b);
      var s = per / 4;
      return {
        prompt: '가로가 ' + p.a + 'cm, 세로가 ' + p.b + 'cm인 직사각형과 둘레가 같은 정사각형의 한 변은 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1], slabels: [p.a + 'cm', p.b + 'cm', '', ''] }),
        ans: s + 'cm',
        wrong: [(s + 2) + 'cm', (s - 2) + 'cm', (s + 4) + 'cm'],
        hint: '직사각형의 둘레를 먼저 구한 뒤, 4로 나누면 정사각형의 한 변이 돼요.',
        steps: ['직사각형의 둘레: (' + p.a + ' + ' + p.b + ') × 2 = ' + per + 'cm', '정사각형의 한 변: ' + per + ' ÷ 4 = ' + s + 'cm']
      };
    },
    [{ a: 8, b: 4 }],
    function (rng) {
      var a = ri(rng, 6, 12), b = ri(rng, 3, 9);
      if ((a + b) % 2 !== 0) b += 1;
      return { a: a, b: b };
    }
  );

  var quaPPRemain75 = F(
    function (p) {
      var d = 360 - p.a;
      return {
        prompt: '평행사변형에서 한 각이 ' + p.a + '°일 때, 나머지 세 각의 크기의 합은 몇 도인가요?',
        svg: quadSVG('parallelogram', { vlabels: [p.a + '°', '?', '?', '?'] }),
        ans: d + '°',
        wrong: [(180 - p.a) + '°', (d - 20) + '°', (d + 20) + '°'],
        hint: '평행사변형의 네 각의 합은 360°예요. 한 각을 빼요.',
        steps: ['360° - ' + p.a + '° = ' + d + '°']
      };
    },
    [{ a: 75 }],
    function (rng) { return { a: pick(rng, [55, 65, 75, 85, 95, 105]) }; }
  );

  var quaSquareToRect = F(
    function (p) {
      var per = 4 * p.s;
      var g = per / 2 - p.b;
      return {
        prompt: '한 변이 ' + p.s + 'cm인 정사각형과 둘레가 같은 직사각형이 있습니다. 직사각형의 세로가 ' + p.b + 'cm일 때 가로는 몇 cm인가요?',
        svg: quadSVG('rectangle', { right: [1, 1, 1, 1], slabels: ['?', p.b + 'cm', '', ''] }),
        ans: g + 'cm',
        wrong: unitWrong(g, 'cm', [g + 2, g - 2, p.b, p.s * 2]),
        hint: '정사각형의 둘레를 구하면 직사각형의 둘레와 같아요. 둘레를 2로 나눠 이웃한 두 변의 합을 구해요.',
        steps: ['정사각형의 둘레: ' + p.s + ' × 4 = ' + per + 'cm', '직사각형의 가로 + 세로 = ' + per + ' ÷ 2 = ' + (per / 2) + 'cm', '가로: ' + (per / 2) + ' - ' + p.b + ' = ' + g + 'cm']
      };
    },
    [{ s: 6, b: 4 }],
    function (rng) {
      var s = ri(rng, 5, 10), b = ri(rng, 3, 2 * s - 2);
      return { s: s, b: b };
    }
  );

  SPECS.quadrilaterals = {
    1: [quaDiagram, quaConcept1],
    2: [quaRectPerim, quaSquarePerim, quaPPPerim, quaRhombusPerim, quaPPOppAngle, quaPPAdjAngle, quaMissingAngle, quaPPSum, quaRhombusOpp, quaAdjSum],
    3: [quaRectFindSide, quaSquareFindSide, quaRhombusFindSide, quaPPFindSide, quaQuadFourth, quaEqualPair, quaRectDiff, quaSquare7, quaPPRemainSum, quaRectHalfPerim, quaSquareFlowerBed, quaRhombusKite],
    4: [quaRectEq, quaRectTriple, quaSquare13, quaPP36, quaSum265, quaPPLocalDiff, quaRhombusAdj, quaSquareDiag, quaRectDiag, quaRhombusDiag, quaPPAdjEqual, quaSumMinusTri, quaRectSquareSame, quaPPRemain75, quaSquareToRect]
  };
  /* ======================================================================
     UNIT 6. line_graph — 꺾은선그래프 (60문제: L1~L4 각 15문제)
     ====================================================================== */
  function ls(title, cats, ticks, scale, unit) {
    return {
      title: title, cats: cats, ticks: ticks, scale: scale, unit: unit,
      vals: ticks.map(function (t) { return t * scale; })
    };
  }
  function lsDiffs(ds) {
    var d = [];
    for (var i = 0; i < ds.vals.length - 1; i++) d.push(ds.vals[i + 1] - ds.vals[i]);
    return d;
  }
  function catFull(c) {
    return ({ '월': '월요일', '화': '화요일', '수': '수요일', '목': '목요일', '금': '금요일' })[c] || c;
  }
  function lsIntervals(ds) {
    var out = [];
    for (var i = 0; i < ds.cats.length - 1; i++) out.push(J(catFull(ds.cats[i]), '과', '와') + ' ' + catFull(ds.cats[i + 1]) + ' 사이');
    return out;
  }
  function lsIntervalWrong(ds, idx) {
    var all = lsIntervals(ds);
    var out = [];
    for (var i = 0; i < all.length; i++) if (i !== idx) out.push(all[i]);
    return out;
  }
  function lsValWrong(ds, v, extra) {
    var cands = [v + ds.scale, v - ds.scale, v + 2 * ds.scale, v - 2 * ds.scale].concat(ds.vals.slice()).concat(extra || []);
    return unitWrong(v, ds.unit, cands);
  }

  var LINE_THEMES = [
    { title: '1~5월 읽은 책', cats: ['1월', '2월', '3월', '4월', '5월'], unit: '권', scales: [4, 5, 10] },
    { title: '월~금 푼 문제', cats: ['월', '화', '수', '목', '금'], unit: '문제', scales: [5, 6, 8, 10] },
    { title: '1~5주 모은 구슬', cats: ['1주', '2주', '3주', '4주', '5주'], unit: '개', scales: [2, 4, 6] },
    { title: '1~5일 마신 물', cats: ['1일', '2일', '3일', '4일', '5일'], unit: '컵', scales: [2, 4, 5] },
    { title: '1~5월 모은 우표', cats: ['1월', '2월', '3월', '4월', '5월'], unit: '장', scales: [4, 6, 8] },
    { title: '1~5주 찾은 도서관', cats: ['1주', '2주', '3주', '4주', '5주'], unit: '명', scales: [5, 10] },
    { title: '월~금 그린 그림', cats: ['월', '화', '수', '목', '금'], unit: '장', scales: [5, 10] },
    { title: '1~5일 푼 문제', cats: ['1일', '2일', '3일', '4일', '5일'], unit: '문제', scales: [4, 5] },
    { title: '1~4월 모은 상자', cats: ['1월', '2월', '3월', '4월'], unit: '개', scales: [4, 6] },
    { title: '1~4주 그린 그림', cats: ['1주', '2주', '3주', '4주'], unit: '장', scales: [5, 8] }
  ];
  function randLineDs(rng, mode) {
    var tries = 0;
    while (tries < 200) {
      tries++;
      var th = pick(rng, LINE_THEMES);
      if (mode === 'trend' && th.cats.length !== 4 && th.cats.length !== 5) continue;
      if (mode === 'trend') {
        var n = th.cats.length;
        var start = ri(rng, 1, 6 - n);
        var ticks = [];
        for (var t = 0; t < n; t++) ticks.push(start + t);
        if (ticks[n - 1] > 5) continue;
        var sc = pick(rng, th.scales);
        return ls(th.title, th.cats.slice(), ticks, sc, th.unit);
      }
      if (th.cats.length !== 5) continue;
      var ticks2 = [];
      for (var k = 0; k < 5; k++) ticks2.push(ri(rng, 1, 5));
      var ds = ls(th.title, th.cats.slice(), ticks2, pick(rng, th.scales), th.unit);
      var diffs = lsDiffs(ds);
      if (mode === 'adjacent') {
        var idx = ri(rng, 0, 3);
        if (diffs[idx] === 0) continue;
        ds._idx = idx;
        return ds;
      }
      if (mode === 'startEnd') {
        if (ds.vals[0] === ds.vals[4]) continue;
        return ds;
      }
      if (mode === 'updown') {
        var neg = diffs.filter(function (x) { return x < 0; }).length;
        if (neg !== 1) continue;
        return ds;
      }
      if (mode === 'maxinc') {
        var incs = diffs.filter(function (x) { return x > 0; });
        if (!incs.length) continue;
        var mx = Math.max.apply(null, incs);
        if (diffs.filter(function (x) { return x === mx; }).length !== 1) continue;
        return ds;
      }
      if (mode === 'maxdec') {
        var decs = diffs.filter(function (x) { return x < 0; });
        if (!decs.length) continue;
        var mn = Math.min.apply(null, decs);
        if (diffs.filter(function (x) { return x === mn; }).length !== 1) continue;
        return ds;
      }
      if (mode === 'midpoint') {
        var pairs = [];
        for (var a = 0; a < 5; a++) for (var b = a + 1; b < 5; b++) {
          if ((ds.vals[a] + ds.vals[b]) % 2 === 0 && ds.vals[a] !== ds.vals[b]) pairs.push([a, b]);
        }
        if (!pairs.length) continue;
        var pr = pick(rng, pairs);
        ds._a = pr[0]; ds._b = pr[1];
        return ds;
      }
      if (mode === 'plain') return ds;
    }
    throw new Error('randLineDs failed mode=' + mode);
  }

  /* ---------- L1 ---------- */
  var linRead = F(
    function (p) {
      var ds = p.ds, i = p.i, v = ds.vals[i];
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 ' + catFull(ds.cats[i]) + '의 값은 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: v + ds.unit,
        wrong: lsValWrong(ds, v),
        hint: '그때의 점이 세로축의 어느 눈금 높이에 있는지 확인해 보세요.',
        steps: [
          catFull(ds.cats[i]) + '의 점은 세로 눈금 ' + (v / ds.scale) + '칸 높이에 있습니다.',
          '한 칸은 ' + ds.scale + ds.unit + '이므로 ' + v + ds.unit + '입니다.'
        ]
      };
    },
    [
      { ds: ls('1~5월 마신 우유', ['1월', '2월', '3월', '4월', '5월'], [2, 4, 3, 5, 4], 5, '컵'), i: 2 },
      { ds: ls('월~금 읽은 책', ['월', '화', '수', '목', '금'], [3, 2, 4, 5, 3], 4, '권'), i: 3 },
      { ds: ls('1~5주 찾은 도서관', ['1주', '2주', '3주', '4주', '5주'], [1, 3, 2, 4, 5], 10, '명'), i: 1 },
      { ds: ls('1~5일 마신 물', ['1일', '2일', '3일', '4일', '5일'], [4, 3, 5, 2, 3], 2, '컵'), i: 2 },
      { ds: ls('1~5월 모은 우표', ['1월', '2월', '3월', '4월', '5월'], [2, 3, 5, 4, 1], 6, '장'), i: 3 }
    ],
    function (rng) {
      var ds = randLineDs(rng, 'plain');
      return { ds: ds, i: ri(rng, 0, 4) };
    }
  );

  var linScale = F(
    function (p) {
      var ds = p.ds;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 세로 눈금 한 칸은 몇 ' + ds.unit + (hasB(ds.unit) ? '을' : '를') + ' 나타낼까요?',
        svg: lineSVG(ds),
        ans: ds.scale + ds.unit,
        wrong: unitWrong(ds.scale, ds.unit, [ds.scale * 2, ds.scale + 2, ds.scale - 2, ds.scale + 1]),
        hint: '세로축에서 0 다음에 쓰인 수를 읽어 보세요. 눈금 한 칸마다 같은 수씩 커져요.',
        steps: ['세로축 눈금은 0, ' + ds.scale + ', ' + (2 * ds.scale) + ', … 처럼 ' + ds.scale + '씩 커집니다.', '따라서 한 칸은 ' + ds.scale + ds.unit + '입니다.']
      };
    },
    [
      { ds: ls('월~금 뛴 줄넘기', ['월', '화', '수', '목', '금'], [2, 3, 1, 4, 2], 10, '회') },
      { ds: ls('1~5주 심은 나무', ['1주', '2주', '3주', '4주', '5주'], [3, 1, 4, 2, 5], 4, '그루') },
      { ds: ls('1~5일 쓴 일기', ['1일', '2일', '3일', '4일', '5일'], [1, 4, 2, 5, 3], 5, '장') },
      { ds: ls('1~5월 읽은 만화책', ['1월', '2월', '3월', '4월', '5월'], [4, 2, 3, 5, 1], 2, '권') },
      { ds: ls('월~금 푼 문제', ['월', '화', '수', '목', '금'], [3, 5, 2, 4, 1], 8, '문제') }
    ],
    function (rng) { return { ds: randLineDs(rng, 'plain') }; }
  );

  var linMaxValue = F(
    function (p) {
      var ds = p.ds;
      var isMax = p.kind === 'max';
      var v = isMax ? Math.max.apply(null, ds.vals) : Math.min.apply(null, ds.vals);
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 가장 ' + (isMax ? '높은' : '낮은') + ' 때의 값은 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: v + ds.unit,
        wrong: lsValWrong(ds, v),
        hint: '가장 ' + (isMax ? '높이' : '낮게') + ' 찍힌 점을 찾아 세로축에서 값을 읽어 보세요.',
        steps: [
          '가장 ' + (isMax ? '높은' : '낮은') + ' 점은 세로 눈금 ' + (v / ds.scale) + '칸 높이에 있습니다.',
          '한 칸이 ' + ds.scale + ds.unit + '이므로 ' + v + ds.unit + '입니다.'
        ]
      };
    },
    [
      { ds: ls('1~5월 모은 동전', ['1월', '2월', '3월', '4월', '5월'], [2, 5, 3, 1, 4], 5, '개'), kind: 'max' },
      { ds: ls('1~5일 걸은 계단', ['1일', '2일', '3일', '4일', '5일'], [3, 1, 4, 2, 5], 20, '계단'), kind: 'min' },
      { ds: ls('월~금 마신 주스', ['월', '화', '수', '목', '금'], [4, 1, 5, 2, 3], 6, '컵'), kind: 'max' },
      { ds: ls('1~5월 산 사과', ['1월', '2월', '3월', '4월', '5월'], [5, 2, 4, 1, 3], 4, '개'), kind: 'min' },
      { ds: ls('1~5주 본 영화', ['1주', '2주', '3주', '4주', '5주'], [1, 3, 5, 2, 4], 2, '편'), kind: 'max' }
    ],
    function (rng) { return { ds: randLineDs(rng, 'plain'), kind: pick(rng, ['max', 'min']) }; }
  );

  /* ---------- L2 ---------- */
  var linAdjacent = F(
    function (p) {
      var ds = p.ds, i = p.i;
      var a = ds.vals[i], b = ds.vals[i + 1];
      var d = Math.abs(b - a);
      var up = b > a;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 ' + catFull(ds.cats[i]) + '에서 ' + catFull(ds.cats[i + 1]) + '로 값은 몇 ' + ds.unit + (up ? ' 늘었' : ' 줄었') + '나요?',
        svg: lineSVG(ds),
        ans: d + ds.unit,
        wrong: unitWrong(d, ds.unit, [d + ds.scale, d - ds.scale, a + b, d + 2 * ds.scale]),
        hint: '두 때의 값을 각각 읽고, 큰 값에서 작은 값을 빼요.',
        steps: [
          catFull(ds.cats[i]) + ': ' + a + ds.unit + ', ' + catFull(ds.cats[i + 1]) + ': ' + b + ds.unit,
          b + (up ? ' - ' : ' - ') + a + ' = ' + d + ' → ' + (up ? '늘어난 양은 ' : '줄어든 양은 ') + d + ds.unit
        ]
      };
    },
    [
      { ds: ls('1~5월 산 책', ['1월', '2월', '3월', '4월', '5월'], [1, 3, 2, 5, 4], 5, '권'), i: 0 },
      { ds: ls('월~금 뛴 줄넘기', ['월', '화', '수', '목', '금'], [2, 5, 4, 3, 1], 10, '회'), i: 1 },
      { ds: ls('1~5월 모은 구슬', ['1월', '2월', '3월', '4월', '5월'], [4, 2, 3, 1, 5], 4, '개'), i: 3 },
      { ds: ls('1~5주 연습한 시간', ['1주', '2주', '3주', '4주', '5주'], [1, 2, 4, 3, 5], 5, '시간'), i: 2 },
      { ds: ls('1~5일 걸은 계단', ['1일', '2일', '3일', '4일', '5일'], [3, 5, 2, 4, 1], 20, '계단'), i: 1 }
    ],
    function (rng) {
      var ds = randLineDs(rng, 'adjacent');
      return { ds: ds, i: ds._idx };
    }
  );

  var linStartEnd = F(
    function (p) {
      var ds = p.ds;
      var a = ds.vals[0], b = ds.vals[ds.vals.length - 1];
      var d = Math.abs(b - a);
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 처음 값과 마지막 값의 차이는 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: d + ds.unit,
        wrong: unitWrong(d, ds.unit, [d + ds.scale, d - ds.scale, a + b, d + 2 * ds.scale]),
        hint: '처음 때와 마지막 때의 값을 각각 읽고, 큰 값에서 작은 값을 빼요.',
        steps: [
          '처음 값: ' + a + ds.unit + ', 마지막 값: ' + b + ds.unit,
          '|' + b + ' - ' + a + '| = ' + d + ' → ' + d + ds.unit
        ]
      };
    },
    [
      { ds: ls('1~5월 저금한 돈', ['1월', '2월', '3월', '4월', '5월'], [1, 2, 4, 3, 5], 100, '원') },
      { ds: ls('월~금 읽은 신문', ['월', '화', '수', '목', '금'], [5, 3, 4, 2, 1], 2, '장') },
      { ds: ls('1~5주 모은 캔', ['1주', '2주', '3주', '4주', '5주'], [1, 4, 3, 2, 5], 6, '개') },
      { ds: ls('1~5일 쓴 종이', ['1일', '2일', '3일', '4일', '5일'], [4, 2, 3, 5, 1], 5, '장') },
      { ds: ls('1~5월 받은 상장', ['1월', '2월', '3월', '4월', '5월'], [3, 1, 4, 2, 5], 4, '장') }
    ],
    function (rng) { return { ds: randLineDs(rng, 'startEnd') }; }
  );

  var linUpDown = F(
    function (p) {
      var ds = p.ds;
      var diffs = lsDiffs(ds);
      var idx = -1;
      for (var i = 0; i < diffs.length; i++) if (diffs[i] < 0) idx = i;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 줄어든 때는 어느 때인가요?',
        svg: lineSVG(ds),
        ans: lsIntervals(ds)[idx],
        wrong: lsIntervalWrong(ds, idx),
        hint: '선이 오른쪽으로 내려가는 부분을 찾아보세요.',
        steps: [
          diffs.map(function (d) { return (d > 0 ? '+' : '') + d; }).join(', ') + ' (' + ds.unit + ')로 변했습니다.',
          '내려간 곳은 ' + catFull(ds.cats[idx]) + '과 ' + catFull(ds.cats[idx + 1]) + ' 사이입니다.'
        ]
      };
    },
    [
      { ds: ls('1~5월 그린 그림', ['1월', '2월', '3월', '4월', '5월'], [1, 2, 3, 4, 3], 5, '장') },
      { ds: ls('월~금 마신 물', ['월', '화', '수', '목', '금'], [1, 2, 3, 5, 4], 4, '컵') },
      { ds: ls('1~5주 산 빵', ['1주', '2주', '3주', '4주', '5주'], [1, 3, 2, 4, 5], 6, '개') },
      { ds: ls('1~5일 모은 조개', ['1일', '2일', '3일', '4일', '5일'], [2, 4, 5, 3, 5], 2, '개') },
      { ds: ls('1~5월 받은 편지', ['1월', '2월', '3월', '4월', '5월'], [4, 2, 3, 4, 5], 5, '통') }
    ],
    function (rng) { return { ds: randLineDs(rng, 'updown') }; }
  );

  /* ---------- L3 공통 데이터셋 ---------- */
  var LS3 = [
    ls('1~5월 읽은 책', ['1월', '2월', '3월', '4월', '5월'], [2, 3, 1, 4, 3], 5, '권'),
    ls('1~5주 찾은 도서관', ['1주', '2주', '3주', '4주', '5주'], [1, 4, 3, 5, 2], 10, '명'),
    ls('1~5일 모은 구슬', ['1일', '2일', '3일', '4일', '5일'], [3, 1, 2, 5, 4], 6, '개'),
    ls('1~5월 산 공책', ['1월', '2월', '3월', '4월', '5월'], [2, 5, 4, 1, 3], 4, '권'),
    ls('1~5주 그린 그림', ['1주', '2주', '3주', '4주', '5주'], [1, 2, 5, 3, 4], 8, '장')
  ];

  var linMaxIncInterval = F(
    function (p) {
      var ds = p.ds;
      var diffs = lsDiffs(ds);
      var idx = 0;
      for (var i = 1; i < diffs.length; i++) if (diffs[i] > diffs[idx]) idx = i;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 가장 많이 늘어난 때는 어느 때인가요?',
        svg: lineSVG(ds),
        ans: lsIntervals(ds)[idx],
        wrong: lsIntervalWrong(ds, idx),
        hint: '각 구간에서 값이 얼마나 늘었는지 계산해 가장 큰 곳을 찾아요.',
        steps: [
          '구간별 변화: ' + diffs.map(function (d) { return (d > 0 ? '+' : '') + d; }).join(', ') + ' (' + ds.unit + ')',
          '가장 많이 늘어난 곳은 ' + catFull(ds.cats[idx]) + '에서 ' + catFull(ds.cats[idx + 1]) + '로 가는 구간(+' + diffs[idx] + ds.unit + ')입니다.',
          '따라서 정답은 ' + lsIntervals(ds)[idx] + '입니다.'
        ]
      };
    },
    LS3.map(function (ds) { return { ds: ds }; }),
    function (rng) { return { ds: randLineDs(rng, 'maxinc') }; }
  );

  var linMaxDecInterval = F(
    function (p) {
      var ds = p.ds;
      var diffs = lsDiffs(ds);
      var idx = 0;
      for (var i = 1; i < diffs.length; i++) if (diffs[i] < diffs[idx]) idx = i;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 가장 많이 줄어든 때는 어느 때인가요?',
        svg: lineSVG(ds),
        ans: lsIntervals(ds)[idx],
        wrong: lsIntervalWrong(ds, idx),
        hint: '각 구간에서 값이 얼마나 줄었는지 계산해 가장 큰 곳을 찾아요.',
        steps: [
          '구간별 변화: ' + diffs.map(function (d) { return (d > 0 ? '+' : '') + d; }).join(', ') + ' (' + ds.unit + ')',
          '가장 많이 줄어든 곳은 ' + catFull(ds.cats[idx]) + '에서 ' + catFull(ds.cats[idx + 1]) + '로 가는 구간(' + diffs[idx] + ds.unit + ')입니다.',
          '따라서 정답은 ' + lsIntervals(ds)[idx] + '입니다.'
        ]
      };
    },
    LS3.map(function (ds) { return { ds: ds }; }),
    function (rng) { return { ds: randLineDs(rng, 'maxdec') }; }
  );

  var linMaxIncAmount = F(
    function (p) {
      var ds = p.ds;
      var diffs = lsDiffs(ds);
      var idx = 0;
      for (var i = 1; i < diffs.length; i++) if (diffs[i] > diffs[idx]) idx = i;
      var amt = diffs[idx];
      var decMin = Math.min.apply(null, diffs);
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 가장 많이 늘어난 구간의 증가량은 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: amt + ds.unit,
        wrong: unitWrong(amt, ds.unit, [amt + ds.scale, amt - ds.scale, Math.abs(decMin), amt + 2 * ds.scale]),
        hint: '구간마다 값이 얼마나 늘었는지 구해 보고, 가장 큰 증가량을 찾아요.',
        steps: [
          '구간별 변화: ' + diffs.map(function (d) { return (d > 0 ? '+' : '') + d; }).join(', ') + ' (' + ds.unit + ')',
          '가장 많이 늘어난 구간은 ' + catFull(ds.cats[idx]) + '~' + catFull(ds.cats[idx + 1]) + '이고 증가량은 ' + amt + ds.unit + '입니다.'
        ]
      };
    },
    LS3.map(function (ds) { return { ds: ds }; }),
    function (rng) { return { ds: randLineDs(rng, 'maxinc') }; }
  );

  /* ---------- L4 ---------- */
  var linMidpoint = F(
    function (p) {
      var ds = p.ds, a = p.a, b = p.b;
      if (a > b) { var t = a; a = b; b = t; }
      var va = ds.vals[a], vb = ds.vals[b];
      var mid = (va + vb) / 2;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 ' + catFull(ds.cats[a]) + '의 값은 ' + va + ds.unit + ', ' + catFull(ds.cats[b]) + '의 값은 ' + vb + ds.unit + '입니다. 두 값의 중간에 해당하는 값은 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: mid + ds.unit,
        wrong: unitWrong(mid, ds.unit, [mid + ds.scale, mid - ds.scale, va, vb]),
        hint: '두 값의 중간값은 두 값을 더한 뒤 2로 나누어 구해요.',
        steps: [
          catFull(ds.cats[a]) + ': ' + va + ds.unit + ', ' + catFull(ds.cats[b]) + ': ' + vb + ds.unit,
          '(' + va + ' + ' + vb + ') ÷ 2 = ' + mid + ' → ' + mid + ds.unit
        ]
      };
    },
    [
      { ds: ls('1~5월 빌린 책', ['1월', '2월', '3월', '4월', '5월'], [2, 4, 3, 2, 5], 5, '권'), a: 1, b: 3 },
      { ds: ls('월~금 푼 문제', ['월', '화', '수', '목', '금'], [1, 3, 4, 2, 5], 10, '문제'), a: 0, b: 2 },
      { ds: ls('1~5주 모은 구슬', ['1주', '2주', '3주', '4주', '5주'], [4, 2, 5, 4, 1], 6, '개'), a: 1, b: 3 },
      { ds: ls('1~5일 마신 물', ['1일', '2일', '3일', '4일', '5일'], [3, 5, 2, 4, 1], 4, '컵'), a: 0, b: 2 },
      { ds: ls('1~5월 모은 우표', ['1월', '2월', '3월', '4월', '5월'], [5, 1, 4, 3, 2], 8, '장'), a: 1, b: 4 }
    ],
    function (rng) {
      var ds = randLineDs(rng, 'midpoint');
      return { ds: ds, a: ds._a, b: ds._b };
    }
  );

  var linPredict = F(
    function (p) {
      var ds = p.ds;
      var n = ds.vals.length;
      var step = ds.vals[n - 1] - ds.vals[n - 2];
      var pred = ds.vals[n - 1] + step;
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 매번 일정하게 늘어나고 있습니다. 이와 같은 추세라면 ' + p.nextCat + '의 값은 몇 ' + ds.unit + '일 것으로 예상되나요?',
        svg: lineSVG(ds),
        ans: pred + ds.unit,
        wrong: unitWrong(pred, ds.unit, [pred + ds.scale, pred - ds.scale, pred + 2 * ds.scale, ds.vals[n - 1]]),
        hint: '매 구간마다 얼마씩 늘어나는지 구하고, 마지막 값에 그만큼을 더해요.',
        steps: [
          '한 구간마다 ' + step + ds.unit + '씩 늘어납니다.',
          '마지막 값 ' + ds.vals[n - 1] + ds.unit + ' + ' + step + ds.unit + ' = ' + pred + ds.unit
        ]
      };
    },
    [
      { ds: ls('1~5일 푼 문제', ['1일', '2일', '3일', '4일', '5일'], [1, 2, 3, 4, 5], 5, '문제'), nextCat: '6일' },
      { ds: ls('1~5주 심은 나무', ['1주', '2주', '3주', '4주', '5주'], [1, 2, 3, 4, 5], 4, '그루'), nextCat: '6주' },
      { ds: ls('1~4월 모은 상자', ['1월', '2월', '3월', '4월'], [2, 3, 4, 5], 6, '개'), nextCat: '5월' },
      { ds: ls('월~목 그린 그림', ['월', '화', '수', '목'], [1, 2, 3, 4], 10, '장'), nextCat: '금요일' },
      { ds: ls('1~4주 걸은 바퀴', ['1주', '2주', '3주', '4주'], [1, 2, 3, 4], 2, '바퀴'), nextCat: '5주' }
    ],
    function (rng) {
      var ds = randLineDs(rng, 'trend');
      var cats = ds.cats;
      var last = cats[cats.length - 1];
      var nextCat;
      if (/^(\d+)월$/.test(last)) nextCat = (Number(last.replace('월', '')) + 1) + '월';
      else if (/^(\d+)주$/.test(last)) nextCat = (Number(last.replace('주', '')) + 1) + '주';
      else if (/^(\d+)일$/.test(last)) nextCat = (Number(last.replace('일', '')) + 1) + '일';
      else if ({ '월': 1, '화': 1, '수': 1, '목': 1, '금': 1 }[last]) nextCat = ({ '월': '화요일', '화': '수요일', '수': '목요일', '목': '금요일', '금': '토요일' })[last];
      else nextCat = last + ' 다음';
      return { ds: ds, nextCat: nextCat };
    }
  );

  var linMaxIncAmount4 = F(
    function (p) {
      var ds = p.ds;
      var diffs = lsDiffs(ds);
      var idx = 0;
      for (var i = 1; i < diffs.length; i++) if (diffs[i] > diffs[idx]) idx = i;
      var amt = diffs[idx];
      var decMin = Math.min.apply(null, diffs);
      return {
        prompt: '‘' + ds.title + '’ 꺾은선그래프에서 값이 가장 많이 늘어난 구간의 증가량은 몇 ' + ds.unit + '인가요?',
        svg: lineSVG(ds),
        ans: amt + ds.unit,
        wrong: unitWrong(amt, ds.unit, [amt + ds.scale, amt - ds.scale, Math.abs(decMin), amt + 2 * ds.scale]),
        hint: '구간마다 값이 얼마나 늘었는지 구해 가장 큰 증가량을 찾아요.',
        steps: [
          '구간별 변화: ' + diffs.map(function (d) { return (d > 0 ? '+' : '') + d; }).join(', ') + ' (' + ds.unit + ')',
          '가장 많이 늘어난 구간은 ' + catFull(ds.cats[idx]) + '~' + catFull(ds.cats[idx + 1]) + '이고 증가량은 ' + amt + ds.unit + '입니다.'
        ]
      };
    },
    [
      { ds: ls('1~5월 읽은 만화', ['1월', '2월', '3월', '4월', '5월'], [3, 5, 1, 4, 2], 6, '권') },
      { ds: ls('월~금 찾은 도서관', ['월', '화', '수', '목', '금'], [1, 5, 4, 2, 3], 4, '명') },
      { ds: ls('1~5주 모은 캔', ['1주', '2주', '3주', '4주', '5주'], [2, 1, 5, 3, 4], 10, '개') },
      { ds: ls('1~5일 그린 그림', ['1일', '2일', '3일', '4일', '5일'], [1, 2, 4, 5, 3], 5, '장') },
      { ds: ls('1~5월 산 사과', ['1월', '2월', '3월', '4월', '5월'], [3, 2, 4, 1, 2], 8, '개') }
    ],
    function (rng) { return { ds: randLineDs(rng, 'maxinc') }; }
  );

  SPECS.line_graph = {
    1: [linRead, linScale, linMaxValue],
    2: [linAdjacent, linStartEnd, linUpDown],
    3: [linMaxIncInterval, linMaxDecInterval, linMaxIncAmount],
    4: [linMidpoint, linPredict, linMaxIncAmount4]
  };
  /* ======================================================================
     UNIT 7. polygons — 다각형 (60문제: L1~L4 각 15문제)
     ====================================================================== */
  function polyName(n) {
    return ({ 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형', 11: '십일각형', 12: '십이각형' })[n] || n + '각형';
  }
  function polyRegularName(n) { return '정' + polyName(n); }
  function polyOtherNames(n, count) {
    var pool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(function (x) { return x !== n; });
    var out = [];
    var i = 0;
    while (out.length < (count || 3) && i < pool.length) {
      var nm = polyName(pool[i]);
      if (out.indexOf(nm) < 0) out.push(nm);
      i++;
    }
    return out;
  }

  /* ---------- L1 ---------- */
  var polName = F(
    function (p) {
      var nm = polyName(p.n);
      return {
        prompt: '변의 개수가 ' + p.n + '개인 다각형을 무엇이라고 하나요?',
        svg: polySVG(p.n),
        ans: nm,
        wrong: polyOtherNames(p.n, 3),
        hint: '변의 개수를 하나씩 세어 보고, 변의 수에 따라 붙는 이름을 떠올려 보세요.',
        steps: ['변의 개수가 ' + p.n + '개인 다각형은 ' + nm + '입니다.', '따라서 정답은 ' + nm + '입니다.']
      };
    },
    [{ n: 5 }, { n: 6 }, { n: 7 }, { n: 8 }, { n: 9 }, { n: 4 }, { n: 3 }, { n: 10 }],
    function (rng) { return { n: pick(rng, [3, 4, 5, 6, 7, 8, 9, 10]) }; }
  );

  var polCount = F(
    function (p) {
      var nm = polyName(p.n);
      var what = p.what;
      var cnt = p.n;
      return {
        prompt: nm + '의 ' + J(what, '은', '는') + ' 모두 몇 개인가요?',
        svg: polySVG(p.n),
        ans: cnt + '개',
        wrong: unitWrong(cnt, '개', [cnt - 1, cnt + 1, cnt + 2]),
        hint: '다각형에서 변의 수와 꼭짓점의 수는 서로 같아요.',
        steps: [nm + '은 변도 ' + cnt + '개, 꼭짓점도 ' + cnt + '개입니다.', '따라서 ' + what + '은 ' + cnt + '개입니다.']
      };
    },
    [{ n: 6, what: '꼭짓점' }, { n: 5, what: '변' }, { n: 7, what: '꼭짓점' }, { n: 8, what: '변' }],
    function (rng) { return { n: pick(rng, [3, 4, 5, 6, 7, 8, 9, 10]), what: pick(rng, ['변', '꼭짓점']) }; }
  );

  var polConcept1 = F(
    function (p) {
      if (p.k === 'regularDef') return {
        prompt: '정다각형은 어떤 다각형인가요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '변의 길이가 모두 같고 각의 크기도 모두 같은 다각형',
        wrong: ['변의 길이만 모두 같은 다각형', '각의 크기만 모두 같은 다각형', '변의 개수가 가장 많은 다각형'],
        hint: '변과 각이 모두 똑같이 생긴 다각형이에요.',
        steps: ['정다각형은 변의 길이가 모두 같고 각의 크기도 모두 같은 다각형입니다.', '따라서 정답은 변의 길이가 모두 같고 각의 크기도 모두 같은 다각형입니다.']
      };
      if (p.k === 'pickRegular') return {
        prompt: '다음 중 정다각형인 것은 어느 것인가요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '정사각형',
        wrong: ['직사각형', '평행사변형', '사다리꼴'],
        hint: '네 변의 길이와 네 각의 크기가 모두 같은 사각형을 찾아보세요.',
        steps: ['네 변의 길이와 네 각의 크기가 모두 같은 사각형은 정사각형입니다.', '따라서 정답은 정사각형입니다.']
      };
      return {
        prompt: '다각형은 무엇으로 둘러싸인 도형인가요?',
        svg: polySVG(6),
        ans: '선분',
        wrong: ['곡선', '원', '점'],
        hint: '다각형의 변은 곧게 뻗은 것이에요.',
        steps: ['다각형은 선분으로만 둘러싸인 도형입니다.', '따라서 정답은 선분입니다.']
      };
    },
    [{ k: 'regularDef' }, { k: 'pickRegular' }, { k: 'segments' }],
    function (rng) { return { k: pick(rng, ['regularDef', 'pickRegular', 'segments']) }; }
  );

  /* ---------- L2 ---------- */
  var polPerim = F(
    function (p) {
      var per = p.n * p.s;
      return {
        prompt: '한 변의 길이가 ' + p.s + 'cm인 ' + polyRegularName(p.n) + '의 둘레는 몇 cm인가요?',
        svg: polySVG(p.n, { sideLabel: p.s + 'cm' }),
        ans: per + 'cm',
        wrong: unitWrong(per, 'cm', [per + p.s, per - p.s, p.s * (p.n - 1), per + 2 * p.s]),
        hint: '정다각형은 변의 길이가 모두 같아요. 한 변의 길이에 변의 수를 곱해요.',
        steps: [polyRegularName(p.n) + '은 변이 ' + p.n + '개입니다.', p.s + ' × ' + p.n + ' = ' + per + 'cm']
      };
    },
    [
      { n: 5, s: 6 }, { n: 6, s: 7 }, { n: 4, s: 11 }, { n: 3, s: 12 }, { n: 8, s: 4 }
    ],
    function (rng) {
      var n = pick(rng, [3, 4, 5, 6, 7, 8]), s = ri(rng, 3, 12);
      return { n: n, s: s };
    }
  );

  var polFindN = F(
    function (p) {
      var n = p.per / p.s;
      var nm = polyName(n);
      return {
        prompt: '정다각형의 둘레가 ' + p.per + 'cm이고 한 변의 길이가 ' + p.s + 'cm입니다. 이 다각형은 무엇이라고 하나요?',
        svg: polySVG(n, { sideLabel: p.s + 'cm' }),
        ans: nm,
        wrong: polyOtherNames(n, 3),
        hint: '둘레를 한 변의 길이로 나누면 변의 개수가 나와요.',
        steps: [p.per + ' ÷ ' + p.s + ' = ' + n + ' → 변이 ' + n + '개입니다.', '따라서 ' + nm + '입니다.']
      };
    },
    [
      { per: 36, s: 6 }, { per: 28, s: 7 }, { per: 45, s: 9 }, { per: 56, s: 7 }, { per: 63, s: 9 }
    ],
    function (rng) {
      var n = pick(rng, [3, 4, 5, 6, 7, 8]), s = ri(rng, 3, 11);
      return { per: n * s, s: s };
    }
  );

  var polSide = F(
    function (p) {
      var s = p.per / p.n;
      return {
        prompt: polyRegularName(p.n) + '의 둘레가 ' + p.per + 'cm일 때 한 변의 길이는 몇 cm인가요?',
        svg: polySVG(p.n, { sideLabel: '?' }),
        ans: s + 'cm',
        wrong: unitWrong(s, 'cm', [s + 1, s - 1, s + 2, p.per / 2]),
        hint: '정다각형은 변의 길이가 모두 같아요. 둘레를 변의 수로 나누어요.',
        steps: [polyRegularName(p.n) + '은 변이 ' + p.n + '개입니다.', p.per + ' ÷ ' + p.n + ' = ' + s + 'cm']
      };
    },
    [
      { n: 6, per: 42 }, { n: 5, per: 40 }, { n: 4, per: 36 }, { n: 8, per: 72 }, { n: 3, per: 24 }
    ],
    function (rng) {
      var n = pick(rng, [3, 4, 5, 6, 7, 8]), s = ri(rng, 3, 11);
      return { n: n, per: n * s };
    }
  );

  /* ---------- L3 ---------- */
  var polInterior = F(
    function (p) {
      var n = p.n;
      var d = (n - 2) * 180 / n;
      return {
        prompt: polyRegularName(n) + '의 한 내각의 크기는 몇 도인가요?',
        svg: polySVG(n),
        ans: d + '°',
        wrong: [(d + 10) + '°', (d - 10) + '°', (180 - d) + '°'],
        hint: '정다각형은 한 꼭짓점에서 대각선을 그어 (변의 수 - 2)개의 삼각형으로 나눌 수 있어요. 내각의 합을 변의 수로 나눠요.',
        steps: [
          polyRegularName(n) + '은 한 꼭짓점에서 대각선을 그어 삼각형 ' + (n - 2) + '개로 나눌 수 있습니다.',
          '내각의 합: (' + n + '-2) × 180° = ' + ((n - 2) * 180) + '°',
          ((n - 2) * 180) + '° ÷ ' + n + ' = ' + d + '°'
        ]
      };
    },
    [{ n: 4 }, { n: 5 }, { n: 6 }, { n: 8 }, { n: 10 }],
    function (rng) { return { n: pick(rng, [3, 4, 5, 6, 8, 9, 10]) }; }
  );

  var polDiag = F(
    function (p) {
      var n = p.n, cnt = n * (n - 3) / 2;
      return {
        prompt: polyName(n) + '의 대각선은 모두 몇 개인가요?',
        svg: polySVG(n),
        ans: cnt + '개',
        wrong: unitWrong(cnt, '개', [cnt - 1, cnt + 1, cnt + n]),
        hint: '한 꼭짓점에서 그을 수 있는 대각선의 수를 먼저 구하고, 양 끝에서 두 번 세어지는 것을 2로 나누어요.',
        steps: [
          '한 꼭짓점에서 그을 수 있는 대각선은 ' + (n - 3) + '개입니다.',
          n + ' × ' + (n - 3) + ' ÷ 2 = ' + cnt + '개'
        ]
      };
    },
    [{ n: 4 }, { n: 5 }, { n: 6 }, { n: 7 }, { n: 8 }],
    function (rng) { return { n: pick(rng, [4, 5, 6, 7, 8]) }; }
  );

  var polApply3 = F(
    function (p) {
      if (p.k === 'angle120') return {
        prompt: '정다각형의 한 내각이 120°일 때, 이 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '정육각형', wrong: ['정오각형', '정칠각형', '정팔각형'],
        hint: '내각의 합을 변의 수로 나누면 한 내각이에요. 한 내각이 120°가 되는 변의 수를 찾아보세요.',
        steps: ['정n각형의 한 내각은 (n-2)×180°÷n입니다.', 'n=6이면 (4×180°)÷6=120°입니다.', '따라서 정육각형입니다.']
      };
      if (p.k === 'angle108') return {
        prompt: '정다각형의 한 내각이 108°일 때, 이 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '정오각형', wrong: ['정사각형', '정육각형', '정팔각형'],
        hint: '한 내각이 108°가 되는 다각형의 변의 수를 찾아보세요.',
        steps: ['정n각형의 한 내각은 (n-2)×180°÷n입니다.', 'n=5이면 (3×180°)÷5=108°입니다.', '따라서 정오각형입니다.']
      };
      if (p.k === 'tri4') return {
        prompt: '한 꼭짓점에서 대각선으로 나누었을 때 삼각형이 4개 생기는 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '다각형'),
        ans: '육각형', wrong: ['오각형', '칠각형', '팔각형'],
        hint: '다각형을 한 꼭짓점에서 대각선으로 나누면 삼각형의 수는 (변의 수 - 2)개예요.',
        steps: ['삼각형이 (변의 수 - 2)개 생깁니다.', '변의 수 - 2 = 4 → 변의 수 = 6입니다.', '따라서 육각형입니다.']
      };
      if (p.k === 'hexMoreRight') return {
        prompt: '정육각형의 한 내각은 직각보다 몇 도 큰가요?',
        svg: polySVG(6),
        ans: '30°', wrong: ['20°', '40°', '60°'],
        hint: '정육각형의 한 내각을 먼저 구해 직각과 비교해요.',
        steps: ['정육각형의 한 내각: (6-2)×180°÷6 = 120°', '120° - 90° = 30°']
      };
      return {
        prompt: '정삼각형의 한 내각의 크기는 몇 도인가요?',
        svg: polySVG(3),
        ans: '60°', wrong: ['90°', '45°', '120°'],
        hint: '정삼각형의 세 내각의 합은 180°이고, 세 내각의 크기가 모두 같아요.',
        steps: ['180° ÷ 3 = 60°', '따라서 정삼각형의 한 내각은 60°입니다.']
      };
    },
    [{ k: 'angle120' }, { k: 'angle108' }, { k: 'tri4' }, { k: 'hexMoreRight' }, { k: 'equiInner' }],
    function (rng) { return { k: pick(rng, ['angle120', 'angle108', 'tri4', 'hexMoreRight', 'equiInner']) }; }
  );

  /* ---------- L4 ---------- */
  var polDiagFromVertex = F(
    function (p) {
      var n = p.n, d = n - 3;
      return {
        prompt: polyName(n) + '에서 한 꼭짓점에서 그을 수 있는 대각선은 모두 몇 개인가요?',
        svg: polySVG(n),
        ans: d + '개',
        wrong: unitWrong(d, '개', [n - 2, n - 4, n - 1]),
        hint: '그 꼭짓점 자신과 양옆의 꼭짓점에는 대각선을 그을 수 없어요.',
        steps: ['자신과 양옆의 꼭짓점 3개를 빼면 됩니다.', n + ' - 3 = ' + d + '개']
      };
    },
    [{ n: 5 }, { n: 6 }, { n: 7 }, { n: 8 }, { n: 9 }],
    function (rng) { return { n: pick(rng, [5, 6, 7, 8, 9, 10]) }; }
  );

  var polDiagL4 = F(
    function (p) {
      if (p.k === 'n9') return {
        prompt: '구각형의 대각선은 모두 몇 개인가요?',
        svg: polySVG(9),
        ans: '27개', wrong: ['18개', '24개', '36개'],
        hint: '한 꼭짓점에서 그을 수 있는 대각선의 수를 구한 뒤, 변의 수와 곱해 2로 나누어요.',
        steps: ['한 꼭짓점에서 그을 수 있는 대각선: 9 - 3 = 6개', '9 × 6 ÷ 2 = 27개']
      };
      if (p.k === 'n10') return {
        prompt: '십각형의 대각선은 모두 몇 개인가요?',
        svg: polySVG(10),
        ans: '35개', wrong: ['30개', '40개', '25개'],
        hint: '한 꼭짓점에서 그을 수 있는 대각선의 수를 구한 뒤, 변의 수와 곱해 2로 나누어요.',
        steps: ['한 꼭짓점에서 그을 수 있는 대각선: 10 - 3 = 7개', '10 × 7 ÷ 2 = 35개']
      };
      if (p.k === 'which20') return {
        prompt: '대각선이 모두 20개인 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '다각형'),
        ans: '팔각형', wrong: ['칠각형', '구각형', '십각형'],
        hint: '변의 수와 (변의 수 - 3)을 곱해 2로 나눈 값이 20이 되는 수를 찾아보세요.',
        steps: ['n × (n - 3) ÷ 2 = 20 → n × (n - 3) = 40', '8 × 5 = 40이므로 n = 8입니다.', '따라서 팔각형입니다.']
      };
      if (p.k === 'which27') return {
        prompt: '대각선이 모두 27개인 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '다각형'),
        ans: '구각형', wrong: ['팔각형', '십각형', '칠각형'],
        hint: '변의 수와 (변의 수 - 3)을 곱해 2로 나눈 값이 27이 되는 수를 찾아보세요.',
        steps: ['n × (n - 3) ÷ 2 = 27 → n × (n - 3) = 54', '9 × 6 = 54이므로 n = 9입니다.', '따라서 구각형입니다.']
      };
      return {
        prompt: '정다각형의 한 내각이 135°인 다각형의 대각선은 모두 몇 개인가요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '20개', wrong: ['18개', '24개', '27개'],
        hint: '한 내각이 135°가 되는 정다각형의 변의 수를 먼저 찾아요.',
        steps: ['(n-2)×180°÷n = 135° → n = 8 (정팔각형)', '정팔각형의 대각선: 8 × (8-3) ÷ 2 = 20개']
      };
    },
    [{ k: 'n9' }, { k: 'n10' }, { k: 'which20' }, { k: 'which27' }, { k: 'n8from135' }],
    function (rng) { return { k: pick(rng, ['n9', 'n10', 'which20', 'which27', 'n8from135']) }; }
  );

  var polApply4 = F(
    function (p) {
      if (p.k === 'angle144') return {
        prompt: '정다각형의 한 내각이 144°인 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '정십각형', wrong: ['정팔각형', '정구각형', '정칠각형'],
        hint: '정n각형의 한 내각 (n-2)×180°÷n을 144°로 놓고 n을 구해 보세요.',
        steps: ['(n-2)×180°÷n = 144° → 180n - 360 = 144n → 36n = 360 → n = 10', '따라서 정십각형입니다.']
      };
      if (p.k === 'angle150') return {
        prompt: '정다각형의 한 내각이 150°인 다각형은 무엇이라고 하나요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '정십이각형', wrong: ['정십각형', '정구각형', '정팔각형'],
        hint: '정n각형의 한 내각 (n-2)×180°÷n을 150°로 놓고 n을 구해 보세요.',
        steps: ['(n-2)×180°÷n = 150° → 180n - 360 = 150n → 30n = 360 → n = 12', '따라서 정십이각형입니다.']
      };
      if (p.k === 'pentMinusRect') return {
        prompt: '오각형의 대각선 수는 사각형의 대각선 수보다 몇 개 많나요?',
        svg: iconSVG('◇', '다각형'),
        ans: '3개', wrong: ['1개', '2개', '4개'],
        hint: '오각형과 사각형의 대각선 수를 각각 구해 빼요.',
        steps: ['오각형의 대각선: 5 × 2 ÷ 2 = 5개', '사각형의 대각선: 4 × 1 ÷ 2 = 2개', '5 - 2 = 3개']
      };
      if (p.k === 'octMinusSquare') return {
        prompt: '정팔각형의 한 내각은 정사각형의 한 내각보다 몇 도 큰가요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '45°', wrong: ['30°', '55°', '60°'],
        hint: '두 정다각형의 한 내각을 각각 구해 빼요.',
        steps: ['정팔각형의 한 내각: (8-2)×180°÷8 = 135°', '정사각형의 한 내각: 90°', '135° - 90° = 45°']
      };
      return {
        prompt: '정오각형의 한 내각은 정삼각형의 한 내각보다 몇 도 큰가요?',
        svg: iconSVG('◇', '정다각형'),
        ans: '48°', wrong: ['38°', '58°', '42°'],
        hint: '두 정다각형의 한 내각을 각각 구해 빼요.',
        steps: ['정오각형의 한 내각: (5-2)×180°÷5 = 108°', '정삼각형의 한 내각: 60°', '108° - 60° = 48°']
      };
    },
    [{ k: 'angle144' }, { k: 'angle150' }, { k: 'pentMinusRect' }, { k: 'octMinusSquare' }, { k: 'pentMinusTri' }],
    function (rng) { return { k: pick(rng, ['angle144', 'angle150', 'pentMinusRect', 'octMinusSquare', 'pentMinusTri']) }; }
  );

  SPECS.polygons = {
    1: [polName, polCount, polConcept1],
    2: [polPerim, polFindN, polSide],
    3: [polInterior, polDiag, polApply3],
    4: [polDiagFromVertex, polDiagL4, polApply4]
  };
  /* ======================================================================
     문제 은행 조립 + 쌍둥이 생성기 + 전역 노출
     ====================================================================== */
  var UNITS = [
    { key: 'angles', label: '각도', prefix: 'ang' },
    { key: 'transforms', label: '평면도형의 이동', prefix: 'trn' },
    { key: 'bar_graph', label: '막대그래프', prefix: 'bar' },
    { key: 'triangles', label: '삼각형', prefix: 'tri' },
    { key: 'quadrilaterals', label: '사각형', prefix: 'qua' },
    { key: 'line_graph', label: '꺾은선그래프', prefix: 'lin' },
    { key: 'polygons', label: '다각형', prefix: 'pol' }
  ];
  var UNIT_BY_KEY = {};
  UNITS.forEach(function (u) { UNIT_BY_KEY[u.key] = u; });

  function finalize(unit, level, id, raw, rng) {
    var ans = String(raw.ans);
    var choices = normChoices(ans, raw.wrong, rng);
    var steps = raw.steps.slice();
    if (steps.length < 2) {
      steps.push(/니다$/.test(ans) ? '따라서 정답은 ‘' + ans + '’입니다.' : '따라서 정답은 ' + ans + '입니다.');
    }
    return {
      id: id,
      unit: unit.key,
      unitLabel: unit.label,
      level: level,
      levelLabel: LEVEL_LABEL[level],
      prompt: raw.prompt,
      svg: raw.svg,
      inputType: 'choice',
      choices: choices,
      answer: ans,
      hint: raw.hint,
      steps: steps
    };
  }

  var BANK = [];
  UNITS.forEach(function (u) {
    for (var lv = 1; lv <= 4; lv++) {
      var fams = SPECS[u.key][lv];
      var n = 0;
      fams.forEach(function (fam) {
        fam.bank.forEach(function (p) {
          n++;
          var id = u.prefix + '-' + lv + (n < 10 ? '0' + n : '' + n);
          var rng = makeRng(hashStr(id + ':' + u.key));
          var raw = fam.make(p, rng);
          BANK.push(finalize(u, lv, id, raw, rng));
        });
      });
      if (n !== 15) throw new Error('bank count error: ' + u.key + ' L' + lv + ' = ' + n);
    }
  });

  var twinSeq = 0;
  var TWINS = {
    units: UNITS.map(function (u) { return u.key; }),
    levels: [1, 2, 3, 4],
    levelLabels: LEVEL_LABEL,
    unitLabels: (function () { var m = {}; UNITS.forEach(function (u) { m[u.key] = u.label; }); return m; })(),
    generate: function (unitKey, level) {
      level = Number(level);
      var u = UNIT_BY_KEY[unitKey];
      if (!u) throw new Error('unknown unit: ' + unitKey);
      if (!SPECS[unitKey] || !SPECS[unitKey][level]) throw new Error('unknown level: ' + level);
      var fams = SPECS[unitKey][level];
      var fam = fams[Math.floor(Math.random() * fams.length)];
      var rng = makeRng((Math.random() * 4294967296) >>> 0);
      var p = fam.rand(rng);
      var raw = fam.make(p, rng);
      twinSeq++;
      var id = u.prefix + '-twin-' + twinSeq + '-' + Math.floor(Math.random() * 1e6).toString(36);
      return finalize(u, level, id, raw, rng);
    }
  };

  window.MATH_GEOM_BANK = BANK;
  window.MATH_GEOM_TWINS = TWINS;
})();
