/* 诗藏 · 主题运行时（由 build_tone_theme.py 计算生成，勿手改）
   职责：按每首诗的基调混合比例，算出这首诗专属的纸/墨/朱/金四色并注入。
   数据：shicang_data/tone_index.json  [toneIdx, mixaIdx, mixaP, mixbIdx, mixbP, primaryStyle] */
(function () {
  var TONES = [{"k":"haodang","n":"雄浑豪宕","p":{"paper":"#f2ece0","ink":"#1a1410","accent":"#8a3a22","metal":"#b08d3f"},"m":"wind"},{"k":"chenyu","n":"沉郁悲慨","p":{"paper":"#eceef2","ink":"#20222b","accent":"#4a4e69","metal":"#8a8fa3"},"m":"rain"},{"k":"chongdan","n":"冲淡闲适","p":{"paper":"#f4f3ea","ink":"#22261f","accent":"#5f7f5f","metal":"#9aae8c"},"m":"cloud"},{"k":"qingkong","n":"清空飘逸","p":{"paper":"#eef3f6","ink":"#1c242a","accent":"#4f7f9a","metal":"#9fc0cf"},"m":"star"},{"k":"wanyue","n":"婉约含蓄","p":{"paper":"#f8eef0","ink":"#2a1f24","accent":"#a2606f","metal":"#d0a7ad"},"m":"ripple"},{"k":"qili","n":"绮丽秾艳","p":{"paper":"#f7efe4","ink":"#241a12","accent":"#ae3a2b","metal":"#c9a227"},"m":"bloom"},{"k":"dianya","n":"典雅高古","p":{"paper":"#f3efe3","ink":"#22241f","accent":"#7f7148","metal":"#4e5b4a"},"m":"seal"},{"k":"xilian","n":"洗炼缜密","p":{"paper":"#f6f6f2","ink":"#22252a","accent":"#48596a","metal":"#9fb0bd"},"m":"engrave"}];
  var _base = (document.currentScript && document.currentScript.src) || '';
  var INDEX_URL = _base.replace(/[^\/]*$/, '') + 'shicang_data/tone_index.json';
  var _idx = null, _loading = null;

  function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0,2),16), parseInt(h.substr(2,2),16), parseInt(h.substr(4,2),16)]; }
  function rgb2hex(a) { function p(v){ v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + p(a[0]) + p(a[1]) + p(a[2]); }
  function mixColors(list, ws) {
    var tot = 0, sum = [0,0,0], i;
    for (i = 0; i < ws.length; i++) tot += ws[i];
    if (!tot) tot = 1;
    for (i = 0; i < list.length; i++) { var c = hex2rgb(list[i]); sum[0] += c[0]*ws[i]; sum[1] += c[1]*ws[i]; sum[2] += c[2]*ws[i]; }
    return rgb2hex([sum[0]/tot, sum[1]/tot, sum[2]/tot]);
  }
  function shade(h, k) { var c = hex2rgb(h); if (k <= 1) return rgb2hex([c[0]*k, c[1]*k, c[2]*k]); return rgb2hex([c[0]+(255-c[0])*(k-1), c[1]+(255-c[1])*(k-1), c[2]+(255-c[2])*(k-1)]); }

  // 由 [toneIdx, mixaIdx, mixaP, mixbIdx, mixbP] 计算专属配色
  function paletteOf(rec) {
    var t = TONES[rec[0]].p;
    var ca = rec[1] >= 0 ? TONES[rec[1]].p : null, wa = rec[2] || 0;
    var cb = rec[3] >= 0 ? TONES[rec[3]].p : null, wb = rec[4] || 0;
    var paper, ink, accent, metal;
    if (ca && cb && wa && wb) {
      paper  = mixColors([ca.paper,  cb.paper],  [wa, wb]);
      ink    = mixColors([ca.ink,    cb.ink],    [wa, wb]);
      accent = mixColors([ca.accent, cb.accent], [wa, wb]);
      metal  = mixColors([ca.metal,  cb.metal],  [wa, wb]);
    } else {
      paper = ca ? ca.paper : t.paper; ink = ca ? ca.ink : t.ink;
      accent = ca ? ca.accent : t.accent; metal = ca ? ca.metal : t.metal;
    }
    return { paper: paper, ink: ink, accent: accent, metal: metal, paperDeep: shade(paper, 0.93), tone: TONES[rec[0]].k, toneName: TONES[rec[0]].n, motion: TONES[rec[0]].m, primary: rec[5] || '' };
  }

  function load(cb) {
    if (_idx) return cb(_idx);
    if (_loading) { _loading.push(cb); return; }
    _loading = [cb];
    fetch(INDEX_URL).then(function (r) { return r.json(); }).then(function (d) {
      _idx = d; var q = _loading; _loading = null; q.forEach(function (f) { f(d); });
    }).catch(function () { _loading = null; });
  }

  function apply(el, rec) {
    if (!el || !rec) return null;
    var p = paletteOf(rec);
    el.style.setProperty('--t-paper', p.paper);
    el.style.setProperty('--t-paper-deep', p.paperDeep);
    el.style.setProperty('--t-ink', p.ink);
    el.style.setProperty('--t-accent', p.accent);
    el.style.setProperty('--t-metal', p.metal);
    el.classList.add('tone-scope', 'motion-' + p.motion);
    el.setAttribute('data-tone', p.tone);
    el.setAttribute('data-tone-name', p.toneName);
    return p;
  }

  window.ShiCangTone = {
    tones: TONES,
    paletteOf: paletteOf,
    apply: apply,
    bySlug: function (slug) { return _idx ? _idx[slug] : null; },
    applyBySlug: function (el, slug, cb) {
      load(function (data) { var rec = data[slug]; var p = apply(el, rec); if (cb) cb(p); });
    },
    applyData: function (el, rec) { return apply(el, rec); }
  };
})();
