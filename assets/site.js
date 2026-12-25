/* Shared DRO Handbook calculators, copy helpers and contact modal.
   Core math is exposed as window.DROCalc for reuse and automated tests.
   All input stays in the browser; nothing is uploaded. */
(function (global) {
  'use strict';

  function isNum(v) {
    return v !== '' && v !== null && v !== undefined && isFinite(Number(v));
  }

  function parsePoints(text, f1, f2) {
    var lines = String(text || '').split(/\r?\n/), pts = [], seen = {};
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln) continue;
      var parts = /[,;]/.test(ln) ? ln.split(/[,;]/).map(function (v) { return v.trim(); }) : ln.split(/\s+/);
      if (parts.length !== 2 || !isNum(parts[0]) || !isNum(parts[1])) return { error: 'BAD_POINT', line: i + 1 };
      var off = Number(parts[0]), l = Number(parts[1]);
      if (!(off > 0)) return { error: 'BAD_POINT', line: i + 1 };
      if (seen[off]) return { error: 'DUPLICATE_OFFSET', line: i + 1, offset: off };
      if (off < f1 || off > f2) return { error: 'OUTSIDE_RANGE', line: i + 1, offset: off };
      seen[off] = true;
      pts.push([off, l]);
    }
    if (pts.length < 2) return { error: 'TOO_FEW_POINTS' };
    pts.sort(function (a, b) { return a[0] - b[0]; });
    if (pts[0][0] !== f1 || pts[pts.length - 1][0] !== f2) return { error: 'MISSING_ENDPOINT' };
    return { points: pts };
  }

  /* f0GHz, f1Hz, f2Hz, text = "offset_Hz, L_dBc_per_Hz" lines.
     Small-phase-noise approximation, symmetric sidebands (factor 2):
     sigma_phi = sqrt(2 * integral 10^(L(f)/10) df), sigma_t = sigma_phi / (2*pi*f0).
     Trapezoidal integration on linear offset frequency and linear power ratio density. */
  function integrateJitter(f0GHz, f1Hz, f2Hz, text) {
    var f0 = Number(f0GHz), f1 = Number(f1Hz), f2 = Number(f2Hz);
    if (!isNum(f0GHz) || !(f0 > 0)) return { error: 'BAD_CARRIER' };
    if (!isNum(f1Hz) || !isNum(f2Hz) || !(f1 > 0) || !(f2 > f1)) return { error: 'BAD_LIMITS' };
    var parsed = parsePoints(text, f1, f2);
    if (parsed.error) return { error: parsed.error, line: parsed.line, offset: parsed.offset };
    if (parsed.points.length > 20000) return { error: 'TOO_MANY_POINTS' };
    var pts = parsed.points, area = 0;
    for (var i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0];
      area += 0.5 * (Math.pow(10, pts[i - 1][1] / 10) + Math.pow(10, pts[i][1] / 10)) * dx;
    }
    if (!Number.isFinite(2 * area) || area <= 0) return { error: 'BAD_INPUT' };
    var phi = Math.sqrt(2 * area);
    var seconds = phi / (2 * Math.PI * f0 * 1e9);
    if (!Number.isFinite(seconds * 1e15) || seconds <= 0) return { error: 'BAD_INPUT' };
    return { phi: phi, tSec: seconds, f1: f1, f2: f2, points: pts };
  }

  function drift(fGHz, ppmPerC, dT) {
    var f = Number(fGHz), tc = Number(ppmPerC), dt = Number(dT);
    if (!isNum(fGHz) || !isNum(ppmPerC) || !isNum(dT) || !(f > 0)) return { error: 'BAD_INPUT' };
    return { dHz: f * 1e9 * tc * 1e-6 * dt };
  }

  function multNoise(fInGHz, N, lIn) {
    var fin = Number(fInGHz), n = Number(N), l = Number(lIn);
    if (!isNum(fInGHz) || !isNum(N) || !isNum(lIn) || !(fin > 0) || !(n > 0)) return { error: 'BAD_INPUT' };
    var d = 20 * Math.log10(n);
    return { deltaDb: d, lOut: l + d, fOut: fin * n };
  }

  global.DROCalc = { parsePoints: parsePoints, integrateJitter: integrateJitter, drift: drift, multNoise: multNoise };

  if (typeof document === 'undefined') return;

  var zh = document.documentElement.lang.toLowerCase().indexOf('zh') === 0;
  var MSG = zh ? {
    badCarrier: '错误：载频必须为正数。',
    badLimits: '错误：积分区间无效（需满足 0 < f1 < f2）。',
    badPoint: '错误：第 {line} 行不是有效的「频偏(Hz), L(dBc/Hz)」数值，且频偏必须为正。',
    duplicate: '错误：第 {line} 行频偏 {offset} Hz 重复。',
    outside: '错误：第 {line} 行频偏 {offset} Hz 超出积分区间 [f1, f2]。',
    tooFew: '错误：积分区间内至少需要 2 个有效频偏点。',
    badInput: '错误：输入无效。',
    drift: 'Δf = {mhz} MHz（{khz} kHz）线性估算；非全温保证频差',
    mult: '20*log10({n}) = +{d} dB；理想 L_out = {lout} dBc/Hz，f_out = {fout} GHz',
    jitter: '积分区间 [{f1}, {f2}] Hz，已按频偏升序，未计离散杂散；σ_φ = {phi} rad；σ_t = {tfs} fs（{tps} ps）',
    copied: zh ? '' : ''
  } : {
    badCarrier: 'Error: carrier frequency must be positive.',
    badLimits: 'Error: invalid integration limits (require 0 < f1 < f2).',
    badPoint: 'Error: line {line} is not a valid "offset_Hz, L_dBc_per_Hz" pair, or offset is not positive.',
    duplicate: 'Error: duplicate offset {offset} Hz on line {line}.',
    outside: 'Error: offset {offset} Hz on line {line} is outside [f1, f2].',
    tooFew: 'Error: at least 2 valid offset points inside [f1, f2] are required.',
    badInput: 'Error: invalid input.',
    drift: 'Delta f = {mhz} MHz ({khz} kHz) linear estimate; not a guaranteed full-temperature excursion',
    mult: '20*log10({n}) = +{d} dB; ideal L_out = {lout} dBc/Hz at f_out = {fout} GHz',
    jitter: 'Interval [{f1}, {f2}] Hz, sorted by offset, spurs excluded; sigma_phi = {phi} rad; sigma_t = {tfs} fs ({tps} ps)',
    copied: 'Copied to clipboard.'
  };
  if (zh) MSG.copied = '已复制到剪贴板。';

  function errMsg(r) {
    switch (r.error) {
      case 'TOO_MANY_POINTS': return zh ? '最多支持 2 万个点。' : 'Use at most 20,000 points.';
      case 'MISSING_ENDPOINT': return zh ? '请提供上下限两个频偏点，无法从部分数据计算完整区间。' : 'Include both integration endpoints. Partial coverage cannot represent the full interval.';
      case 'BAD_CARRIER': return MSG.badCarrier;
      case 'BAD_LIMITS': return MSG.badLimits;
      case 'BAD_POINT': return MSG.badPoint.replace('{line}', r.line);
      case 'DUPLICATE_OFFSET': return MSG.duplicate.replace('{line}', r.line).replace('{offset}', r.offset);
      case 'OUTSIDE_RANGE': return MSG.outside.replace('{line}', r.line).replace('{offset}', r.offset);
      case 'TOO_FEW_POINTS': return MSG.tooFew;
      default: return MSG.badInput;
    }
  }
  global.DROCalc.errorMessage = errMsg;
  function fmtSmall(x) { return x.toFixed(x < 1 ? 6 : 3); }

  function copyText(text, statusEl) {
    function done() { if (statusEl) statusEl.textContent = MSG.copied; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
  }

  /* Handbook (#s9) calculators */
  Array.prototype.forEach.call(document.querySelectorAll('[data-calc]'), function (b) {
    b.addEventListener('click', function () {
      var kind = b.getAttribute('data-calc'), out;
      if (kind === 'drift') {
        out = document.getElementById('dr-out');
        var r = drift(document.getElementById('dr-f').value, document.getElementById('dr-tc').value, document.getElementById('dr-dt').value);
        out.textContent = r.error ? errMsg(r) : MSG.drift.replace('{mhz}', fmtSmall(r.dHz / 1e6)).replace('{khz}', fmtSmall(r.dHz / 1e3));
      } else if (kind === 'mult') {
        out = document.getElementById('ml-out');
        var m = multNoise(document.getElementById('ml-fin').value, document.getElementById('ml-n').value, document.getElementById('ml-l').value);
        out.textContent = m.error ? errMsg(m) : MSG.mult.replace('{n}', document.getElementById('ml-n').value).replace('{d}', m.deltaDb.toFixed(2)).replace('{lout}', m.lOut.toFixed(2)).replace('{fout}', m.fOut);
      } else if (kind === 'int') {
        out = document.getElementById('it-out');
        var j = integrateJitter(document.getElementById('it-f0').value, document.getElementById('it-f1').value, document.getElementById('it-f2').value, document.getElementById('it-data').value);
        out.textContent = j.error ? errMsg(j) : MSG.jitter.replace('{f1}', j.f1).replace('{f2}', j.f2).replace('{phi}', j.phi.toExponential(3)).replace('{tfs}', (j.tSec * 1e15).toFixed(3)).replace('{tps}', (j.tSec * 1e12).toFixed(4));
      }
    });
  });

  /* Topic calculator (/phase-noise-calculator) */
  var tc = document.getElementById('tc-calc');
  if (tc) {
    var outEl = document.getElementById('tc-out'), statusEl = document.getElementById('tc-status');
    var EXAMPLE = '1000, -100\n1000000, -100';
    function readForm() {
      return integrateJitter(document.getElementById('tc-f0').value, document.getElementById('tc-f1').value,
        document.getElementById('tc-f2').value, document.getElementById('tc-data').value);
    }
    function render() {
      var r = readForm();
      if (r.error) { outEl.textContent = errMsg(r); return null; }
      outEl.textContent = MSG.jitter.replace('{f1}', r.f1).replace('{f2}', r.f2).replace('{phi}', r.phi.toExponential(6))
        .replace('{tfs}', (r.tSec * 1e15).toFixed(3)).replace('{tps}', (r.tSec * 1e12).toFixed(4));
      return r;
    }
    tc.addEventListener('input', function () {
      outEl.textContent = zh ? '参数已变更，请重新计算。' : 'Inputs changed. Recalculate to refresh.';
      statusEl.textContent = '';
    });
    function conditions() {
      return (zh ? '载频 f0 = ' : 'Carrier f0 = ') + document.getElementById('tc-f0').value + ' GHz; ' +
        (zh ? '积分区间' : 'Integration interval') + ' [' + document.getElementById('tc-f1').value + ', ' + document.getElementById('tc-f2').value + '] Hz; ' +
        'SSB L(f) = ' + document.getElementById('tc-data').value.replace(/\s*\n\s*/g, ' | ') + ' dBc/Hz; ' +
        (zh ? '算法：线性频偏与线性功率密度梯形积分，σφ=√[2∫10^(L/10)df]，σt=σφ/(2πf0)；未计离散杂散。'
            : 'Method: trapezoidal integration on linear offset and linear power density, sigma_phi=sqrt(2∫10^(L/10)df), sigma_t=sigma_phi/(2πf0); discrete spurs excluded.');
    }
    Array.prototype.forEach.call(tc.querySelectorAll('[data-tc-action]'), function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-tc-action');
        if (a === 'load-example') {
          document.getElementById('tc-f0').value = '10';
          document.getElementById('tc-f1').value = '1000';
          document.getElementById('tc-f2').value = '1000000';
          document.getElementById('tc-data').value = EXAMPLE;
          statusEl.textContent = '';
          render();
        } else if (a === 'reset') {
          document.getElementById('tc-f0').value = '';
          document.getElementById('tc-f1').value = '1000';
          document.getElementById('tc-f2').value = '1000000';
          document.getElementById('tc-data').value = '';
          outEl.textContent = zh ? '请输入载频与至少两行相噪数据。' : 'Enter a carrier and at least two phase-noise points.';
          statusEl.textContent = '';
        } else if (a === 'compute') {
          render();
        } else if (a === 'copy-result') {
          if (!render()) return;
          copyText(outEl.textContent + '\n\n' + conditions() + '\n' + location.href, statusEl);
        } else if (a === 'copy-conditions') {
          copyText(conditions() + '\n' + location.href, statusEl);
        }
      });
    });
    render();
  }

  /* Copy section link on topic pages */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy-link]'), function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-copy-link');
      copyText(location.origin + location.pathname + '#' + id, b);
      var old = b.textContent;
      b.textContent = zh ? '已复制 ✓' : 'Copied ✓';
      setTimeout(function () { b.textContent = old; }, 1800);
    });
  });

  /* Contact modal (template.html behaviour) */
  var btn = document.getElementById('contact-open'), modal = document.getElementById('contact-modal'), form = document.getElementById('contact-form');
  if (btn && modal && form) {
    function show() { modal.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { var f = form.querySelector('[name=name]'); if (f) f.focus(); }, 0); }
    function hide() { modal.hidden = true; document.body.style.overflow = ''; }
    btn.addEventListener('click', show);
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact-open]'), function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); show(); });
    });
    Array.prototype.forEach.call(modal.querySelectorAll('[data-contact-close]'), function (el) { el.addEventListener('click', hide); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) hide(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form),
        name = (fd.get('name') || '').toString().trim(),
        email = (fd.get('email') || '').toString().trim(),
        topic = (fd.get('topic') || '').toString().trim(),
        msg = (fd.get('message') || '').toString().trim(),
        nl = String.fromCharCode(10),
        body = (zh ? '姓名：' : 'Name: ') + name + nl +
          (zh ? '回信邮箱：' : 'Reply-to: ') + (email || (zh ? '(未提供)' : '(not provided)')) + nl +
          (zh ? '主题：' : 'Topic: ') + topic + nl + nl +
          (zh ? '需求说明：' : 'Requirement:') + nl + nl + msg,
        subject = '[DR/DRO Handbook] ' + topic + (name ? ' — ' + name : '');
      window.location.href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      hide();
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
