/* ZHOU — catálogo interativo.
   Lê a base de dados (dados/base.js, gerado a partir do .md) e o índice de imagens (dados/imagens.js). */
(function () {
  'use strict';
  var CFG = window.ZHOU_CONFIG || {};
  var MD = window.ZHOU_MD || '';
  var IMG = window.ZHOU_IMG || {};
  var HIDE = (CFG.colunasOcultas || []).map(norm);
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 640px)');
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* tema: ?tema= no endereço > escolha salva pelo botão > config.js (tema: 'escuro' | 'claro') */
  var Tema = (function () {
    var KEY = 'zhou-tema';
    var swap = { 'logo-escuro.png': 'logo-dourado.png', 'logo-claro.png': 'logo-dourado.png', 'simbolo-claro.png': 'simbolo-dourado.png', 'simbolo-escuro.png': 'simbolo-dourado.png' };
    var els = Array.prototype.slice.call(document.querySelectorAll('img[src^="assets/"], link[rel=icon]'));
    els.forEach(function (el) { var a = el.tagName === 'LINK' ? 'href' : 'src'; el._attr = a; el._claro = el.getAttribute(a); });
    function apply(t) {
      var dark = t === 'escuro';
      document.body.classList.toggle('tema-escuro', dark);
      els.forEach(function (el) {
        var f = el._claro.split('/').pop();
        el.setAttribute(el._attr, dark && swap[f] ? 'assets/' + swap[f] : el._claro);
      });
      var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? '#242424' : '#E5D49A';
      Array.prototype.forEach.call(document.querySelectorAll('[data-theme-toggle]'), function (b) {
        b.setAttribute('aria-label', dark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
        b.title = b.getAttribute('aria-label');
      });
      Tema.atual = t;
    }
    var m = /[?&]tema=(claro|escuro)/.exec(location.search), saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    var api = {
      atual: null,
      init: function () { apply(m ? m[1] : (saved === 'claro' || saved === 'escuro') ? saved : (CFG.tema || 'escuro')); },
      toggle: function () {
        var t = api.atual === 'escuro' ? 'claro' : 'escuro';
        document.body.classList.add('theme-anim');
        apply(t);
        setTimeout(function () { document.body.classList.remove('theme-anim'); }, 600);
        try { localStorage.setItem(KEY, t); } catch (e) {}
      }
    };
    return api;
  })();
  Tema.init();
  document.addEventListener('click', function (e) { if (e.target.closest('[data-theme-toggle]')) Tema.toggle(); });

  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cleanHead(s) { return s.replace(/\s*\(\d+\)\s*$/, '').replace(/[<>:"/\\|?*]/g, '-').replace(/^[\s.]+|[\s.]+$/g, ''); }
  function shortName(s) { return s.replace(/^[\d.]+\s+/, '').replace(/\s*\([^)]*\)/g, '').trim(); }
  function secNum(s) { var m = /^([\d.]+)\s/.exec(s); return m ? m[1].replace(/\.$/, '') : ''; }
  function imgT(id) { return 'img/t/' + id + '.webp'; }
  function imgG(id) { return 'img/g/' + id + '.webp'; }
  function imgS(id) { return 'img/s/' + id + '.webp'; }

  /* ------------------------------------------------------------------
     1. Ler a base .md
     ------------------------------------------------------------------ */
  var rows = [];
  (function parse() {
    var lines = MD.split(/\r?\n/), path = [], header = null, seen = {};
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      var h = /^(#{1,4}) (.+)$/.exec(ln);
      if (h) { var lv = h[1].length; path = path.slice(0, lv - 1); path[lv - 1] = cleanHead(h[2]); header = null; continue; }
      if (ln.indexOf('|') !== 0) { if (ln.trim() === '') header = header; continue; }
      if (/^\|\s*-/.test(ln)) continue;
      var cells = ln.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); });
      var next = lines[i + 1] || '';
      if (/^\|\s*-/.test(next)) { header = cells; }
      var p = path.filter(Boolean);
      if (!p[0] || '123'.indexOf(p[0][0]) < 0) continue;
      var k = p.join('>') + '|' + cells[0] + '|' + (cells[1] || '');
      seen[k] = (seen[k] || 0) + 1;
      if (header === cells) continue;             // linha de cabeçalho
      var key = k + '|' + seen[k];
      var im = IMG[key];
      if (!im || !header) continue;                // sem imagem: não entra no site
      var f = {}; header.forEach(function (hname, j) { f[hname] = cells[j] || ''; });
      rows.push({ key: key, path: p, header: header, f: f, img: im });
    }
  })();

  /* ------------------------------------------------------------------
     2. Montar os produtos
     ------------------------------------------------------------------ */
  var products = [];
  function topOf(path) { var n = path[0][0]; return n === '1' ? 'maquinas' : n === '2' ? 'pisos' : 'revestimentos'; }
  function titleOf(f) { return f['Nome (PT)'] || f['Nome'] || f['Modelo'] || f['Modelos'] || 'Produto'; }
  function modelOf(f) { var m = f['Modelo'] || f['Modelos'] || f['Códigos'] || ''; return /^s\/\s*c[oó]digo/i.test(m) ? '' : m; }
  /* Especificações: as fichas vêm em texto corrido ("1. Dimensions: ... 2. machine weight: ...",
     "●MOTOR: ...", "Rótulo: valor Rótulo: valor"). Aqui viram uma linha por item: [rótulo, valor]. */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var TAIL = /;\s*(?=(?:Peso|Embalagem|Volume|Pilha|Medidas|Acabamento|Net\s?weight)[^:;]{0,40}:)/i;
  function numbered(v) {
    // fichas numeradas "1. ... 2. ..." (às vezes sem espaço: "status3.Readouts"); aceita só números em sequência aproximada
    var re = /(^|[^\d.Φ*xX×]|[A-Za-z]\.)(\d{1,2})\.(?!\d)\s*(?=\S)/g, m, marks = [], last = 0;
    while ((m = re.exec(v))) {
      var n = +m[2], at = m.index + m[1].length;
      if (marks.length === 0 ? n <= 2 : (n > last - 3 && n <= last + 3 && n !== last)) { marks.push({ at: at, end: re.lastIndex }); last = n; }
    }
    if (marks.length < 3) return null;
    var items = [], head = v.slice(0, marks[0].at).trim();
    if (head) items.push(head);
    marks.forEach(function (mk, i) { items.push(v.slice(mk.end, i + 1 < marks.length ? marks[i + 1].at : v.length).trim()); });
    return items;
  }
  function labelRun(x) {
    // texto corrido "Rótulo: valor Outro Rótulo: valor" (fichas de cardio sem numeração)
    if (x.length < 120) return [x];
    var re = /(^|\s)([A-Z][^:;,.●]{0,28}?):\s*/g, m, at = [];
    while ((m = re.exec(x))) at.push(m.index + m[1].length);
    if (at.length < 3) return [x];
    var out = [], head = x.slice(0, at[0]).trim();
    if (head) out.push(head);
    at.forEach(function (a, i) { out.push(x.slice(a, at[i + 1] || x.length).trim()); });
    return out;
  }
  function parts(v) {
    v = v.replace(/(\d\.)0utput/g, '$1Output');
    var tail = [], cut = v.search(TAIL);
    var items = numbered(cut >= 0 ? v.slice(0, cut) : v);
    if (!items) items = v.split(/;\s*/);
    else if (cut >= 0) tail = v.slice(cut).replace(/^;\s*/, '').split(/;\s*/);
    var out = [];
    items.concat(tail).forEach(function (it) {
      it.split(/\s+(?=★)|\s*●\s*|\s+(?=factory-?\s?standard accessories)/i).forEach(function (x) {
        x = x.replace(/[.;,\s]+$/, '').trim();
        if (!x.replace(/[.,;\s]/g, '')) return;
        if (x.charAt(0) === '★') out.push(x); else out = out.concat(labelRun(x));
      });
    });
    return out;
  }
  function specLines(v) {
    var out = [];
    parts(v).forEach(function (part) {
      part = part.trim(); if (!part) return;
      var m = /^([^:]{2,40}?)\s*:\s*(.+)$/.exec(part);
      var row = (m && m[1].indexOf(',') < 0 && !/certified/i.test(m[1])) ? [cap(m[1].trim()), m[2].trim()] : ['', cap(part)];
      // listas "(1) ... (2) ..." viram linhas
      var lst = row[1].split(/\s*(?=\(\d{1,2}\)\s*)/);
      if (lst.length > 2) row[1] = lst.map(function (s) { return s.trim(); }).filter(Boolean);
      out.push(row);
    });
    return out;
  }
  function specsOf(f, header, skip) {
    var out = [];
    header.forEach(function (h) {
      var nh = norm(h);
      if (HIDE.indexOf(nh) >= 0 || (skip && skip.indexOf(h) >= 0)) return;
      if (/^(modelo|modelos|codigos|nome \(pt\))$/.test(nh)) return;
      var v = f[h]; if (!v || v === '—' || v === '-') return;
      if (/^especifica/.test(nh)) out = out.concat(specLines(v));
      else out.push([h, v]);
    });
    return out;
  }
  function groupFor(path) {
    var gs = CFG.gruposDeCor || [];
    for (var i = 0; i < gs.length; i++) {
      var leaf = secNum(path[path.length - 1]);
      if (leaf === gs[i].secao) return gs[i];
    }
    return null;
  }
  (function build() {
    var groups = {};
    rows.forEach(function (r) {
      var top = topOf(r.path);
      var g = top !== 'maquinas' ? groupFor(r.path) : null;
      var variant = {
        model: modelOf(r.f), f: r.f, header: r.header,
        sample: r.img[0][0], sampleAsp: r.img[0][1], app: r.img[1] ? r.img[1][0] : null
      };
      if (g) {
        var gval = g.agruparPor ? r.f[g.agruparPor] : '';
        var gk = r.path.join('>') + '#' + gval;
        if (!groups[gk]) {
          groups[gk] = { top: top, path: r.path, title: g.titulo.replace('{grupo}', gval), variants: [], colorCol: g.corDe, groupCol: g.agruparPor };
          products.push(groups[gk]);
        }
        var lab = r.f[g.corDe] || r.f['Nome (PT)'] || '';
        lab = lab.replace(/^.*?\s[–-]\s/, '').replace(/^SPC\s*\/\s*/, '');
        variant.label = lab.charAt(0).toUpperCase() + lab.slice(1);
        groups[gk].variants.push(variant);
      } else {
        products.push({ top: top, path: r.path, title: titleOf(r.f), variants: [variant] });
      }
    });
    products.forEach(function (p, i) {
      p.id = i;
      p.cats = p.path.slice(1);
      var v0 = p.variants[0];
      var txt = [p.title, p.path.map(shortName).join(' '), p.path.join(' ')];
      p.variants.forEach(function (v) { txt.push(v.model, v.label || ''); v.header.forEach(function (h) { if (HIDE.indexOf(norm(h)) < 0) txt.push(v.f[h]); }); });
      p.search = norm(txt.join(' '));
      p.main = v0;
    });
  })();

  var byTop = { maquinas: [], pisos: [], revestimentos: [] };
  products.forEach(function (p) { byTop[p.top].push(p); });
  var TOP_NAMES = { maquinas: 'Máquinas e acessórios', pisos: 'Pisos', revestimentos: 'Revestimentos' };

  /* árvore de subcategorias por página */
  function tree(list) {
    var root = { name: '', children: [], map: {} };
    list.forEach(function (p) {
      var node = root;
      p.cats.forEach(function (c) {
        if (!node.map[c]) { var n = { name: c, children: [], map: {} }; node.map[c] = n; node.children.push(n); }
        node = node.map[c];
      });
    });
    return root;
  }
  var TREES = { maquinas: tree(byTop.maquinas), pisos: tree(byTop.pisos), revestimentos: tree(byTop.revestimentos) };

  /* ------------------------------------------------------------------
     3. Rodapé
     ------------------------------------------------------------------ */
  (function footer() {
    var c = CFG.contato || {};
    var m = $('#ft-mail'); m.href = 'mailto:' + (c.email || ''); m.querySelector('span').textContent = c.email || '';
    var w = $('#ft-wa'); w.href = 'https://wa.me/' + String(c.whatsappNumero || '').replace(/\D/g, ''); w.querySelector('span').textContent = c.whatsappTexto || '';
  })();

  /* ------------------------------------------------------------------
     4. Esteira (carrossel) da página inicial
     ------------------------------------------------------------------ */
  var Belt = (function () {
    var el = $('#belt'), items = [], pool = [], poolPos = 0, last = -1;
    var speed = 38;               // px/s, da esquerda para a direita
    var offset = 0, vel = 0, hover = false, drag = null, running = false, lastT = 0, moved = 0;
    byTop.maquinas.forEach(function (p) { pool.push(p); });
    function shuffle() {
      for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      if (pool[0] && pool[0].id === last && pool.length > 1) { var t2 = pool[0]; pool[0] = pool[1]; pool[1] = t2; }
      poolPos = 0;
    }
    function nextProduct() { if (poolPos >= pool.length) shuffle(); var p = pool[poolPos++]; last = p.id; return p; }
    function make(p) {
      var h = el.clientHeight;
      var d = document.createElement('div'); d.className = 'belt-item';
      var im = new Image(); im.src = imgT(p.main.sample); im.alt = p.title; im.draggable = false; im.decoding = 'async';
      d.appendChild(im); d._p = p;
      el.appendChild(d);
      d._w = h * p.main.sampleAsp + 2 * itemPad();
      return d;
    }
    function itemPad() { return Math.max(10, Math.min(26, window.innerWidth * 0.016)); }
    function fill() {
      var W = el.clientWidth;
      if (!items.length) { var d = make(nextProduct()); d._x = W * 0.5 - d._w / 2; items.push(d); }
      // à esquerda (de onde os produtos vêm)
      while (items[0]._x > -items[0]._w * 0.2 - 40) { var n = make(nextProduct()); n._x = items[0]._x - n._w; items.unshift(n); }
      // à direita
      var lastI = items[items.length - 1];
      while (lastI._x + lastI._w < W + 40) { var r = make(nextProduct()); r._x = lastI._x + lastI._w; items.push(r); lastI = r; }
      // remover o que saiu
      while (items.length > 1 && items[items.length - 1]._x > W + 60) { el.removeChild(items.pop()); }
      while (items.length > 1 && items[0]._x + items[0]._w < -260) { el.removeChild(items.shift()); }
    }
    function paint() {
      var W = el.clientWidth, reduce = reduceMQ.matches;
      items.forEach(function (d) {
        var c = (d._x + d._w / 2) / W;              // 0 = borda esquerda, 1 = borda direita
        var edge = Math.min(c, 1 - c);              // distância à borda mais próxima
        var k = Math.max(0, Math.min(1, (edge + 0.04) / 0.36)); // 0 nas bordas, 1 perto do centro
        var e = k * k * (3 - 2 * k);
        d.style.transform = 'translate3d(' + d._x.toFixed(1) + 'px,0,0) scale(' + (0.9 + 0.1 * e).toFixed(3) + ')';
        d.style.opacity = e.toFixed(3);
        d.style.filter = reduce ? 'none' : (e < 0.98 ? 'blur(' + ((1 - e) * 6).toFixed(2) + 'px)' : 'none');
      });
    }
    function shift(dx) { items.forEach(function (d) { d._x += dx; }); }
    function tick(t) {
      if (!running) return;
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
      if (!drag) {
        var target = (hover || reduceMQ.matches) ? 0 : speed;
        vel += (target - vel) * Math.min(1, dt * 3);   // acelera/desacelera suave
        shift(vel * dt);
      }
      fill(); paint();
      requestAnimationFrame(tick);
    }
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
    el.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, id: e.pointerId, t: performance.now() }; moved = 0;
      el.setPointerCapture(e.pointerId); el.classList.add('dragging'); vel = 0;
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x; drag.x = e.clientX; moved += Math.abs(dx);
      var now = performance.now(); var dt = Math.max(1, now - drag.t) / 1000; drag.t = now;
      drag.v = dx / dt; shift(dx);
    });
    function end(e) {
      if (!drag) return;
      var wasDrag = moved > 8, target = e.target;
      el.classList.remove('dragging'); drag = null;
      if (!wasDrag) {
        // clique em um produto
        var pt = document.elementsFromPoint(e.clientX, e.clientY);
        for (var i = 0; i < pt.length; i++) {
          if (pt[i].classList && pt[i].classList.contains('belt-item')) { openProduct(pt[i]._p, pt[i]); break; }
        }
      }
      if (e.pointerType !== 'mouse') hover = false;
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', function () { drag = null; el.classList.remove('dragging'); });
    window.addEventListener('resize', function () { items.forEach(function (d) { el.removeChild(d); }); items = []; });
    return {
      start: function () { if (running) return; running = true; lastT = 0; requestAnimationFrame(tick); },
      stop: function () { running = false; }
    };
  })();

  /* botões da página inicial: levantam e acompanham o cursor */
  Array.prototype.forEach.call(document.querySelectorAll('.cat-btn'), function (b) {
    b.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      b.classList.add('is-hover');
      if (reduceMQ.matches) { b.style.transform = 'translateY(-3px)'; return; }
      b.style.transform = 'translate3d(' + (x * 6).toFixed(1) + 'px,' + (-6 + y * 4).toFixed(1) + 'px,0) rotateX(' + (-y * 10).toFixed(1) + 'deg) rotateY(' + (x * 12).toFixed(1) + 'deg) scale(1.03)';
    });
    b.addEventListener('pointerleave', function () { b.classList.remove('is-hover'); b.style.transform = ''; });
    b.addEventListener('click', function (e) {
      if (b.classList.contains('is-hover')) return;     // computador: navega normal
      e.preventDefault();                                // toque: anima rápido e muda a página
      var href = b.getAttribute('href');
      b.classList.add('is-press');
      setTimeout(function () { b.classList.remove('is-press'); location.hash = href.slice(1); }, reduceMQ.matches ? 60 : 200);
    });
  });

  /* ------------------------------------------------------------------
     5. Páginas de categoria
     ------------------------------------------------------------------ */
  var state = { top: null, sel: [] };

  function renderCatbar() {
    var bar = $('#catbar'); bar.innerHTML = '';
    var node = TREES[state.top], depth = 0;
    while (node && node.children.length > 1 || (node && depth === 0 && node.children.length)) {
      var row = document.createElement('div'); row.className = 'catrow';
      var sel = state.sel[depth];
      if (sel) row.classList.add('has-sel');
      var all = document.createElement('button'); all.type = 'button'; all.className = 'chip';
      if (depth === 0) { all.textContent = 'Todos'; all.dataset.depth = 0; all.dataset.name = ''; if (!sel) all.classList.add('sel'); row.appendChild(all); }
      node.children.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = shortName(c.name);
        b.dataset.depth = depth; b.dataset.name = c.name; if (sel === c.name) b.classList.add('sel');
        row.appendChild(b);
      });
      bar.appendChild(row);
      if (!sel) break;
      node = node.map[sel]; depth++;
      if (!node || node.children.length < 2) break;
    }
  }
  $('#catbar').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var d = +b.dataset.depth, n = b.dataset.name;
    if (!n) state.sel = [];
    else if (state.sel[d] === n) state.sel = state.sel.slice(0, d);   // clicar de novo desmarca
    else state.sel = state.sel.slice(0, d).concat([n]);
    renderCatbar(); renderGallery(true);
  });

  function currentList() {
    return byTop[state.top].filter(function (p) {
      for (var i = 0; i < state.sel.length; i++) if (p.cats[i] !== state.sel[i]) return false;
      return true;
    });
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (en.isIntersecting) { var t = en.target; if (t.dataset.src) { t.src = t.dataset.src; delete t.dataset.src; } io.unobserve(t); }
    });
  }, { rootMargin: '600px 0px' }) : null;
  function lazy(img, src) { if (io) { img.dataset.src = src; io.observe(img); } else img.src = src; }

  function renderGallery(animate) {
    var list = currentList(), g = $('#gallery');
    g.innerHTML = '';
    var label = state.sel.length ? shortName(state.sel[state.sel.length - 1]) : TOP_NAMES[state.top];
    $('#cat-title').textContent = label;
    $('#count').innerHTML = list.length + '<small>' + (list.length === 1 ? 'produto' : 'produtos') + '</small>';
    if (state.top === 'maquinas') {
      var grid = document.createElement('div'); grid.className = 'grid';
      list.forEach(function (p, i) {
        var a = document.createElement('button'); a.type = 'button'; a.className = 'card' + (animate ? ' anim-in' : '');
        if (animate && i < 40) a.style.animationDelay = (i * 0.018) + 's';
        a.innerHTML = '<div class="card-img"><img alt="' + esc(p.title) + '"></div><div class="card-name">' + esc(p.title) + '</div>';
        lazy(a.querySelector('img'), imgT(p.main.sample));
        a._p = p; grid.appendChild(a);
      });
      g.appendChild(grid);
    } else {
      var wrap = document.createElement('div'); wrap.className = 'rows';
      list.forEach(function (p, i) { wrap.appendChild(floorRow(p, animate, i)); });
      g.appendChild(wrap);
    }
  }

  function floorRow(p, animate, i) {
    var r = document.createElement('div'); r.className = 'prow' + (animate ? ' anim-in' : ''); r._p = p; p._vi = p._vi || 0;
    if (animate && i < 12) r.style.animationDelay = (i * 0.04) + 's';
    var sw = '';
    if (p.variants.length > 1) {
      sw = '<div class="swatches swatches--col">' + p.variants.map(function (v, k) {
        return '<button type="button" class="sw' + (k === p._vi ? ' sel' : '') + '" data-v="' + k + '" title="' + esc(v.label) + '" aria-label="' + esc(v.label) + '"></button>';
      }).join('') + '</div>';
    } else sw = '<div class="sw-spacer"></div>';
    var v = p.variants[p._vi];
    r.innerHTML = sw +
      '<div class="prow-sample"><div class="img"><img class="sample" alt="' + esc(p.title) + '"></div><div class="prow-name">' + esc(p.title) + '</div><div class="prow-model">' + esc(v.label || v.model || '') + '</div></div>' +
      '<div class="prow-app"><img class="app" alt="Aplicação: ' + esc(p.title) + '"></div>';
    Array.prototype.forEach.call(r.querySelectorAll('.sw'), function (b) { b.style.backgroundImage = 'url(' + imgS(p.variants[+b.dataset.v].sample) + ')'; });
    lazy(r.querySelector('img.sample'), imgT(v.sample));
    if (v.app != null) lazy(r.querySelector('img.app'), imgG(v.app));
    return r;
  }
  function setRowVariant(r, k) {
    var p = r._p; p._vi = k; var v = p.variants[k];
    var s = r.querySelector('img.sample'), a = r.querySelector('img.app');
    crossfade(s, imgT(v.sample)); if (v.app != null) crossfade(a, imgG(v.app));
    r.querySelector('.prow-model').textContent = v.label || v.model || '';
    Array.prototype.forEach.call(r.querySelectorAll('.sw'), function (b) { b.classList.toggle('sel', +b.dataset.v === k); });
  }
  function crossfade(img, src) {
    if (!img) return;
    if (img.dataset.src) { img.dataset.src = src; return; }
    img.style.transition = 'opacity .18s'; img.style.opacity = '0';
    setTimeout(function () {
      var n = new Image(); n.onload = n.onerror = function () { img.src = src; img.style.opacity = '1'; }; n.src = src;
    }, reduceMQ.matches ? 0 : 160);
  }

  $('#gallery').addEventListener('click', function (e) {
    var sw = e.target.closest('.sw');
    if (sw) { setRowVariant(sw.closest('.prow'), +sw.dataset.v); return; }
    var c = e.target.closest('.card, .prow-sample, .prow-app');
    if (!c) return;
    var host = c.classList.contains('card') ? c : c.closest('.prow');
    openProduct(host._p, host);
  });

  /* ------------------------------------------------------------------
     6. Pesquisa
     ------------------------------------------------------------------ */
  var search = $('#search'), sInput = $('#search-input');
  function openSearch() {
    search.hidden = false; document.body.classList.add('searching');
    setTimeout(function () { sInput.focus(); }, 30);
    runSearch();
  }
  function closeSearch() { search.hidden = true; document.body.classList.remove('searching'); }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-search]')) openSearch();
    if (e.target.closest('[data-close-search]')) closeSearch();
  });
  var sTimer;
  sInput.addEventListener('input', function () { clearTimeout(sTimer); sTimer = setTimeout(runSearch, 120); });
  function runSearch() {
    var q = norm(sInput.value), box = $('#search-results'), info = $('#search-info');
    box.innerHTML = '';
    if (q.length < 2) { info.textContent = 'Digite pelo menos 2 letras. ' + products.length + ' produtos no catálogo.'; return; }
    var terms = q.split(/\s+/);
    var res = products.filter(function (p) { return terms.every(function (t) { return p.search.indexOf(t) >= 0; }); });
    res.sort(function (a, b) {
      var sa = norm(a.title).indexOf(q) >= 0 || norm(a.main.model) === q ? 0 : 1;
      var sb = norm(b.title).indexOf(q) >= 0 || norm(b.main.model) === q ? 0 : 1;
      return sa - sb;
    });
    info.textContent = res.length ? res.length + (res.length === 1 ? ' resultado' : ' resultados') : 'Nenhum produto encontrado.';
    var frag = document.createDocumentFragment();
    res.slice(0, 120).forEach(function (p) {
      var a = document.createElement('button'); a.type = 'button'; a.className = 'sres';
      a.innerHTML = '<div class="card-img"><img alt=""></div><div class="card-name">' + esc(p.title) + '</div>' +
        '<div class="sres-cat">' + esc(TOP_NAMES[p.top] + ' · ' + shortName(p.path[p.path.length - 1])) + (p.main.model ? ' · ' + esc(p.main.model) : '') + '</div>';
      a.querySelector('img').src = imgT(p.main.sample);
      a._p = p; frag.appendChild(a);
    });
    box.appendChild(frag);
  }
  $('#search-results').addEventListener('click', function (e) {
    var a = e.target.closest('.sres'); if (a) openProduct(a._p, a);
  });

  /* ------------------------------------------------------------------
     7. Página do produto
     ------------------------------------------------------------------ */
  var pd = $('#product'), cur = null, pickedEl = null, scrollY = 0;
  function openProduct(p, fromEl) {
    cur = { p: p, vi: p._vi || 0 };
    pickedEl = fromEl || null;
    if (pickedEl) pickedEl.classList.add('picked');
    var delay = reduceMQ.matches ? 0 : 170;
    setTimeout(function () {
      scrollY = window.scrollY;
      document.body.classList.add('blurred');
      setTimeout(function () {
        fillProduct();
        pd.hidden = false; pd.scrollTop = 0;
        document.body.classList.add('on-product');
        requestAnimationFrame(function () { requestAnimationFrame(function () { pd.classList.add('show'); }); });
        Belt.stop();
        if (location.hash.indexOf('produto/') < 0) {
          var b = location.hash.replace(/^#\/?/, '').replace(/\/?produto\/\d+$/, '');
          history.pushState({ produto: p.id }, '', '#/' + (b ? b + '/' : '') + 'produto/' + p.id);
        }
      }, reduceMQ.matches ? 60 : 260);
    }, delay);
  }
  function fillProduct() {
    var p = cur.p, v = p.variants[cur.vi], img = $('#pd-img');
    img.classList.remove('loaded');
    img.onload = function () { img.classList.add('loaded'); };
    img.src = imgG(v.sample); img.alt = p.title;
    if (img.complete) img.classList.add('loaded');
    $('#pd-cat').textContent = TOP_NAMES[p.top] + ' · ' + shortName(p.path[p.path.length - 1]);
    $('#pd-title').textContent = p.title;
    $('#pd-model').textContent = v.model ? 'Modelo ' + v.model : '';
    var specs = [];
    if (p.variants.length > 1) specs.push([p.colorCol === 'Nome (PT)' ? 'Cor' : 'Cor / textura', v.label]);
    specs = specs.concat(specsOf(v.f, v.header, p.variants.length > 1 ? [p.colorCol] : null));
    $('#pd-specs').innerHTML = specs.map(function (s) {
      var val = Array.isArray(s[1]) ? s[1].map(esc).join('<br>') : esc(s[1]);
      return s[0] ? '<dt>' + esc(s[0]) + '</dt><dd>' + val + '</dd>' : '<dd class="full">' + val + '</dd>';
    }).join('');
    var isFloor = p.top !== 'maquinas';
    $('#pd-apply').hidden = !(isFloor && v.app != null);
    var sw = $('#pd-swatches');
    if (isFloor && p.variants.length > 1) {
      sw.hidden = false;
      sw.innerHTML = p.variants.map(function (vv, k) {
        return '<button type="button" class="sw' + (k === cur.vi ? ' sel' : '') + '" data-v="' + k + '" title="' + esc(vv.label) + '" aria-label="' + esc(vv.label) + '" style="background-image:url(' + imgS(vv.sample) + ')"></button>';
      }).join('');
    } else { sw.hidden = true; sw.innerHTML = ''; }
  }
  $('#pd-swatches').addEventListener('click', function (e) {
    var b = e.target.closest('.sw'); if (!b || !cur) return;
    cur.vi = +b.dataset.v; cur.p._vi = cur.vi;
    var img = $('#pd-img'); img.classList.remove('loaded');
    setTimeout(fillProduct, reduceMQ.matches ? 0 : 180);
    // sincroniza a linha da galeria
    var rowsEl = document.querySelectorAll('.prow');
    for (var i = 0; i < rowsEl.length; i++) if (rowsEl[i]._p === cur.p) setRowVariant(rowsEl[i], cur.vi);
  });
  function closeProduct(fromPop) {
    if (pd.hidden) return;
    closeApply(true);
    pd.classList.remove('show');
    setTimeout(function () {
      pd.hidden = true;
      document.body.classList.remove('on-product');
      document.body.classList.remove('blurred');
      if (pickedEl) { pickedEl.classList.remove('picked'); pickedEl = null; }
      window.scrollTo(0, scrollY);
      if (state.top === null) Belt.start();
    }, reduceMQ.matches ? 120 : 380);
    if (!fromPop && location.hash.indexOf('produto/') >= 0) history.back();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-product]')) closeProduct(false);
    if (e.target.closest('[data-close-apply]')) closeApply(false);
  });

  /* Aplicar */
  var av = $('#apply-view');
  $('#pd-apply').addEventListener('click', function () {
    var v = cur.p.variants[cur.vi]; if (v.app == null) return;
    $('#apply-img').src = imgG(v.app); $('#apply-img').alt = 'Aplicação: ' + cur.p.title;
    pd.classList.add('applying');
    av.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { av.classList.add('show'); }); });
  });
  function closeApply(instant) {
    if (av.hidden) return;
    av.classList.remove('show'); pd.classList.remove('applying');
    setTimeout(function () { av.hidden = true; }, instant || reduceMQ.matches ? 0 : 800);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!av.hidden) closeApply(false);
    else if (!pd.hidden) closeProduct(false);
    else if (!search.hidden) closeSearch();
  });

  /* ------------------------------------------------------------------
     8. Rotas (#/, #/maquinas, #/pisos, #/revestimentos, .../produto/N)
     ------------------------------------------------------------------ */
  function route(isPop) {
    var h = location.hash.replace(/^#\/?/, '');
    var m = /^(.*?)(?:\/?produto\/(\d+))?$/.exec(h);
    var base = m[1].replace(/\/$/, ''), pid = m[2];
    if (!pid && !pd.hidden) closeProduct(true);
    var top = byTop[base] ? base : null;
    if (top !== state.top || isPop === 'init') {
      closeSearch();
      state.top = top; state.sel = [];
      $('#page-home').hidden = !!top; $('#page-cat').hidden = !top;
      if (top) { Belt.stop(); renderCatbar(); renderGallery(true); window.scrollTo(0, 0); document.title = 'ZHOU · ' + TOP_NAMES[top]; }
      else { Belt.start(); document.title = 'ZHOU · Catálogo'; }
    }
    if (pid && pd.hidden && products[+pid]) openProduct(products[+pid], null);
  }
  window.addEventListener('popstate', function () { route(true); });
  window.addEventListener('hashchange', function () { route(false); });
  route('init');
  window.ZHOU_DEBUG = { products: products, rows: rows };
})();
