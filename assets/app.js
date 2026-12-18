/* ZHOU — catálogo interativo.
   Lê a base de dados (dados/base.js, gerado a partir do .md) e o índice de imagens (dados/imagens.js). */
(function () {
  'use strict';
  var CFG = window.ZHOU_CONFIG || {};
  var MD = window.ZHOU_MD || '';
  var IMG = window.ZHOU_IMG || {};
  var CORES = window.ZHOU_CORES || { nomes: {}, produtos: {} };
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
  var rows = [], OCULTOS = {}, TITULOS = CFG.titulos || {};
  var CROM = CFG.cromadosSeparados || {}, CROM_UN = CFG.cromadoUnico || {}, CROM_IMG = {}, CROM_BASE = {};
  /* o cromado deixa de ser opção de cor nos produtos que viraram produto separado (ou que só existem cromados) */
  Object.keys(CROM).concat(Object.keys(CROM_UN)).forEach(function (k) {
    var c = CORES.produtos[k]; if (!c) return;
    c.cores.forEach(function (x) { if (x[0] === 'cromada') { CROM_IMG[k] = [x[1], x[2]]; CROM_BASE[k] = c.base; } });
    var rest = c.cores.filter(function (x) { return x[0] !== 'cromada'; });
    CORES.produtos[k] = rest.length ? { base: c.base, cores: rest } : undefined;
  });
  (CFG.produtosOcultos || []).forEach(function (k) { OCULTOS[k] = 1; });
  /* seção "# 6. Opções de compra" da base: pesos (e, depois, acabamentos e cor) por produto.
     Chave: 'm:' + Modelo, ou 'n:' + Nome (PT) quando o produto não tem código. */
  var OPC = {};
  (function () {
    var at = MD.search(/^# 6\.\s/m); if (at < 0) return;
    var head = null, headRaw = null, lines = MD.slice(at).split(/\r?\n/);
    for (var i = 1; i < lines.length; i++) {
      var ln = lines[i];
      if (/^# /.test(ln)) break;
      if (ln.indexOf('|') !== 0 || /^\|\s*-/.test(ln)) continue;
      var c = ln.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(function (x) { return x.trim(); });
      /* a seção pode ter várias tabelas: cada linha seguida de |---| é um cabeçalho novo */
      if (!head || /^\|\s*-/.test(lines[i + 1] || '')) { head = c.map(norm); headRaw = c; continue; }
      var o = {}; head.forEach(function (h, j) { o[h] = c[j] || ''; });
      var vazio = function (x) { return !x || /^[—\-\s]*$/.test(x); };
      var ac = vazio(o.acabamentos) || /^sem mudan/i.test(o.acabamentos) ? null : o.acabamentos.split(/\s*;\s*/);
      var reg = { pesos: vazio(o.pesos) ? null : o.pesos.split(/,\s+/), cor: vazio(o.cor) ? null : o.cor,
        /* dois acabamentos = dois produtos: o da foto original (com peso emborrachado) e o irmão inteiramente cromado */
        acabEmb: ac && ac.length === 2 ? ac.filter(function (x) { return /emborrach/i.test(x); })[0] : null,
        acabCrom: ac && ac.length === 2 ? ac.filter(function (x) { return !/emborrach/i.test(x); })[0] : null };
      /* outras colunas (ex.: Modelo de base, Medidas, Espessura, Enchimento, Granulometria) viram seletores obrigatórios */
      var ex = [];
      head.forEach(function (h, j) {
        if (/^(modelo|nome \(pt\)|pesos|acabamentos|cor|observacao)$/.test(h) || vazio(c[j])) return;
        ex.push([headRaw[j], c[j].split(/\s*;\s*/)]);
      });
      if (ex.length) reg.extras = ex;
      /* "CYTY-A1 a CYTY-A8": vale para toda a faixa de códigos */
      var fx = /^(.*?)(\d+)\s+a\s+(.*?)(\d+)$/.exec(o.modelo || '');
      if (fx && fx[1] === fx[3] && +fx[4] >= +fx[2] && +fx[4] - +fx[2] < 200) {
        for (var n = +fx[2]; n <= +fx[4]; n++) OPC['m:' + fx[1] + (fx[2].length > 1 ? ('000' + n).slice(-fx[2].length) : n)] = reg;
        continue;
      }
      OPC[/^s\/\s*c[oó]digo/i.test(o.modelo) ? 'n:' + o['nome (pt)'] : 'm:' + o.modelo] = reg;
    }
  })();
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
      if (OCULTOS[key]) continue;                  // repetido escondido (config.js produtosOcultos)
      var f = {}; header.forEach(function (hname, j) { f[hname] = cells[j] || ''; });
      if (TITULOS[key]) f['Nome (PT)'] = TITULOS[key]; // título corrigido (config.js titulos)
      var fx = (CFG.fichas || {})[key]; if (fx) Object.keys(fx).forEach(function (h) { f[h] = fx[h]; }); // ficha corrigida (config.js fichas)
      var opc = /^s\/\s*c[oó]digo/i.test(cells[0]) ? OPC['n:' + cells[1]] : OPC['m:' + cells[0]];
      /* produto que só existe cromado (config.js cromadoUnico): foto e título da versão cromada */
      if (CROM_UN[key] && CROM_IMG[key]) { f['Nome (PT)'] = CROM_UN[key]; im = [CROM_IMG[key]]; }
      rows.push({ key: key, path: p, header: header, f: f, img: im, opc: opc, acab: opc && opc.acabEmb });
      /* versão cromada como produto separado (config.js cromadosSeparados) */
      var crT = CROM[key], crC = crT && CROM_IMG[key];
      if (crC) {
        var fc = {}; Object.keys(f).forEach(function (h) { fc[h] = f[h]; }); fc['Nome (PT)'] = crT;
        rows.push({ key: key + '|cromado', path: p, header: header, f: fc, img: [crC], cromado: true, opc: opc, acab: opc && opc.acabCrom });
      }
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
      if (marks.length === 0 ? n <= 2 : (n > last - 3 && n <= last + 3 && n !== last) || (n === 1 && last >= 3)) { marks.push({ at: at, end: re.lastIndex }); last = n; }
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
    /* formato revisado da base (18/12): "● Rótulo: valor ● Rótulo: valor", um item por marcador */
    if (/^\s*●/.test(v)) return v.split('●').map(function (x) { return x.trim(); }).filter(Boolean);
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
      // valor solto que é só medida (ex.: "229X59X39CM") ganha o rótulo "Medidas"
      if (!row[0] && /^\d[\d.,]*\s*(mm|cm|m)?(\s*[x*×]\s*\d[\d.,]*\s*(mm|cm|m)?){1,2}$/i.test(part)) row[0] = 'Medidas';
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
      var v = f[h]; if (!v || /^\s*[—\-\/]\s*$/.test(v)) return;
      if (/^especifica/.test(nh)) out = out.concat(specLines(v));
      else out.push([h, v]);
    });
    var seen = {};
    return out.filter(function (r) { var k = r[0] + '|' + r[1]; if (seen[k]) return false; seen[k] = 1; return true; });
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
        key: r.key, model: modelOf(r.f), f: r.f, header: r.header,
        sample: r.img[0][0], sampleAsp: r.img[0][1], app: r.img[1] ? r.img[1][0] : null,
        pesos: r.opc && r.opc.pesos, acab: r.acab || null, corTxt: r.opc && r.opc.cor,
        extras: r.opc && r.opc.extras || null,
        /* fotos extras (dados/imagens.js, 3ª entrada em diante: [id, proporção, legenda]) */
        fotos: r.img.slice(2).map(function (x) { return { img: x[0], asp: x[1], cap: x[2] || '' }; })
      };
      if (g) {
        var gval = g.agruparPor ? r.f[g.agruparPor] : '';
        var gk = r.path.join('>') + '#' + gval;
        if (!groups[gk]) {
          groups[gk] = { top: top, path: r.path, title: g.titulo.replace('{grupo}', gval), variants: [], colorCol: g.corDe, groupCol: g.agruparPor };
          products.push(groups[gk]);
        }
        var lab = r.f[g.corDe] || r.f['Nome (PT)'] || '';
        lab = lab.replace(/^.*?\s[–-]\s/, '').replace(/^(SPC|Borracha)\s*\/\s*/, '');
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
      p.variants.forEach(function (v) { txt.push(v.model, v.label || '', v.acab || ''); v.header.forEach(function (h) { if (HIDE.indexOf(norm(h)) < 0) txt.push(v.f[h]); }); });
      p.search = norm(txt.join(' '));
      p.main = v0;
      /* variações de cor (dados/cores.js): a 1ª é a cor da foto original */
      var cc = CORES.produtos[v0.key];
      if (cc) {
        p.colors = [{ k: cc.base, name: CORES.nomes[cc.base] || cc.base, img: v0.sample, asp: v0.sampleAsp }].concat(cc.cores.map(function (c) {
          return { k: c[0], name: CORES.nomes[c[0]] || c[0], img: c[1], asp: c[2] };
        }));
        p._ci = 0;
        p.search += ' ' + norm(p.colors.map(function (c) { return c.name; }).join(' '));
      }
    });
  })();
  var COLORED = products.filter(function (p) { return p.colors; });
  /* par normal + cromado (produtos separados): o destaque do topo mostra os dois */
  var byKeyP = {}; products.forEach(function (p) { byKeyP[p.main.key] = p; });
  products.forEach(function (p) {
    var m = /^(.*)\|cromado$/.exec(p.main.key), o = m && byKeyP[m[1]];
    if (!o) return;
    var bk = CROM_BASE[m[1]] || 'champagne';
    o.ftPair = [{ k: bk, name: o.main.acab || CORES.nomes[bk] || bk, img: o.main.sample, prod: o }, { k: 'cromada', name: p.main.acab || CORES.nomes.cromada || 'Cromada', img: p.main.sample, prod: p }];
    p.ftPair = o.ftPair;
  });
  /* cores que o visitante pode escolher para o carrinho (todas as máquinas e equipamentos) */
  var TEXTURAS = window.ZHOU_TEXTURAS || {};
  function optsOf(p) {
    if (p._opts !== undefined) return p._opts;
    if (p.top !== 'maquinas') {
      /* pedras flexíveis: cores ou estampas do catálogo (quadradinho = recorte do catálogo) */
      var tx = p.variants.length === 1 && TEXTURAS[p.main.key];
      p._optKind = tx ? tx.tipo : null;
      p._opts = tx ? tx.op.map(function (o) { return { k: o[0], name: o[1], img: null, chip: imgS(o[2]) }; }) : null;
      return p._opts;
    }
    if (p.colors) return (p._opts = p.colors);
    if (/\|cromado$/.test(p.main.key)) return (p._opts = null);   // produto cromado: sem opção de cor
    if (p.main.corTxt) return (p._opts = null);                    // cor fixa em texto (base, seção 6: "Consultar opções de cores")
    var cc = CFG.coresCarrinho || {}, list = null, mdl = String(p.main.model || '').split(/\s/)[0];
    if (cc.porModelo && cc.porModelo[mdl]) list = cc.porModelo[mdl];
    if (!list && cc.porNome) for (var i = 0; i < cc.porNome.length; i++) if (p.title.indexOf(cc.porNome[i][0]) === 0) { list = cc.porNome[i][1]; break; }
    if (!list && cc.porCategoria) p.path.forEach(function (seg) { var n = secNum(seg); if (cc.porCategoria[n]) list = cc.porCategoria[n]; });
    list = list || cc.padrao || ['champagne', 'preta', 'vermelha', 'branca'];
    p._optAll = (cc.fotoComTodas || []).some(function (t) { return p.title.indexOf(t) === 0; });
    p._opts = list.length ? list.map(function (k) { return { k: k, name: CORES.nomes[k] || k, img: null }; }) : null;
    return p._opts;
  }
  function optLabel(p) { return p._optKind === 'estampa' ? 'Estampa' : 'Cor'; }
  function imgOf(p, ci) { if (!p.colors) return p.main.sample; return p.colors[ci == null ? (p._ci || 0) : ci].img; }
  function aspOf(p, ci) { if (!p.colors) return p.main.sampleAsp; return p.colors[ci == null ? (p._ci || 0) : ci].asp; }
  /* quadradinhos de cor das máquinas (cores lisas, não fotos) */
  function colorSw(p, ci, cls, inButton, list) {
    // dentro do card (que já é um botão) os quadradinhos são <span role=button>
    var tag = inButton ? 'span' : 'button', attr = inButton ? ' role="button" tabindex="0"' : ' type="button"';
    return '<' + (inButton ? 'span' : 'div') + ' class="swatches swatches--cor ' + (cls || '') + '">' + (list || p.colors).map(function (c, k) {
      return '<' + tag + attr + ' class="sw sw--cor ' + (c.chip ? 'sw--tx' : 'sw-' + c.k) + (k === ci ? ' sel' : '') + '" data-c="' + k + '" title="' + esc(c.name) + '" aria-label="' + (c.chip ? optLabel(p) : 'Cor') + ': ' + esc(c.name) + '"' + (c.chip ? ' style="background-image:url(' + c.chip + ')"' : '') + '></' + tag + '>';
    }).join('') + '</' + (inButton ? 'span' : 'div') + '>';
  }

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
    var el = $('#belt'), items = [], pool = [], poolPos = 0, last = -1, cpool = [], cpos = 0, count = 0;
    var speed = 38;               // px/s, da esquerda para a direita
    var offset = 0, vel = 0, hover = false, drag = null, running = false, lastT = 0, moved = 0;
    byTop.maquinas.forEach(function (p) { pool.push(p); });
    /* máquinas em outras cores entram a cada 4 posições, para o visitante ver que existem outras cores */
    COLORED.forEach(function (p) { p.colors.forEach(function (c, k) { if (k > 0) cpool.push({ p: p, ci: k }); }); });
    function shuffleArr(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } }
    function shuffle() {
      for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      if (pool[0] && pool[0].id === last && pool.length > 1) { var t2 = pool[0]; pool[0] = pool[1]; pool[1] = t2; }
      poolPos = 0;
    }
    function nextProduct() {
      count++;
      if (cpool.length && count % 4 === 2) {
        if (cpos >= cpool.length) { shuffleArr(cpool); cpos = 0; }
        var it = cpool[cpos++]; return { p: it.p, ci: it.ci };
      }
      if (poolPos >= pool.length) shuffle(); var p = pool[poolPos++]; last = p.id; return { p: p, ci: p.colors ? 0 : null };
    }
    function make(it) {
      var h = el.clientHeight, p = it.p;
      var d = document.createElement('div'); d.className = 'belt-item';
      var im = new Image(); im.src = imgT(imgOf(p, it.ci)); im.alt = p.title + (it.ci ? ' (' + p.colors[it.ci].name + ')' : ''); im.draggable = false; im.decoding = 'async';
      d.appendChild(im); d._p = p; d._ci = it.ci;
      el.appendChild(d);
      d._w = h * aspOf(p, it.ci) + 2 * itemPad();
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
          if (pt[i].classList && pt[i].classList.contains('belt-item')) { openProduct(pt[i]._p, pt[i], pt[i]._ci); break; }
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

  /* ------------------------------------------------------------------
     4b. Destaque de cores no topo de "Máquinas e acessórios"
     Um produto com variações de cor, as cores passando para o lado sozinhas, e uma frase ao lado.
     ------------------------------------------------------------------ */
  function featuredFor(md) {
    if (md) { for (var i = 0; i < md.list.length; i++) if ((md.list[i].colors && md.list[i].colors.length > 1) || md.list[i].ftPair) return md.list[i]; return null; }
    var want = norm(CFG.destaqueCores || '');
    for (var j = 0; j < COLORED.length; j++) if (want && norm(COLORED[j].main.model) === want) return COLORED[j];
    for (var k = 0; k < COLORED.length; k++) if (COLORED[k].colors.length > 2) return COLORED[k];
    return COLORED[0] || null;
  }
  var Feature = (function () {
    var el = $('#feature'), stage = $('#ft-stage'), p = null, cols = null, items = [], step = 0, n = 0, m = 0, timer = null, every = 3600, pausedUntil = 0;
    function relPos(rel) { return rel <= m - 3 ? -rel : m - rel; }   // 0 centro, -1 à esquerda (a próxima cor), +1 à direita (a anterior)
    function layout(instant) {
      var W = stage.clientWidth, gap = W * (mobileMQ.matches ? 0.62 : 0.5), reduce = reduceMQ.matches;
      items.forEach(function (d, i) {
        var rel = ((i - step) % m + m) % m, x = relPos(rel), ax = Math.abs(x);
        var jump = d._x != null && Math.abs(x - d._x) > 1.5;
        d.style.transition = (instant || jump) ? 'none' : '';
        if (reduce) { d.style.transform = 'translate(-50%,0)'; d.style.opacity = x === 0 ? '1' : '0'; }
        else {
          d.style.transform = 'translate(calc(-50% + ' + (x * gap).toFixed(1) + 'px),0) scale(' + (x === 0 ? 1 : 0.62) + ')';
          d.style.opacity = x === 0 ? '1' : ax === 1 ? '0.28' : '0';
          d.style.filter = x === 0 ? 'none' : 'blur(' + (ax === 1 ? 3 : 6) + 'px)';
        }
        d.classList.toggle('on', x === 0);
        d._x = x;
      });
      var ci = ((step % n) + n) % n;
      $('#ft-color').textContent = cols[ci].name;
      Array.prototype.forEach.call(el.querySelectorAll('.sw'), function (b) { b.classList.toggle('sel', +b.dataset.c === ci); });
    }
    function tick() {
      if (!p || el.hidden || document.hidden || Date.now() < pausedUntil) return;
      if (/\b(on-product|filtering|searching)\b/.test(document.body.className)) return;
      step++; layout(false);
    }
    function go(ci) {
      var cur = ((step % n) + n) % n, d = (ci - cur + n) % n;
      step += d; layout(false); pausedUntil = Date.now() + 9000;
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.sw'); if (b) { go(+b.dataset.c); return; }
      var it = e.target.closest('.ft-item.on'), ci = ((step % n) + n) % n;
      if (it && p) { if (cols[ci].prod) openProduct(cols[ci].prod, null); else openProduct(p, null, ci); }
    });
    window.addEventListener('resize', function () { if (p) layout(true); });
    return {
      show: function (prod, md) {
        clearInterval(timer); timer = null;
        if (!prod) { el.hidden = true; p = null; return; }
        p = prod; cols = p.ftPair || p.colors; n = cols.length; m = Math.max(4, n * 2); step = 0;
        var chrome = !!p.ftPair;
        $('#ft-title').innerHTML = '<span class="ln">Opções que combinam</span><br><span class="ln">com a sua academia</span>';
        $('#ft-text').textContent = chrome
          ? (p.ftPair[0].prod.main.acab
            ? 'Halteres e barras com peso ZHOU têm duas versões: cromada com peso emborrachado e inteiramente cromada, cada uma como produto próprio no catálogo. Escolha o acabamento que combina com o seu espaço.'
            : 'Barras, halteres e anilhas ZHOU também têm versão cromada, cada uma como produto próprio no catálogo. Escolha o acabamento que combina com o seu espaço.')
          : (md ? 'Todas as máquinas do ' + (md.code ? 'modelo ' + md.code : 'tipo ' + md.name.toLowerCase()) + ' saem' : 'Toda a linha ZHOU sai') +
            ' em ' + cols.map(function (c) { return c.name.toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' ou $1') +
            '. Esta é só uma delas.';
        $('#ft-name').textContent = (p.ftPair ? p.ftPair[0].prod.title : p.title) + (p.main.model ? ' · ' + p.main.model : '');
        $('#ft-sw').innerHTML = colorSw(p, 0, 'swatches--ft', false, cols);
        stage.innerHTML = '';
        items = [];
        for (var i = 0; i < m; i++) {
          var d = document.createElement('div'); d.className = 'ft-item';
          var im = new Image(); im.src = imgG(cols[i % n].img); im.alt = p.title + ' (' + cols[i % n].name + ')'; im.draggable = false;
          d.appendChild(im); stage.appendChild(d); items.push(d);
        }
        el.hidden = false; el.classList.toggle('ft--slow', !!md);
        every = md ? 5200 : 3600;
        layout(true);
        timer = setInterval(tick, every);
      },
      sync: function (prod) { if (p && prod === p && !p.ftPair && !el.hidden) go(prod._ci || 0); }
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
  var state = { top: null, f: null };   // f = filtro ativo: { m: chave do modelo, path: [subcategorias] }

  /* Modelo de cada produto = sigla do código (HAI01 → HAI, SCC-N1 → SCC, A189-51 → A).
     Sem código (ou código só com números): agrupa pelo tipo de produto. */
  function typeOf(p) {
    if (p.top === 'maquinas' && /^1\.3\b/.test(p.cats[0]) && p.cats[1]) return shortName(p.cats[1]);
    return shortName(p.cats[0] || '');
  }
  var MODELS = { maquinas: [], pisos: [], revestimentos: [] };
  (function buildModels() {
    var idx = {};
    products.forEach(function (p) {
      var m = /^([A-Za-z]+)/.exec(p.main.model || ''), key, name, code;
      if (m) { code = m[1].toUpperCase(); key = 'm:' + code; name = code; }
      else { code = ''; name = typeOf(p); key = 't:' + name; }
      p.mkey = key;
      var k = p.top + '|' + key;
      if (!idx[k]) { idx[k] = { key: key, code: code, name: name, list: [], types: {} }; MODELS[p.top].push(idx[k]); }
      idx[k].list.push(p);
      var t = typeOf(p); idx[k].types[t] = (idx[k].types[t] || 0) + 1;
    });
    Object.keys(MODELS).forEach(function (top) {
      MODELS[top].forEach(function (md) {
        var ts = Object.keys(md.types).sort(function (a, b) { return md.types[b] - md.types[a]; });
        md.type = ts[0]; md.typeList = ts;
        md.tree = tree(md.list);
      });
    });
  })();
  function findModel(key) { var l = MODELS[state.top] || []; for (var i = 0; i < l.length; i++) if (l[i].key === key) return l[i]; return null; }

  function currentList() {
    var f = state.f;
    return byTop[state.top].filter(function (p) {
      if (!f) return true;
      if (p.mkey !== f.m) return false;
      for (var i = 0; i < f.path.length; i++) if (p.cats[i] !== f.path[i]) return false;
      return true;
    });
  }

  /* ---------- Página de filtro ---------- */
  var fl = $('#filter'), flBody = $('#filter-body'), flStep = null;
  function openFilter() {
    fl.hidden = false; document.body.classList.add('filtering');
    if (state.f) showModel(findModel(state.f.m), true); else showModels();
    fl.scrollTop = 0;
  }
  function closeFilter() { if (fl.hidden) return; fl.hidden = true; document.body.classList.remove('filtering'); }
  function stagger(el, i) { el.classList.add('fl-in'); el.style.animationDelay = (reduceMQ.matches ? 0 : Math.min(i, 40) * 0.035) + 's'; }
  function countTxt(n) { return n + (n === 1 ? ' produto' : ' produtos'); }

  // Nível 1: modelos, agrupados pelo tipo de produto predominante (sem código vão no fim)
  function showModels() {
    flStep = 'models';
    $('#filter-back').hidden = true;
    $('#filter-title').textContent = 'Filtrar ' + TOP_NAMES[state.top].toLowerCase();
    $('#filter-sub').textContent = 'Escolha o modelo';
    flBody.innerHTML = ''; flBody.className = 'filter-body filter-body--models';
    var secs = [], secIdx = {}, noCode = [];
    function sec(name) { if (!secIdx[name]) { secIdx[name] = { name: name, items: [] }; secs.push(secIdx[name]); } return secIdx[name]; }
    MODELS[state.top].forEach(function (md) {
      if (!md.code) { noCode.push(md); return; }
      sec(md.type).items.push(md);
    });
    /* produtos sem código entram na seção do mesmo tipo (ou na indicada em config.js), pelo nome do produto */
    var dest = CFG.secaoSemCodigo || {};
    noCode.forEach(function (md) { md.noCodeSec = secIdx[md.type] ? md.type : (dest[md.type] && secIdx[dest[md.type]] ? dest[md.type] : md.type); sec(md.noCodeSec); });
    secs.forEach(function (s) { s.items.sort(function (a, b) { return a.code < b.code ? -1 : 1; }); });
    noCode.forEach(function (md) { secIdx[md.noCodeSec].items.push(md); });
    secs.forEach(function (s) { s.n = s.items.reduce(function (a, m) { return a + m.list.length; }, 0); });
    secs.sort(function (a, b) { return b.n - a.n; });
    var i = 0;
    var all = document.createElement('button'); all.type = 'button'; all.className = 'fl-all' + (!state.f ? ' sel' : '');
    all.innerHTML = '<span>Ver todos</span><small>' + countTxt(byTop[state.top].length) + '</small>';
    all.dataset.act = 'all'; stagger(all, i++); flBody.appendChild(all);
    secs.forEach(function (s) {
      var sec = document.createElement('section'); sec.className = 'fl-sec';
      var h = document.createElement('h3'); h.className = 'fl-sec-title'; h.textContent = s.name; stagger(h, i++); sec.appendChild(h);
      var grid = document.createElement('div'); grid.className = 'fl-models';
      s.items.forEach(function (md) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'fl-model' + (md.code ? '' : ' fl-model--name') + (state.f && state.f.m === md.key ? ' sel' : '');
        b.dataset.m = md.key;
        b.innerHTML = '<span class="fl-thumb"><img alt=""></span><span class="fl-mtext"><strong>' + esc(md.name) + '</strong><small>' + countTxt(md.list.length) + '</small></span>' +
          '<svg class="fl-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
        b.querySelector('img').src = imgT(md.list[0].main.sample);
        stagger(b, i++); grid.appendChild(b);
      });
      sec.appendChild(grid); flBody.appendChild(sec);
    });
  }

  // Nível 2: dentro do modelo → "Todos" + subcategorias (pula níveis com uma opção só)
  function showModel(md, keep) {
    if (!md) return showModels();
    flStep = md.key;
    $('#filter-back').hidden = false;
    $('#filter-title').textContent = md.code ? 'Modelo ' + md.code : md.name;
    $('#filter-sub').textContent = countTxt(md.list.length) + ' · escolha o que quer ver';
    flBody.innerHTML = ''; flBody.className = 'filter-body filter-body--sub';
    var cur = keep && state.f && state.f.m === md.key ? state.f.path.join('>') : null;
    var i = 0;
    function opt(cls, label, n, path) {
      var b = document.createElement('button'); b.type = 'button'; b.className = cls + (cur === path.join('>') ? ' sel' : '');
      b.dataset.path = JSON.stringify(path);
      b.innerHTML = '<span>' + esc(label) + '</span><small>' + n + '</small>';
      stagger(b, i++); return b;
    }
    function countIn(node) { return md.list.filter(function (p) { return p.cats.indexOf(node.name) >= 0; }).length; }
    function down(node, path) { while (node.children.length === 1 && node.children[0].children.length) { node = node.children[0]; path = path.concat([node.name]); } return { node: node, path: path }; }
    var hero = document.createElement('div'); hero.className = 'fl-hero';
    var img = document.createElement('img'); img.alt = ''; img.src = imgT(md.list[0].main.sample); hero.appendChild(img);
    stagger(hero, i++); flBody.appendChild(hero);
    var col = document.createElement('div'); col.className = 'fl-opts'; flBody.appendChild(col);
    col.appendChild(opt('fl-opt fl-opt--all', 'Todos', md.list.length, []));
    var r = down(md.tree, []);
    var tops = r.node.children.length ? r.node.children : [];
    tops.forEach(function (n1) {
      var p1 = r.path.concat([n1.name]);
      var grp = document.createElement('div'); grp.className = 'fl-group';
      grp.appendChild(opt('fl-opt fl-opt--head', shortName(n1.name), countIn(n1), p1));
      var d = down(n1, p1);
      if (d.node.children.length) {
        var chips = document.createElement('div'); chips.className = 'fl-chips';
        d.node.children.forEach(function (n2) {
          var p2 = d.path.concat([n2.name]);
          if (n2.children.length > 1) {
            var sub = document.createElement('div'); sub.className = 'fl-subgroup';
            sub.appendChild(opt('fl-opt fl-opt--sub', shortName(n2.name), countIn(n2), p2));
            var c3 = document.createElement('div'); c3.className = 'fl-chips';
            n2.children.forEach(function (n3) { c3.appendChild(opt('fl-chip', shortName(n3.name), countIn(n3), p2.concat([n3.name]))); });
            sub.appendChild(c3); chips.appendChild(sub);
          } else chips.appendChild(opt('fl-chip', shortName(n2.name), countIn(n2), p2));
        });
        grp.appendChild(chips);
      }
      col.appendChild(grp);
    });
  }
  function applyFilter(f) {
    state.f = f; closeFilter(); renderGallery(true);
    var g = $('#page-cat'); window.scrollTo(0, 0);
  }
  flBody.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'all') return applyFilter(null);
    if (b.dataset.m) return showModel(findModel(b.dataset.m), true);
    if (b.dataset.path) return applyFilter({ m: flStep, path: JSON.parse(b.dataset.path) });
  });
  $('#filter-back').addEventListener('click', showModels);
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-filter]')) openFilter();
    if (e.target.closest('[data-close-filter]')) closeFilter();
    if (e.target.closest('[data-clear-filter]')) applyFilter(null);
  });

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (en.isIntersecting) { var t = en.target; if (t.dataset.src) { t.src = t.dataset.src; delete t.dataset.src; } io.unobserve(t); }
    });
  }, { rootMargin: '600px 0px' }) : null;
  function lazy(img, src) { if (io) { img.dataset.src = src; io.observe(img); } else img.src = src; }

  function renderGallery(animate) {
    var list = currentList(), g = $('#gallery');
    g.innerHTML = '';
    var f = state.f, md = f ? findModel(f.m) : null, label = TOP_NAMES[state.top];
    if (md) label = (md.code ? 'Modelo ' + md.code : md.name) + (f.path.length ? ' · ' + shortName(f.path[f.path.length - 1]) : '');
    $('#cat-title').textContent = label;
    $('#filter-clear').hidden = !md;
    $('#filter-btn').classList.toggle('on', !!md);
    $('#count').innerHTML = list.length + '<small>' + (list.length === 1 ? 'produto' : 'produtos') + '</small>';
    Feature.show(state.top === 'maquinas' ? featuredFor(md) : null, md);
    if (state.top === 'maquinas') {
      var grid = document.createElement('div'); grid.className = 'grid';
      list.forEach(function (p, i) {
        var a = document.createElement('button'); a.type = 'button'; a.className = 'card' + (animate ? ' anim-in' : '');
        if (animate && i < 40) a.style.animationDelay = (i * 0.018) + 's';
        a.innerHTML = '<div class="card-img"><img alt="' + esc(p.title) + '"></div><div class="card-name">' + esc(p.title) + '</div>' +
          (p.colors ? colorSw(p, p._ci || 0, 'swatches--card', true) : '');
        lazy(a.querySelector('img'), imgT(imgOf(p)));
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
      '<div class="prow-app"><img class="app" alt="Aplicação: ' + esc(p.title) + '">' + (v.fotos && v.fotos.length ?
        '<div class="ph ph--row"><button type="button" class="ph-nav ph-prev" data-rph="-1" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button type="button" class="ph-nav ph-next" data-rph="1" aria-label="Próxima foto"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' +
        '<p class="ph-cap">Aplicação</p><div class="ph-dots">' + [0].concat(v.fotos).map(function (f, k) { return '<span class="' + (k ? '' : 'on') + '"></span>'; }).join('') + '</div></div>' : '') + '</div>';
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

  function setCardColor(card, k) {
    var p = card._p; p._ci = k;
    crossfade(card.querySelector('.card-img img'), imgT(imgOf(p)));
    Array.prototype.forEach.call(card.querySelectorAll('.sw'), function (b) { b.classList.toggle('sel', +b.dataset.c === k); });
  }
  function syncCards(p) {
    Array.prototype.forEach.call(document.querySelectorAll('#gallery .card'), function (c) { if (c._p === p) setCardColor(c, p._ci || 0); });
  }
  $('#gallery').addEventListener('keydown', function (e) {
    var sw = e.target.closest('.sw'); if (!sw || sw.dataset.c == null || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); e.stopPropagation(); setCardColor(sw.closest('.card'), +sw.dataset.c);
  });
  $('#gallery').addEventListener('click', function (e) {
    var sw = e.target.closest('.sw');
    if (sw && sw.dataset.c != null) { setCardColor(sw.closest('.card'), +sw.dataset.c); return; }
    if (sw) { setRowVariant(sw.closest('.prow'), +sw.dataset.v); return; }
    var rb = e.target.closest('[data-rph]');
    if (rb) {   // fotos extras na área da aplicação (ex.: enchimentos da grama sintética)
      var row = rb.closest('.prow'), vv = row._p.variants[row._p._vi || 0], list = [{ img: vv.app, cap: 'Aplicação' }].concat(vv.fotos), n = list.length;
      row._ph = ((row._ph || 0) + (+rb.dataset.rph) + n) % n;
      var ai = row.querySelector('img.app'); ai.classList.toggle('app--foto', row._ph > 0); crossfade(ai, imgG(list[row._ph].img));
      row.querySelector('.ph-cap').textContent = list[row._ph].cap;
      Array.prototype.forEach.call(row.querySelectorAll('.ph-dots span'), function (d, k) { d.classList.toggle('on', k === row._ph); });
      return;
    }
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
    info.textContent = res.length ? res.length + (res.length === 1 ? ' resultado' : ' resultados') + (res.length > 120 ? ' · mostrando os 120 primeiros, refine a busca' : '') : 'Nenhum produto encontrado.';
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
  var pd = $('#product'), cur = null, pickedEl = null, scrollY = 0, inAppNav = false, closingUntil = 0;
  function openProduct(p, fromEl, ci) {
    if (p.colors && ci != null) p._ci = ci;
    if (!p.colors) p._ci = 0;
    cur = { p: p, vi: p._vi || 0, q: 1, w: null, x: {}, ph: 0 };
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
          history.pushState({ produto: p.id }, '', '#/' + (b ? b + '/' : '') + 'produto/' + p.id); inAppNav = true;
        }
      }, reduceMQ.matches ? 60 : 260);
    }, delay);
  }
  function fillProduct() {
    var p = cur.p, v = p.variants[cur.vi], img = $('#pd-img');
    img.classList.remove('loaded');
    img.onload = function () { img.classList.add('loaded'); };
    /* fotos extras (ex.: grama sintética → os dois enchimentos): setas para passar */
    var fotos = v.fotos && v.fotos.length ? [{ img: v.sample, cap: '' }].concat(v.fotos) : null;
    if (!fotos) cur.ph = 0; else cur.ph = Math.min(cur.ph || 0, fotos.length - 1);
    img.src = imgG(fotos ? fotos[cur.ph].img : p.colors ? imgOf(p) : v.sample); img.alt = p.title + (fotos && fotos[cur.ph].cap ? ' – ' + fotos[cur.ph].cap : '');
    if (img.complete) img.classList.add('loaded');
    var ph = $('#pd-photos');
    if (!ph) { ph = document.createElement('div'); ph.id = 'pd-photos'; ph.className = 'ph'; img.parentNode.appendChild(ph); }
    ph.hidden = !fotos;
    ph.innerHTML = fotos ? '<button type="button" class="ph-nav ph-prev" data-ph="-1" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button type="button" class="ph-nav ph-next" data-ph="1" aria-label="Próxima foto"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<p class="ph-cap">' + esc(fotos[cur.ph].cap || 'Amostra') + '</p><div class="ph-dots">' + fotos.map(function (f, k) { return '<span class="' + (k === cur.ph ? 'on' : '') + '"></span>'; }).join('') + '</div>' : '';
    $('#pd-cat').textContent = TOP_NAMES[p.top] + ' · ' + shortName(p.path[p.path.length - 1]);
    $('#pd-title').textContent = p.title;
    $('#pd-model').textContent = v.model ? 'Modelo ' + v.model : '';
    var mdl = null; (MODELS[p.top] || []).forEach(function (x) { if (x.key === p.mkey) mdl = x; });
    var more = $('#pd-more');
    if (mdl && mdl.list.length > 1) {
      more.hidden = false;
      more.innerHTML = '<span>' + esc(mdl.code ? 'Ver todos do modelo ' + mdl.code : 'Ver mais: ' + mdl.name) + ' (' + mdl.list.length + ')</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    } else { more.hidden = true; more.innerHTML = ''; }
    var specs = [];
    if (p.variants.length > 1) specs.push([p.colorCol === 'Nome (PT)' ? 'Cor' : 'Cor / textura', v.label]);
    var opts = optsOf(p), oi = opts ? Math.min(p._ci || 0, opts.length - 1) : 0;
    if (v.acab) specs.push(['Acabamento', v.acab]);
    if (opts) specs.push([optLabel(p), opts[oi].name]);
    else if (v.corTxt) specs.push(['Cor', v.corTxt]);
    specs = specs.concat(specsOf(v.f, v.header, p.variants.length > 1 ? [p.colorCol] : null));
    $('#pd-specs').innerHTML = specs.map(function (s) {
      var val = Array.isArray(s[1]) ? s[1].map(esc).join('<br>') : esc(s[1]);
      return s[0] ? '<dt>' + esc(s[0]) + '</dt><dd>' + val + '</dd>' : '<dd class="full">' + val + '</dd>';
    }).join('');
    var isFloor = p.top !== 'maquinas';
    var sw = $('#pd-swatches');
    if (isFloor && p.variants.length > 1) {
      sw.hidden = false;
      sw.innerHTML = p.variants.map(function (vv, k) {
        return '<button type="button" class="sw' + (k === cur.vi ? ' sel' : '') + '" data-v="' + k + '" title="' + esc(vv.label) + '" aria-label="' + esc(vv.label) + '" style="background-image:url(' + imgS(vv.sample) + ')"></button>';
      }).join('');
    } else if (opts) {
      sw.hidden = false;
      var note = p._optKind ? '<p class="sw-note">' + opts.length + (p._optKind === 'estampa' ? ' estampas' : ' opções') + ', as mesmas da foto.</p>' :
        p._optAll ? '<p class="sw-note">' + opts.length + ' cores, as mesmas da foto.</p>' :
        !p.colors && oi > 0 ? '<p class="sw-note">A foto mostra a cor ' + esc(opts[0].name.toLowerCase()) + '. O produto é fabricado na cor escolhida.</p>' : '';
      sw.innerHTML = colorSw(p, oi, 'swatches--pd' + (p._optKind ? ' swatches--tx' + (opts.length > 30 ? ' swatches--many' : '') : ''), false, opts) + '<p class="sw-name">' + esc(opts[oi].name) + '</p>' + note;
    } else { sw.hidden = true; sw.innerHTML = ''; }
    fillOrder();
  }
  /* pedido: quantidade (máquinas) ou aviso (pisos/revestimentos) + botão do carrinho */
  function fillOrder() {
    var p = cur.p, box = $('#pd-order'), isFloor = p.top !== 'maquinas';
    var qty = isFloor ? '<p class="order-note">Quantidade a definir com o responsável</p>' :
      '<div class="qty" data-qty><span class="qty-label">Quantidade</span><button type="button" class="qty-btn" data-step="-1" aria-label="Diminuir">−</button>' +
      '<input class="qty-input" type="number" inputmode="numeric" min="1" max="999" value="' + (cur.q || 1) + '" aria-label="Quantidade"><button type="button" class="qty-btn" data-step="1" aria-label="Aumentar">+</button></div>';
    var ps = p.variants[cur.vi].pesos;
    if (ps && ps.indexOf(cur.w) < 0) cur.w = null;
    var peso = ps ? '<label class="wsel" data-wsel><span class="qty-label">Peso</span><span class="wsel-box"><select class="wsel-input" id="pd-peso" aria-label="Peso">' +
      '<option value=""' + (cur.w ? '' : ' selected') + ' disabled>Escolha</option>' +
      ps.map(function (w) { return '<option' + (w === cur.w ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join('') + '</select></span></label>' : '';
    /* outras opções de compra da seção 6 (pisos de borracha: base, medidas, espessura; grama: enchimento, granulometria) */
    var xs = p.variants[cur.vi].extras || [];
    cur.x = cur.x || {};
    var extra = xs.map(function (o, j) {
      if (o[1].indexOf(cur.x[o[0]]) < 0) delete cur.x[o[0]];
      return '<label class="wsel" data-wsel data-x="' + j + '"><span class="qty-label">' + esc(o[0]) + '</span><span class="wsel-box"><select class="wsel-input" aria-label="' + esc(o[0]) + '">' +
        '<option value=""' + (cur.x[o[0]] ? '' : ' selected') + ' disabled>Escolha</option>' +
        o[1].map(function (w) { return '<option' + (w === cur.x[o[0]] ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join('') + '</select></span></label>';
    }).join('');
    box.innerHTML = peso + extra + qty + '<button type="button" class="add-btn" id="pd-add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg><span>Adicionar ao carrinho</span></button>';
  }
  function qtyStep(wrap, d) {
    var inp = wrap.querySelector('.qty-input'), v = Math.max(1, Math.min(999, (parseInt(inp.value, 10) || 1) + d));
    inp.value = v; return v;
  }
  $('#pd-order').addEventListener('click', function (e) {
    var st = e.target.closest('.qty-btn');
    if (st) { cur.q = qtyStep(st.closest('[data-qty]'), +st.dataset.step); return; }
    var add = e.target.closest('#pd-add'); if (!add || !cur) return;
    var p = cur.p, v = p.variants[cur.vi], opts = optsOf(p), inp = $('#pd-order .qty-input');
    var q = inp ? Math.max(1, Math.min(999, parseInt(inp.value, 10) || 1)) : null;
    if (v.pesos && !cur.w) {
      var ws = $('#pd-order [data-wsel]'); ws.classList.remove('need'); void ws.offsetWidth; ws.classList.add('need');
      $('#pd-peso').focus();
      var t = $('#toast'); if (t) { t.textContent = 'Escolha o peso antes de adicionar ao carrinho.'; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200); }
      return;
    }
    var faltando = null;
    (v.extras || []).forEach(function (o, j) { if (!faltando && !cur.x[o[0]]) faltando = j; });
    if (faltando != null) {
      var xl = $('#pd-order [data-x="' + faltando + '"]'); xl.classList.remove('need'); void xl.offsetWidth; xl.classList.add('need');
      xl.querySelector('select').focus();
      var t2 = $('#toast'); if (t2) { t2.textContent = 'Escolha ' + v.extras[faltando][0].toLowerCase() + ' antes de adicionar ao carrinho.'; t2.classList.add('show'); clearTimeout(t2._h); t2._h = setTimeout(function () { t2.classList.remove('show'); }, 3200); }
      return;
    }
    var xo = null;
    if (v.extras) { xo = {}; v.extras.forEach(function (o) { xo[o[0]] = cur.x[o[0]]; }); }
    Cart.add({ k: v.key, c: opts ? opts[Math.min(p._ci || 0, opts.length - 1)].k : null, q: q, w: v.pesos ? cur.w : null, x: xo });
    add.classList.add('done'); add.querySelector('span').textContent = 'Adicionado ao carrinho';
    setTimeout(function () { add.classList.remove('done'); add.querySelector('span').textContent = 'Adicionar ao carrinho'; }, 1800);
  });
  $('#pd-order').addEventListener('change', function (e) {
    if (e.target.classList.contains('qty-input')) { cur.q = qtyStep(e.target.closest('[data-qty]'), 0); }
    if (e.target.id === 'pd-peso') { cur.w = e.target.value || null; e.target.closest('[data-wsel]').classList.remove('need'); }
    var xl = e.target.closest('[data-x]');
    if (xl && cur) { var o = cur.p.variants[cur.vi].extras[+xl.dataset.x]; cur.x[o[0]] = e.target.value || undefined; xl.classList.remove('need'); }
  });
  $('#pd-swatches').addEventListener('click', function (e) {
    var b = e.target.closest('.sw'); if (!b || !cur) return;
    if (b.dataset.c != null) {
      cur.p._ci = +b.dataset.c;
      if (!cur.p.colors) { fillProduct(); return; }   // sem foto da cor: só troca o nome
      $('#pd-img').classList.remove('loaded');
      setTimeout(fillProduct, reduceMQ.matches ? 0 : 180);
      syncCards(cur.p); Feature.sync(cur.p);
      return;
    }
    cur.vi = +b.dataset.v; cur.p._vi = cur.vi;
    var img = $('#pd-img'); img.classList.remove('loaded');
    setTimeout(fillProduct, reduceMQ.matches ? 0 : 180);
    // sincroniza a linha da galeria
    var rowsEl = document.querySelectorAll('.prow');
    for (var i = 0; i < rowsEl.length; i++) if (rowsEl[i]._p === cur.p) setRowVariant(rowsEl[i], cur.vi);
  });
  $('#product').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ph]'); if (!b || !cur) return;
    var v = cur.p.variants[cur.vi], n = (v.fotos || []).length + 1;
    cur.ph = ((cur.ph || 0) + (+b.dataset.ph) + n) % n;
    $('#pd-img').classList.remove('loaded'); setTimeout(fillProduct, reduceMQ.matches ? 0 : 140);
  });
  (function () {   // deslizar o dedo na foto do produto
    var x0 = null, box = $('#pd-img').parentNode;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null || !cur) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      var v = cur.p.variants[cur.vi]; if (!v.fotos || !v.fotos.length || Math.abs(dx) < 40) return;
      var n = v.fotos.length + 1; cur.ph = ((cur.ph || 0) + (dx < 0 ? 1 : -1) + n) % n;
      $('#pd-img').classList.remove('loaded'); setTimeout(fillProduct, reduceMQ.matches ? 0 : 140);
    }, { passive: true });
  })();
  /* botão "Ver todos do modelo": fecha o produto e abre a categoria já filtrada pelo modelo dele */
  $('#pd-more').addEventListener('click', function () {
    if (!cur) return;
    var p = cur.p;
    scrollY = 0;
    history.replaceState(null, '', '#/' + p.top);
    route(false);
    applyFilter({ m: p.mkey, path: [] });
  });
  function closeProduct(fromPop) {
    if (pd.hidden) return;
    pd.classList.remove('show');
    setTimeout(function () {
      pd.hidden = true;
      document.body.classList.remove('on-product');
      document.body.classList.remove('blurred');
      if (pickedEl) { pickedEl.classList.remove('picked'); pickedEl = null; }
      window.scrollTo(0, scrollY);
      if (state.top === null) Belt.start();
    }, reduceMQ.matches ? 120 : 380);
    if (!fromPop && location.hash.indexOf('produto/') >= 0) {
      if (inAppNav) history.back();
      else history.replaceState(null, '', location.hash.replace(/\/?produto\/\d+$/, '') || '#/');
    }
    closingUntil = Date.now() + 420;
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-product]')) closeProduct(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (Cart.isOpen()) Cart.close();
    else if (!pd.hidden) closeProduct(false);
    else if (!search.hidden) closeSearch();
    else if (!fl.hidden) { if (flStep !== 'models') showModels(); else closeFilter(); }
  });

  /* ------------------------------------------------------------------
     7b. Carrinho (fica salvo no navegador) e PDF
     ------------------------------------------------------------------ */
  var Cart = (function () {
    var KEY = 'zhou-carrinho', items = [], VK = {};
    products.forEach(function (p) { p.variants.forEach(function (v, vi) { VK[v.key] = { p: p, vi: vi }; }); });
    try { items = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (it) { return it && VK[it.k]; }); } catch (e) { items = []; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
    function info(it) {
      var r = VK[it.k], p = r.p, v = p.variants[r.vi], opts = optsOf(p), ci = 0, color = '';
      if (opts) { for (var i = 0; i < opts.length; i++) if (opts[i].k === it.c) ci = i; color = opts[ci].name; }
      else if (p.variants.length > 1) color = v.label;
      else if (v.corTxt) color = v.corTxt;
      var img = p.colors ? p.colors[ci].img : v.sample;
      return { p: p, v: v, vi: r.vi, ci: ci, color: color, img: img, peso: v.pesos && it.w ? it.w : '', acab: v.acab || '',
        extras: (v.extras || []).filter(function (o) { return it.x && it.x[o[0]]; }).map(function (o) { return [o[0], it.x[o[0]]]; }), floor: p.top !== 'maquinas', clabel: p._optKind ? optLabel(p) : p.top !== 'maquinas' ? 'Cor / textura' : 'Cor' };
    }
    /* botões do carrinho nas faixas de topo (todas as páginas) */
    var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>';
    [['#page-home', 'cart-btn--home'], ['#page-cat .topbar', 'cart-btn--bar'], ['#product .topbar', 'cart-btn--bar']].forEach(function (t) {
      var host = $(t[0]); if (!host) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cart-btn ' + t[1]; b.setAttribute('data-open-cart', '');
      b.setAttribute('aria-label', 'Abrir carrinho'); b.innerHTML = ICON + '<span class="cart-count" hidden></span>';
      host.appendChild(b);
    });
    var el = document.createElement('div'); el.className = 'cart'; el.id = 'cart'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Carrinho');
    el.innerHTML = '<div class="cart-scrim" data-close-cart></div><aside class="cart-panel">' +
      '<header class="cart-head"><h2>Carrinho</h2><p class="cart-sub" id="cart-sub"></p>' +
      '<button class="close-btn close-btn--dark" type="button" aria-label="Fechar carrinho" data-close-cart><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>' +
      '<div class="cart-list" id="cart-list"></div>' +
      '<footer class="cart-foot"><p class="cart-hint">O PDF traz os produtos, modelos, categorias, opções escolhidas e quantidades, sem preços. Envie para a ZHOU.</p>' +
      '<button type="button" class="pdf-btn" id="cart-pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 19.5h14"/></svg><span>Exportar PDF</span></button>' +
      '<button type="button" class="cart-clear" id="cart-clear">Esvaziar carrinho</button></footer></aside>';
    document.body.appendChild(el);
    var list = $('#cart-list', el);

    function badge(bump) {
      var n = items.length;
      Array.prototype.forEach.call(document.querySelectorAll('.cart-count'), function (c) {
        c.hidden = !n; c.textContent = n > 99 ? '99+' : n;
        if (bump && !reduceMQ.matches) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
      });
    }
    function render() {
      $('#cart-sub', el).textContent = items.length ? items.length + (items.length === 1 ? ' item' : ' itens') : '';
      $('#cart-pdf', el).disabled = !items.length; $('#cart-clear', el).hidden = !items.length;
      if (!items.length) { list.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.<br>Abra um produto e toque em “Adicionar ao carrinho”.</p>'; return; }
      list.innerHTML = items.map(function (it, i) {
        var f = info(it), m = f.v.model;
        return '<div class="cart-item" data-i="' + i + '">' +
          '<button type="button" class="ci-img" data-open-item aria-label="Abrir ' + esc(f.p.title) + '"><img alt="" src="' + imgT(f.img) + '"></button>' +
          '<div class="ci-body"><p class="ci-title">' + esc(f.p.title) + '</p>' +
          '<p class="ci-meta">' + esc([m ? 'Modelo ' + m : '', shortName(f.p.path[f.p.path.length - 1])].filter(Boolean).join(' · ')) + '</p>' +
          (f.acab ? '<p class="ci-color">Acabamento: <strong>' + esc(f.acab) + '</strong></p>' : '') +
          (f.color ? '<p class="ci-color">' + (f.clabel + ': ') + '<strong>' + esc(f.color) + '</strong></p>' : '') +
          (f.peso ? '<p class="ci-color">Peso: <strong>' + esc(f.peso) + '</strong></p>' : '') +
          f.extras.map(function (o) { return '<p class="ci-color">' + esc(o[0]) + ': <strong>' + esc(o[1]) + '</strong></p>'; }).join('') +
          (f.floor ? '<p class="ci-note">Quantidade a definir com o responsável</p>' :
            '<div class="qty qty--sm" data-qty><button type="button" class="qty-btn" data-step="-1" aria-label="Diminuir">−</button><input class="qty-input" type="number" inputmode="numeric" min="1" max="999" value="' + it.q + '" aria-label="Quantidade"><button type="button" class="qty-btn" data-step="1" aria-label="Aumentar">+</button><span class="qty-unit">' + (it.q === 1 ? 'unidade' : 'unidades') + '</span></div>') +
          '</div><button type="button" class="ci-del" aria-label="Remover do carrinho"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>';
      }).join('');
    }
    function setQty(i, q) { items[i].q = Math.max(1, Math.min(999, q || 1)); save(); }
    list.addEventListener('click', function (e) {
      var row = e.target.closest('.cart-item'); if (!row) return; var i = +row.dataset.i;
      var st = e.target.closest('.qty-btn');
      if (st) { setQty(i, items[i].q + (+st.dataset.step)); render(); return; }
      if (e.target.closest('.ci-del')) { items.splice(i, 1); save(); render(); badge(); return; }
      if (e.target.closest('[data-open-item]')) {
        var f = info(items[i]); f.p._vi = f.vi; api.close();
        if (!pd.hidden) {
          cur = { p: f.p, vi: f.vi, q: 1, w: items[i].w || null, x: JSON.parse(JSON.stringify(items[i].x || {})) }; if (f.p.colors || optsOf(f.p)) f.p._ci = f.ci; fillProduct(); pd.scrollTop = 0;
          history.replaceState({ produto: f.p.id }, '', '#/' + f.p.top + '/produto/' + f.p.id);
        }
        else { openProduct(f.p, null, f.ci); cur.w = items[i].w || null; cur.x = JSON.parse(JSON.stringify(items[i].x || {})); }
      }
    });
    list.addEventListener('change', function (e) {
      if (!e.target.classList.contains('qty-input')) return;
      var i = +e.target.closest('.cart-item').dataset.i; setQty(i, parseInt(e.target.value, 10)); render();
    });
    $('#cart-clear', el).addEventListener('click', function () { items = []; save(); render(); badge(); });
    $('#cart-pdf', el).addEventListener('click', function () { exportPdf(); });
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-cart]')) api.open();
      else if (e.target.closest('[data-close-cart]')) api.close();
    });

    /* ---------- PDF (sem preços) ---------- */
    function loadScript(src) {
      return new Promise(function (ok, fail) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
    }
    function toJpeg(src, max) {
      // imagem -> JPEG com fundo branco (no site publicado; abrindo do disco o navegador pode bloquear e o PDF sai sem fotos)
      return new Promise(function (ok) {
        var im = new Image();
        im.onload = function () {
          try {
            var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
            var c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
            var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
            ok({ data: c.toDataURL('image/jpeg', 0.86), w: c.width, h: c.height });
          } catch (e) { ok(null); }
        };
        im.onerror = function () { ok(null); };
        im.src = src;
      });
    }
    function pdfTxt(s) {
      return String(s == null ? '' : s).normalize('NFC').replace(/[–—−]/g, '-').replace(/[‘’´]/g, "'").replace(/[“”]/g, '"')
        .replace(/[•●▪■]/g, '-').replace(/★/g, '*').replace(/…/g, '...').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[ΦφФф]/g, 'Ø')
        .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '').replace(/\s+/g, ' ').trim();
    }
    var busy = false;
    function exportPdf() {
      if (busy || !items.length) return;
      busy = true; var btn = $('#cart-pdf', el); btn.classList.add('busy'); btn.querySelector('span').textContent = 'Gerando PDF…';
      var done = function () { busy = false; btn.classList.remove('busy'); btn.querySelector('span').textContent = 'Exportar PDF'; };
      var lib = window.jspdf ? Promise.resolve() : loadScript('assets/vendor/jspdf.umd.min.js');
      lib.then(function () {
        var rows = items.map(info);
        return Promise.all([toJpeg('assets/logo-escuro.png', 600)].concat(rows.map(function (f) { return toJpeg(imgT(f.img), 420); }))).then(function (imgs) {
          buildPdf(rows, imgs[0], imgs.slice(1));
        });
      }).then(done, function (e) { done(); alertBox('Não foi possível gerar o PDF. Tente de novo.'); if (window.console) console.error(e); });
    }
    function alertBox(msg) { var t = $('#toast'); if (t) { t.textContent = msg; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 3200); } }
    function buildPdf(rows, logo, imgs) {
      var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      var W = 210, H = 297, M = 16, y = M, GOLD = [138, 103, 32], INK = [36, 36, 36], GREY = [110, 110, 110];
      var now = new Date(), dd = ('0' + now.getDate()).slice(-2) + '/' + ('0' + (now.getMonth() + 1)).slice(-2) + '/' + now.getFullYear();
      var c = CFG.contato || {};
      function header() {
        if (logo) { var lh = 13, lw = lh * logo.w / logo.h; doc.addImage(logo.data, 'JPEG', M, y, lw, lh); }
        else { doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor.apply(doc, GOLD); doc.text('ZHOU', M, y + 9); }
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc, GREY);
        doc.text(pdfTxt([c.email, c.whatsappTexto].filter(Boolean).join('  ·  ')), W - M, y + 5, { align: 'right' });
        doc.text('Gerado em ' + dd, W - M, y + 10, { align: 'right' });
        y += 20;
        doc.setDrawColor.apply(doc, GOLD); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 9;
      }
      function need(h) { if (y + h > H - 16) { doc.addPage(); y = M; } }
      header();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor.apply(doc, INK);
      doc.text('Lista de produtos selecionados', M, y); y += 6;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor.apply(doc, GREY);
      doc.text(pdfTxt(rows.length + (rows.length === 1 ? ' item' : ' itens') + ' · Documento sem preços, para a ZHOU preparar o atendimento.'), M, y); y += 10;
      // itens separados por categoria: Máquinas e equipamentos, Body Shape, Pisos, Revestimentos
      var GRUPOS = ['Máquinas e equipamentos', 'Body Shape', 'Pisos', 'Revestimentos'];
      function grupoDe(f) {
        if (f.p.top === 'pisos') return 2;
        if (f.p.top === 'revestimentos') return 3;
        return f.p.path.some(function (s) { return /^1\.4\s/.test(s); }) ? 1 : 0;
      }
      var ordem = rows.map(function (f, i) { return { i: i, g: grupoDe(f) }; })
        .sort(function (a, b) { return a.g - b.g || a.i - b.i; });
      var num = 0, gAtual = -1;
      ordem.forEach(function (o, pos) {
        var i = o.i, f = rows[i];
        if (o.g !== gAtual) {
          gAtual = o.g;
          var qtd = ordem.filter(function (x) { return x.g === o.g; }).length;
          need(62);
          if (pos > 0) y += 2;
          doc.setFillColor(36, 36, 36); doc.roundedRect(M, y, W - 2 * M, 10, 1.5, 1.5, 'F');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(211, 175, 55);
          doc.text(pdfTxt(GRUPOS[o.g].toUpperCase()), M + 4, y + 6.8);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(229, 212, 154);
          doc.text(pdfTxt(qtd + (qtd === 1 ? ' item' : ' itens')), W - M - 4, y + 6.8, { align: 'right' });
          y += 17;
        }
        num++;
        var it = items[i], im = imgs[i], box = 34, tx = M + box + 7, tw = W - M - tx;
        need(box + 10);
        // foto
        doc.setDrawColor(225, 215, 190); doc.setLineWidth(0.3); doc.roundedRect(M, y, box, box, 2, 2);
        if (im) { var s = Math.min((box - 4) / im.w, (box - 4) / im.h), iw = im.w * s, ih = im.h * s; doc.addImage(im.data, 'JPEG', M + (box - iw) / 2, y + (box - ih) / 2, iw, ih); }
        // título e dados do pedido
        var ty = y + 5;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5); doc.setTextColor.apply(doc, INK);
        var tl = doc.splitTextToSize(pdfTxt(num + '. ' + f.p.title), tw); doc.text(tl, tx, ty); ty += tl.length * 5.2;
        doc.setFontSize(10.5); doc.setTextColor.apply(doc, INK);
        function kv(k, v) { doc.setFont('helvetica', 'bold'); doc.text(k, tx, ty); var kw = doc.getTextWidth(k) + 2; doc.setFont('helvetica', 'normal'); var vl = doc.splitTextToSize(pdfTxt(v), tw - kw); doc.text(vl, tx + kw, ty); ty += vl.length * 4.8 + 0.6; }
        /* só o essencial para identificar o produto (pedido do Matheus 18/12): modelo, categoria, opções escolhidas e quantidade */
        if (f.v.model) kv('Modelo:', f.v.model);
        kv('Categoria:', f.p.path.map(shortName).filter(Boolean).join(' / '));
        if (f.acab) kv('Acabamento:', f.acab);
        if (f.color) kv(f.clabel + ':', f.color);
        if (f.peso) kv('Peso:', f.peso);
        f.extras.forEach(function (o) { kv(pdfTxt(o[0]) + ':', o[1]); });
        kv('Quantidade:', f.floor ? 'a definir com o responsável' : it.q + (it.q === 1 ? ' unidade' : ' unidades'));
        y = Math.max(y + box, ty) + 4;
        y += 6;
        var prox = ordem[pos + 1];
        if (prox && prox.g === o.g) { need(12); doc.setDrawColor.apply(doc, GOLD); doc.setLineWidth(0.35); doc.line(M, y - 3, W - M, y - 3); y += 5; }
      });
      var n = doc.getNumberOfPages();
      for (var pg = 1; pg <= n; pg++) {
        doc.setPage(pg); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
        doc.text('ZHOU · Lista de produtos selecionados · ' + dd, M, H - 8);
        doc.text('Página ' + pg + ' de ' + n, W - M, H - 8, { align: 'right' });
      }
      var stamp = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      doc.save('ZHOU-produtos-selecionados-' + stamp + '.pdf');
    }

    var api = {
      add: function (it) {
        var same = null;
        var xj = JSON.stringify(it.x || null);
        items.forEach(function (x) { if (x.k === it.k && x.c === it.c && (x.w || null) === (it.w || null) && JSON.stringify(x.x || null) === xj) same = x; });
        if (same) { if (same.q != null && it.q != null) same.q = Math.min(999, same.q + it.q); }
        else { var n = { k: it.k, c: it.c, q: it.q }; if (it.w) n.w = it.w; if (it.x) n.x = it.x; items.push(n); }
        save(); badge(true); render();
        var t = $('#toast'); if (t) { t.innerHTML = 'Adicionado ao carrinho <button type="button" data-open-cart>Ver carrinho</button>'; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200); }
      },
      open: function () { var tt = $('#toast'); if (tt) tt.classList.remove('show'); render(); el.hidden = false; document.body.classList.add('cart-open'); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('show'); }); }); },
      close: function () { if (el.hidden) return; el.classList.remove('show'); document.body.classList.remove('cart-open'); setTimeout(function () { el.hidden = true; }, reduceMQ.matches ? 0 : 320); },
      isOpen: function () { return !el.hidden; }
    };
    badge(); render();
    return api;
  })();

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
      closeSearch(); closeFilter();
      state.top = top; state.f = null;
      $('#page-home').hidden = !!top; $('#page-cat').hidden = !top;
      if (top !== 'maquinas') Feature.show(null);
      if (top) { Belt.stop(); renderGallery(true); window.scrollTo(0, 0); document.title = 'ZHOU · ' + TOP_NAMES[top]; }
      else { Belt.start(); document.title = 'ZHOU · Catálogo'; }
    }
    if (pid && !pd.hidden && Date.now() < closingUntil && products[+pid]) { setTimeout(function () { route(false); }, closingUntil - Date.now() + 10); return; }
    if (pid && pd.hidden && products[+pid]) openProduct(products[+pid], null);
    else if (pid && !pd.hidden && cur && cur.p.id !== +pid && products[+pid]) { var np = products[+pid]; if (!np.colors) np._ci = 0; cur = { p: np, vi: np._vi || 0, q: 1 }; fillProduct(); pd.scrollTop = 0; }
  }
  window.addEventListener('popstate', function () { route(true); });
  window.addEventListener('hashchange', function () { route(false); });
  route('init');
  window.ZHOU_DEBUG = { products: products, rows: rows };
})();
