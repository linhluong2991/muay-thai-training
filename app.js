/* Muay Thai training log.
 * Reads the markdown files at runtime and renders a hash-routed single-page app.
 * The markdown files are the source of truth - nothing here writes to them. */
(() => {
  'use strict';

  // ---------- Constants ----------

  const STATUSES = ['Seen', 'Drilling', 'Clean on pads', 'Usable in sparring'];

  const CATEGORIES = [
    { key: 'stance', label: 'Stance & movement', match: /stance|movement|footwork/ },
    { key: 'punches', label: 'Punches', match: /punch/ },
    { key: 'kicks', label: 'Kicks', match: /kick/ },
    { key: 'knees', label: 'Knees', match: /knee/ },
    { key: 'elbows', label: 'Elbows', match: /elbow/ },
    { key: 'defence', label: 'Defence', match: /defen[cs]e/ },
    { key: 'clinch', label: 'Clinch', match: /clinch/ },
    { key: 'combos', label: 'Combos', match: /combo/ },
  ];

  const SECTIONS = {
    lesson: { label: 'Lesson', icon: 'book' },
    conditioning: { label: 'Conditioning', icon: 'activity' },
    body: { label: 'Body', icon: 'heart' },
    notes: { label: 'My notes', icon: 'pen' },
    words: { label: 'New words', icon: 'message' },
    next: { label: 'Next time', icon: 'listChecks' },
  };

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON = MONTHS.map((m) => m.slice(0, 3));
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WD = WEEKDAYS.map((d) => d.slice(0, 3));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Icons (Lucide, 1.75 stroke) ----------

  const ICONS = {
    arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    listChecks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    move: '<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    dumbbell: '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    square: '<rect width="16" height="16" x="4" y="4" rx="2"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    externalLink: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  };

  const icon = (name, size = 20, sw = 1.75) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

  // ---------- Text helpers ----------

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  // "->" in notes becomes a real arrow when displayed. The files are not changed.
  const arrows = (s) => String(s).replace(/(^|\s)->(?=\s|$)/g, '$1→');

  const clean = (raw) => String(raw || '').replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');

  const fold = (s) =>
    String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();

  const stripMd = (s) => String(s || '').replace(/\*\*|__|\*|_|`/g, '').trim();

  const hasMarked = () => typeof window.marked !== 'undefined' && typeof window.marked.parse === 'function';

  let markedReady = false;
  function setupMarked() {
    if (markedReady || !hasMarked()) return;
    // Raw HTML in the notes is shown as text, never injected.
    window.marked.use({
      gfm: true,
      breaks: false,
      renderer: {
        html(token) {
          return esc(typeof token === 'string' ? token : token && token.text);
        },
      },
    });
    markedReady = true;
  }

  // Minimal fallback if the CDN script did not load.
  function fallbackInline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>');
  }

  function fallbackBlock(text) {
    const out = [];
    let list = null;
    let para = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${fallbackInline(para.join(' '))}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<ul>${list.map((li) => `<li>${fallbackInline(li)}</li>`).join('')}</ul>`); list = null; } };
    text.split('\n').forEach((line) => {
      const m = line.match(/^\s*[-*+]\s+(.*)$/);
      if (m) { flushPara(); (list = list || []).push(m[1]); }
      else if (!line.trim()) { flushPara(); flushList(); }
      else if (list && /^\s{2,}/.test(line)) list[list.length - 1] += ' ' + line.trim();
      else { flushList(); para.push(line.trim()); }
    });
    flushPara();
    flushList();
    return out.join('');
  }

  function md(text) {
    const src = arrows(String(text || '').trim());
    if (!src) return '';
    setupMarked();
    const html = markedReady ? window.marked.parse(src) : fallbackBlock(src);
    return markAskCoach(html);
  }

  function mdInline(text) {
    const src = arrows(String(text || '').trim());
    if (!src) return '';
    setupMarked();
    return markedReady ? window.marked.parseInline(src) : fallbackInline(src);
  }

  const ASK_RE = /^(ask|check with) the coach$/i;
  const askTag = () => `<span class="tag-ask">${icon('message', 12, 2.25)}Ask coach</span>`;

  // Lines marked "-> **Ask the coach**" / "-> **Check with the coach**" get a lime tag.
  function markAskCoach(html) {
    if (!/the coach/i.test(html)) return html;
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    tpl.content.querySelectorAll('li, p').forEach((el) => {
      if (el.querySelector('li, p')) return;
      const hit = [...el.querySelectorAll('strong')].some((s) => ASK_RE.test(s.textContent.trim()));
      if (hit) {
        el.classList.add('ask-line');
        el.insertAdjacentHTML('afterbegin', askTag());
      }
    });
    return tpl.innerHTML;
  }

  // ---------- Dates ----------

  const pad = (n) => String(n).padStart(2, '0');
  const parseISO = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const daysBetween = (a, b) => Math.round((b - a) / 864e5);
  const mondayOf = (d) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtLong = (d) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const fmtShort = (d) => `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;
  const fmtDate = (d) => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const fmtISO = (s, f = fmtDate) => { const d = parseISO(s); return d ? f(d) : ''; };

  // ---------- Markdown structure parsing ----------

  const ADDED_BY_RE = /added by (?:pi liang|claude)/i;
  const MARKER_RE = /^\s*\*\*([^*]+?)\*\*\s*(?:\*\(([^)]*)\)\*|_\(([^)]*)\)_)?\s*$/;
  const isBlank = (lines) => !lines.some((l) => l.trim());

  // Split a block into parts at lines that are only a bold label, e.g.
  // **From class** or **How it works** *(added by Pi Liang)*.
  // Older notes say "added by Claude" - both mark Pi Liang's part.
  function splitParts(lines) {
    const parts = [];
    let cur = { label: '', note: '', kind: 'plain', lines: [] };
    const push = () => { if (!isBlank(cur.lines)) parts.push(cur); };
    for (const line of lines) {
      const m = line.match(MARKER_RE);
      if (m) {
        push();
        const label = m[1].trim().replace(/:$/, '');
        const note = (m[2] || m[3] || '').trim();
        const kind = ADDED_BY_RE.test(note) ? 'pi' : /from class/i.test(label) ? 'coach' : 'plain';
        const extra = note.replace(ADDED_BY_RE, '').replace(/^[\s\-–—,:;]+/, '').trim();
        cur = { label, note, extra, kind, lines: [] };
      } else {
        cur.lines.push(line);
      }
    }
    push();
    return parts;
  }

  function splitRow(line) {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|')) s = s.slice(0, -1);
    return s.split('|').map((c) => c.trim());
  }

  function parseTable(lines) {
    const rows = lines.filter((l) => /^\s*\|/.test(l)).map(splitRow);
    if (rows.length < 1) return { head: [], rows: [] };
    const head = rows[0].map((h) => stripMd(h).toLowerCase());
    const body = rows.slice(1).filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
    return { head, rows: body };
  }

  const colIndex = (head, re) => head.findIndex((h) => re.test(h));

  function listItems(lines) {
    const items = [];
    for (const l of lines) {
      const m = l.match(/^\s*[-*+]\s+(.*)$/);
      if (m) items.push(m[1].trim());
      else if (l.trim() && items.length && /^\s{2,}\S/.test(l)) items[items.length - 1] += ' ' + l.trim();
    }
    return items.filter(Boolean);
  }

  function sectionKind(title) {
    const t = title.toLowerCase();
    if (/^lesson/.test(t)) return 'lesson';
    if (/condition/.test(t)) return 'conditioning';
    if (/^body/.test(t)) return 'body';
    if (/my notes?/.test(t)) return 'notes';
    if (/new words?|vocab/.test(t)) return 'words';
    if (/next time/.test(t)) return 'next';
    return 'other';
  }

  function parseSession(raw) {
    const lines = clean(raw).split('\n');
    const doc = { title: '', pre: [], sections: [] };
    let sec = null;
    let tech = null;
    for (const line of lines) {
      let m;
      if ((m = line.match(/^#\s+(.+?)\s*$/))) { doc.title = m[1]; continue; }
      if ((m = line.match(/^##\s+(.+?)\s*$/))) {
        sec = { title: m[1].trim(), kind: sectionKind(m[1]), lines: [], techniques: [] };
        doc.sections.push(sec);
        tech = null;
        continue;
      }
      if ((m = line.match(/^###\s+(.+?)\s*$/)) && sec) {
        tech = { title: m[1].trim(), lines: [] };
        sec.techniques.push(tech);
        continue;
      }
      if (/^\s*-{3,}\s*$|^\s*\*{3,}\s*$|^\s*_{3,}\s*$/.test(line)) continue;
      (tech ? tech.lines : sec ? sec.lines : doc.pre).push(line);
    }

    // Preamble: intro text, the Class line, and optional labelled paragraphs.
    const paras = [];
    let buf = [];
    for (const l of doc.pre) {
      if (!l.trim()) { if (buf.length) paras.push(buf); buf = []; } else buf.push(l);
    }
    if (buf.length) paras.push(buf);

    doc.classLine = '';
    doc.intro = [];
    doc.legends = [];
    for (const p of paras) {
      const first = p[0];
      const cls = first.match(/^\s*\*\*Class:?\*\*:?\s*(.*)$/i);
      if (cls) { doc.classLine = [cls[1], ...p.slice(1)].join(' ').trim(); continue; }
      const lab = first.match(/^\s*\*\*([^*]+?)\*\*\s*(.*)$/);
      if (lab) {
        const rest = p.slice(1).join(' ');
        const items = [...rest.matchAll(/(\d+)\s+([^\d-][^-]*?)(?=\s+-\s+\d|\s*$)/g)].map((x) => ({ n: x[1], name: x[2].trim().replace(/^./, (c) => c.toUpperCase()) }));
        if (items.length >= 3) {
          doc.legends.push({ title: lab[1].replace(/:$/, ''), note: lab[2].replace(/^[(]|[):]+$/g, '').replace(/\)$/, '').trim(), items });
          continue;
        }
      }
      doc.intro.push(p.join('\n'));
    }

    for (const s of doc.sections) {
      s.parts = splitParts(s.lines);
      s.techniques.forEach((t) => { t.parts = splitParts(t.lines); });
      if (s.kind === 'words') s.words = parseWordsTable(s.lines);
      if (s.kind === 'next' || s.kind === 'notes') s.items = listItems(s.lines);
      s.hasContent = s.kind === 'words' ? s.words.length > 0 : s.techniques.length > 0 || !isBlank(s.lines);
    }
    return doc;
  }

  function parseWordsTable(lines) {
    const { head, rows } = parseTable(lines);
    if (!head.length) return [];
    let iSaid = colIndex(head, /said|mine|my word/);
    let iTerm = colIndex(head, /standard|term/);
    let iNote = colIndex(head, /note/);
    const iEx = colIndex(head, /example|sentence/);
    if (iSaid < 0) iSaid = 0;
    if (iTerm < 0) iTerm = 1;
    return rows
      .map((r) => {
        const term = r[iTerm] || '';
        const bold = term.match(/\*\*(.+?)\*\*/);
        const main = bold ? bold[1].trim() : stripMd(term);
        const extra = bold ? term.replace(bold[0], '').trim() : '';
        return {
          said: r[iSaid] || '',
          term,
          main: stripMd(main),
          extra,
          note: iNote >= 0 ? r[iNote] || '' : '',
          example: iEx >= 0 ? (r[iEx] || '').trim() : '',
        };
      })
      .filter((w) => w.main || w.said);
  }

  function categoryFor(title) {
    const t = title.toLowerCase();
    return CATEGORIES.find((c) => c.match.test(t)) || { key: 'other', label: title, match: null };
  }

  function parseTechniques(raw) {
    const groups = [];
    let g = null;
    for (const line of clean(raw).split('\n')) {
      const m = line.match(/^##\s+(.+?)\s*$/);
      if (m) { g = { title: m[1], lines: [] }; groups.push(g); }
      else if (g) g.lines.push(line);
    }
    const techniques = [];
    const thai = [];
    const catsPresent = [];
    for (const grp of groups) {
      if (/words to know|thai words|glossary/i.test(grp.title)) {
        for (const l of grp.lines) {
          const m = l.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*[-–—:]\s*(.+)$/);
          if (m) thai.push({ term: m[1].trim(), meaning: m[2].trim() });
        }
        continue;
      }
      const { head, rows } = parseTable(grp.lines);
      if (!head.length) continue;
      const cat = categoryFor(grp.title);
      const iName = Math.max(0, colIndex(head, /technique|combo|name|drill/));
      const iThai = colIndex(head, /thai/);
      const iStatus = colIndex(head, /status/);
      const iFirst = colIndex(head, /first/);
      const iUpd = colIndex(head, /updated|last/);
      const iCue = colIndex(head, /cue/);
      const cell = (r, i) => (i >= 0 ? (r[i] || '').trim() : '');
      let count = 0;
      for (const r of rows) {
        const name = stripMd(cell(r, iName));
        if (!name) continue;
        const status = stripMd(cell(r, iStatus));
        const statusIdx = STATUSES.findIndex((s) => s.toLowerCase() === status.toLowerCase());
        const info = splitTitle(name);
        techniques.push({
          id: `t${techniques.length}`,
          name,
          short: info.name,
          sub: info.sub,
          num: info.num,
          thai: stripMd(cell(r, iThai)),
          status: statusIdx >= 0 ? STATUSES[statusIdx] : status,
          statusIdx,
          first: cell(r, iFirst),
          updated: cell(r, iUpd),
          cue: cell(r, iCue),
          cat,
        });
        count++;
      }
      if (count && !catsPresent.some((c) => c.key === cat.key && c.label === cat.label)) catsPresent.push(cat);
    }
    return { techniques, thai, categories: catsPresent };
  }

  function parseGoals(raw) {
    const out = [];
    let inMilestones = false;
    for (const line of clean(raw).split('\n')) {
      const h = line.match(/^##\s+(.+)$/);
      if (h) { inMilestones = /milestone/i.test(h[1]); continue; }
      if (!inMilestones) continue;
      const m = line.match(/^\s*[-*]\s+\[( |x|X)\]\s*(.*)$/);
      if (!m || !m[2].trim()) continue;
      const text = m[2].trim();
      const d = text.match(/^(.*?)\s+[-–—]\s+(\d{4}-\d{2}-\d{2})\s*$/);
      out.push({ done: m[1].toLowerCase() === 'x', text: d ? d[1] : text, date: d ? d[2] : '' });
    }
    return out;
  }

  // ---------- Technique name matching ----------

  // "1 - Jab (lead straight, left hand)" -> { num: 1, name: "Jab", sub: "lead straight, left hand" }
  function splitTitle(title) {
    let t = String(title).trim();
    let num = null;
    const n = t.match(/^(\d+)\s*[-–—.:)]\s*(?!\d)(.+)$/); // not "1-2 (jab-cross)"
    if (n) { num = n[1]; t = n[2]; }
    let sub = '';
    const p = t.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (p) { t = p[1]; sub = p[2]; }
    else if (!num) {
      const d = t.match(/^(.+?)\s+[-–—]\s+(.+)$/);
      if (d) { t = d[1]; sub = d[2]; }
    }
    return { num, name: t.trim(), sub: sub.trim() };
  }

  const normName = (s) =>
    fold(s).replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();

  function namesMatch(a, b) {
    const x = normName(a);
    const y = normName(b);
    if (!x || !y) return false;
    if (x === y) return true;
    // Prefix matches need a real word: "guard" ~ "guard and defence basics",
    // but "1 2" (the 1-2 combo) must not match "1 2 3".
    const [short, long] = x.length <= y.length ? [x, y] : [y, x];
    if (/[a-z]/.test(short) && long.startsWith(short + ' ')) return true;
    const fx = x.split(' ')[0];
    const fy = y.split(' ')[0];
    return !/^\d+$/.test(fx) && fx.length > 3 && fx === fy;
  }

  // An exact name match wins over a loose one ("1-2-3 (...)" must not land on "1-2").
  const findTechnique = (title) =>
    state.techniques.find((t) => normName(t.name) === normName(title)) ||
    state.techniques.find((t) => namesMatch(t.name, title)) ||
    null;

  function techInfo(title) {
    const info = splitTitle(title);
    const match = findTechnique(title);
    let cat = match ? match.cat.key : info.num ? 'punches' : 'other';
    if (!CATEGORIES.some((c) => c.key === cat)) cat = 'other';
    return { ...info, title, match, cat };
  }

  function techIcon(info) {
    const n = `${info.name} ${info.title || ''}`.toLowerCase();
    if (/guard|defen|block|parry/.test(n)) return 'shield';
    if (info.cat === 'stance' || /stance|foot|step/.test(n)) return 'move';
    if (info.cat === 'combos') return 'layers';
    return 'zap';
  }

  const badge = (info, extraClass = '') =>
    info.num
      ? `<span class="tech-badge is-num ${extraClass}" aria-hidden="true">${esc(info.num)}</span>`
      : `<span class="tech-badge ${extraClass}" aria-hidden="true">${icon(techIcon(info), 18)}</span>`;

  // ---------- State ----------

  const state = {
    loaded: false,
    startDate: null,
    sessions: [],
    techniques: [],
    categories: [],
    thai: [],
    milestones: [],
    failed: { index: false, techniques: false, goals: false, drills: false },
    calMonth: null,
    techFilter: 'all',
    drills: [],
    drillFilter: 'active',
    combos: [],
    pictures: {},
    callerView: 'setup',
    callerDebug: false,
    timerView: 'setup',
    wordsMode: 'list',
    wordsQuery: '',
    flash: { i: 0, order: null, revealed: false },
  };

  async function fetchText(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.text();
  }

  async function load() {
    let index = null;
    try {
      index = JSON.parse(await fetchText('data/sessions.json'));
    } catch (e) {
      state.failed.index = true;
      console.warn('Could not load data/sessions.json', e);
    }

    const list = index && Array.isArray(index.sessions) ? index.sessions.filter((s) => s && parseISO(s.date)) : [];
    state.startDate = index && parseISO(index.startDate) ? index.startDate : null;

    const [sessions, techText, goalsText, drillsText, combosText, picturesText] = await Promise.all([
      Promise.all(
        list.map(async (s) => {
          let doc = null;
          try {
            doc = parseSession(await fetchText(s.file || `sessions/${s.date}.md`));
          } catch (e) {
            console.warn('Could not load session', s.date, e);
          }
          return { ...s, dateObj: parseISO(s.date), doc };
        })
      ),
      fetchText('techniques.md').catch(() => { state.failed.techniques = true; return ''; }),
      fetchText('goals.md').catch(() => { state.failed.goals = true; return ''; }),
      fetchText('drills.md').catch(() => { state.failed.drills = true; return ''; }),
      fetchText('combos.md').catch(() => ''),
      fetchText('data/pictures.json').catch(() => ''),
    ]);

    try {
      const parsed = parseTechniques(techText);
      state.techniques = parsed.techniques;
      state.categories = parsed.categories;
      state.thai = parsed.thai;
    } catch (e) {
      console.warn('Could not parse techniques.md', e);
    }
    try {
      state.milestones = parseGoals(goalsText);
    } catch (e) {
      console.warn('Could not parse goals.md', e);
    }
    try {
      state.drills = parseDrills(drillsText).map((d) => {
        const links = drillLinks(d);
        return { ...d, links, techIds: new Set(links.flatMap((l) => l.techs.map((t) => t.id))) };
      });
    } catch (e) {
      console.warn('Could not parse drills.md', e);
    }
    try {
      state.combos = buildComboPool(parseCombos(combosText));
    } catch (e) {
      console.warn('Could not parse combos.md', e);
    }
    try {
      if (picturesText) state.pictures = parsePictures(JSON.parse(picturesText));
    } catch (e) {
      console.warn('Could not parse data/pictures.json', e);
    }

    sessions.sort((a, b) => a.dateObj - b.dateObj);
    sessions.forEach((s, i) => {
      if (!Number.isFinite(+s.day) || +s.day < 1) s.day = i + 1;
      s.lesson = s.doc ? s.doc.sections.find((x) => x.kind === 'lesson') : null;
      s.techs = s.lesson ? s.lesson.techniques.map((t) => techInfo(t.title)) : [];
      const sec = (k) => (s.doc ? s.doc.sections.find((x) => x.kind === k && x.hasContent) : null);
      s.notes = sec('notes');
      s.words = sec('words');
      s.next = sec('next');
    });
    state.sessions = sessions;
    if (!state.startDate && sessions.length) state.startDate = sessions[0].date;
    state.loaded = true;
  }

  // ---------- Shared pieces ----------

  const sessionByDate = (iso) => state.sessions.find((s) => s.date === iso);
  const latestSession = () => state.sessions[state.sessions.length - 1] || null;

  const emptyState = (title, text, ic = 'sparkles', cls = '') =>
    `<div class="empty ${cls}"><span class="empty-icon">${icon(ic, 24)}</span><p class="empty-title">${esc(title)}</p>${text ? `<p class="empty-text">${esc(text)}</p>` : ''}</div>`;

  const glow = '<div class="glow" aria-hidden="true"></div>';

  function techChips(s, max = 4) {
    if (!s.techs.length) return '';
    const shown = s.techs.slice(0, max);
    const more = s.techs.length - shown.length;
    return `<div class="chips">${shown
      .map((t) => `<span class="chip-sm tint-${t.cat}">${t.num ? `<span class="chip-n">${esc(t.num)}</span>` : ''}${esc(t.name)}</span>`)
      .join('')}${more > 0 ? `<span class="chip-sm more">+${more}</span>` : ''}</div>`;
  }

  function todoRow(item) {
    let text = item;
    let ask = false;
    const m = text.match(/^\s*\**\s*(ask|check with) the coach\s*\**\s*[:\-–—]\s*(.*)$/i);
    if (m) { ask = true; text = m[2]; text = text.charAt(0).toUpperCase() + text.slice(1); }
    return `<li><span class="todo-box" aria-hidden="true"></span><div class="todo-text">${ask ? askTag() : ''}${mdInline(text)}</div></li>`;
  }

  function weekInfo() {
    const t = today();
    const mon = mondayOf(t);
    const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
    const sun = days[6];
    const inWeek = state.sessions.filter((s) => s.dateObj >= mon && s.dateObj <= sun);
    return { t, mon, sun, days, inWeek };
  }

  // ---------- Screens: Home ----------

  function renderHome() {
    const t = today();
    const sessions = state.sessions;
    const start = parseISO(state.startDate);
    const latest = latestSession();

    if (!start) {
      return `<section class="screen">${glow}
        <header class="hero">
          <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Muay Thai</span><span class="hero-date">${esc(fmtShort(t))}</span></div>
          <h1 class="hero-title is-text">Nothing here yet</h1>
          <p class="hero-sub">Your training log starts with the first session.</p>
        </header>
        ${emptyState('Nothing here yet', 'Log your first class and it will show up here.', 'flame')}
        ${milestonesBlock()}
      </section>`;
    }

    const dayN = Math.max(1, daysBetween(start, t) + 1);
    const { days, inWeek, mon, sun } = weekInfo();
    const learned = state.techniques.filter((x) => x.statusIdx >= 0).length;
    const dates = new Set(sessions.map((s) => s.date));

    const week = days
      .map((d) => {
        const iso = toISO(d);
        const trained = dates.has(iso);
        const isToday = iso === toISO(t);
        const cls = `wday${trained ? ' is-trained' : ''}${isToday ? ' is-today' : ''}${d > t ? ' is-future' : ''}`;
        const label = `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${trained ? ', trained' : ''}${isToday ? ', today' : ''}`;
        const inner = `<span class="wday-name">${WD[d.getDay()]}</span><span class="wday-num">${d.getDate()}</span>`;
        return trained
          ? `<a class="${cls}" href="#/session/${iso}" role="listitem" aria-label="${esc(label)}">${inner}</a>`
          : `<div class="${cls}" role="listitem" aria-label="${esc(label)}">${inner}</div>`;
      })
      .join('');

    const weekHint = inWeek.length
      ? ''
      : `<p class="hint">${icon('flame', 16)}<span>No sessions yet this week.${latest ? ` Last one: ${esc(fmtShort(latest.dateObj))}.` : ''}</span></p>`;

    const weekRange = mon.getMonth() === sun.getMonth()
      ? `${mon.getDate()} - ${sun.getDate()} ${MON[sun.getMonth()]}`
      : `${mon.getDate()} ${MON[mon.getMonth()]} - ${sun.getDate()} ${MON[sun.getMonth()]}`;

    return `<section class="screen">${glow}
      <header class="hero">
        <div class="hero-top">
          <span class="eyebrow"><span class="dot"></span>Muay Thai</span>
          <span class="hero-date">${esc(fmtShort(t))}</span>
        </div>
        <h1 class="hero-title${dayN >= 100 ? ' is-long' : ''}"><span class="num">${dayN}</span> ${dayN === 1 ? 'day' : 'days'} in</h1>
        <p class="hero-sub"><strong>Session ${sessions.length}</strong><span class="sep"></span><span>Started ${esc(fmtShort(start))}</span></p>
      </header>

      <section class="card stats" aria-label="Stats">
        <div class="stat"><span class="stat-num">${sessions.length}</span><span class="stat-label">Sessions</span></div>
        <div class="stat"><span class="stat-num">${inWeek.length}</span><span class="stat-label">This week</span></div>
        <div class="stat"><span class="stat-num">${learned}</span><span class="stat-label">Techniques learned</span></div>
      </section>

      <section class="block" aria-labelledby="h-week">
        <div class="block-head"><h2 id="h-week">This week</h2><span class="meta">${esc(weekRange)}</span></div>
        <div class="week" role="list">${week}</div>
        ${weekHint}
      </section>

      <section class="block" aria-labelledby="h-latest">
        <div class="block-head"><h2 id="h-latest">Latest session</h2>${sessions.length > 1 ? '<a class="text-btn" href="#/sessions">See all</a>' : ''}</div>
        ${latest ? latestCard(latest) : emptyState('Nothing here yet', 'Your latest session will show up here.', 'calendar')}
        ${drillsHomeCard()}
      </section>

      ${nextTimeCard(latest)}

      ${milestonesBlock()}
    </section>`;
  }

  function latestCard(s) {
    return `<a class="card latest" href="#/session/${esc(s.date)}" aria-label="Open Day ${esc(s.day)}, ${esc(fmtLong(s.dateObj))}">
      <div class="card-top">
        <div class="card-top-left"><span class="day-badge">Day ${esc(s.day)}</span><span class="card-date">${esc(fmtShort(s.dateObj))}</span></div>
        <span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 20)}</span>
      </div>
      ${s.summary ? `<p class="card-summary">${esc(s.summary)}</p>` : ''}
      ${techChips(s)}
    </a>`;
  }

  function nextTimeCard(s) {
    const items = s && s.next ? s.next.items || [] : [];
    const body = items.length
      ? `<ul class="todo">${items.map((x) => todoRow(x)).join('')}</ul>`
      : s && s.next
        ? `<div class="prose">${md(s.next.lines.join('\n'))}</div>`
        : emptyState('Nothing here yet', 'Focus points from your latest session will show up here.', 'listChecks');
    return `<section class="block" aria-labelledby="h-next">
      <div class="card dark">
        <div class="dark-head">
          <h2 id="h-next" class="dark-title"><span class="icon-dot">${icon('target', 18)}</span>Next time</h2>
          ${s ? `<span class="dark-meta">From Day ${esc(s.day)}</span>` : ''}
        </div>
        ${body}
      </div>
    </section>`;
  }

  function milestonesBlock() {
    const ms = state.milestones;
    if (!ms.length) {
      return `<section class="block" aria-labelledby="h-ms">
        <div class="block-head"><h2 id="h-ms">Milestones</h2></div>
        ${emptyState('Nothing here yet', 'Milestones from goals.md will show up here.', 'flag')}
      </section>`;
    }
    const done = ms.filter((m) => m.done).length;
    const pct = Math.round((done / ms.length) * 100);
    return `<section class="block" aria-labelledby="h-ms">
      <div class="block-head"><h2 id="h-ms">Milestones</h2></div>
      <div class="card">
        <div class="progress-row">
          <span class="progress-num">${done}<small> / ${ms.length} done</small></span>
          <span class="meta">${pct}%</span>
        </div>
        <div class="progress" role="progressbar" aria-label="Milestones done" aria-valuemin="0" aria-valuemax="${ms.length}" aria-valuenow="${done}"><span style="width:${Math.max(pct, 2)}%"></span></div>
        <ul class="milestones">
          ${ms
            .map(
              (m) => `<li>
                <span class="check${m.done ? ' done' : ''}" aria-hidden="true">${m.done ? icon('check', 16, 2.5) : ''}</span>
                <span class="ms-text ${m.done ? 'done-text' : 'todo-text-m'}">${mdInline(m.text)}<span class="sr-only">${m.done ? ' - done' : ' - not yet'}</span></span>
                ${m.date ? `<span class="ms-date">${esc(fmtISO(m.date))}</span>` : ''}
              </li>`
            )
            .join('')}
        </ul>
      </div>
    </section>`;
  }

  // ---------- Screens: Sessions ----------

  function renderSessions() {
    const sessions = state.sessions;
    const t = today();
    if (!state.calMonth) {
      const latest = latestSession();
      state.calMonth = new Date(t.getFullYear(), t.getMonth(), 1);
      if (latest && !sessions.some((s) => s.dateObj.getMonth() === t.getMonth() && s.dateObj.getFullYear() === t.getFullYear())) {
        state.calMonth = new Date(latest.dateObj.getFullYear(), latest.dateObj.getMonth(), 1);
      }
    }
    const first = sessions[0];
    const sub = sessions.length
      ? `<strong>${sessions.length} session${sessions.length === 1 ? '' : 's'}</strong><span class="sep"></span><span>Since ${esc(fmtShort(first.dateObj))}</span>`
      : '<span>No sessions logged yet</span>';

    const list = sessions.length
      ? `<div class="session-list">${[...sessions].reverse().map(sessionCard).join('')}</div>`
      : emptyState('Nothing here yet', 'Sessions appear here after each class is logged.', 'calendar');

    return `<section class="screen">${glow}
      <header class="hero">
        <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Training log</span></div>
        <h1 class="hero-title is-text">Sessions</h1>
        <p class="hero-sub">${sub}</p>
      </header>
      <div id="cal">${calendarCard()}</div>
      <section class="block" aria-labelledby="h-all">
        <div class="block-head"><h2 id="h-all">All sessions</h2><span class="meta">Newest first</span></div>
        ${list}
      </section>
    </section>`;
  }

  function calendarCard() {
    const m = state.calMonth;
    const t = today();
    const year = m.getFullYear();
    const month = m.getMonth();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysIn = new Date(year, month + 1, 0).getDate();
    const byDate = new Map(state.sessions.map((s) => [s.date, s]));
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<span class="cal-cell" aria-hidden="true"></span>');
    let count = 0;
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(year, month, d);
      const iso = toISO(date);
      const s = byDate.get(iso);
      const isToday = iso === toISO(t);
      const cls = `cal-day${s ? ' is-trained' : ''}${isToday ? ' is-today' : ''}${date < t ? ' is-past' : ''}`;
      if (s) {
        count++;
        cells.push(`<a class="cal-cell" href="#/session/${iso}" aria-label="Day ${esc(s.day)}, ${esc(fmtLong(date))}${isToday ? ', today' : ''}"><span class="${cls}">${d}</span></a>`);
      } else {
        cells.push(`<span class="cal-cell"><span class="${cls}"${isToday ? ' aria-current="date"' : ''}>${d}</span></span>`);
      }
    }
    const foot = count
      ? `<span>${count} session${count === 1 ? '' : 's'} in ${MONTHS[month]}</span>`
      : `<span>No sessions in ${MONTHS[month]}</span>`;
    return `<section class="card dark cal-card" aria-labelledby="cal-title">
      <div class="cal-head">
        <h2 class="cal-title" id="cal-title" aria-live="polite">${MONTHS[month]} ${year}</h2>
        <div class="cal-nav">
          <button type="button" data-action="cal-prev" aria-label="Previous month">${icon('chevronLeft', 20)}</button>
          <button type="button" data-action="cal-next" aria-label="Next month">${icon('chevronRight', 20)}</button>
        </div>
      </div>
      <div class="cal-grid">
        ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span class="cal-wd" aria-hidden="true">${d}</span>`).join('')}
        ${cells.join('')}
      </div>
      <div class="cal-foot">${foot}<span class="legend" aria-hidden="true"><span><i class="l-trained"></i>Trained</span><span><i class="l-today"></i>Today</span></span></div>
    </section>`;
  }

  function sessionCard(s) {
    const flags = [];
    if (s.notes) flags.push(`<span class="has-icon notes">${icon('pen', 14)}My notes</span>`);
    if (s.words) flags.push(`<span class="has-icon words">${icon('message', 14)}${s.words.words.length} new word${s.words.words.length === 1 ? '' : 's'}</span>`);
    return `<a class="card session-card" href="#/session/${esc(s.date)}" aria-label="Open Day ${esc(s.day)}, ${esc(fmtLong(s.dateObj))}">
      <div class="card-top">
        <div><span class="day-big">Day ${esc(s.day)}</span><span class="card-date">${esc(fmtLong(s.dateObj))}</span></div>
        <span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 20)}</span>
      </div>
      ${s.summary ? `<p class="card-summary">${esc(s.summary)}</p>` : ''}
      ${techChips(s)}
      ${flags.length ? `<div class="card-foot">${flags.join('')}</div>` : ''}
    </a>`;
  }

  // ---------- Screens: Session detail ----------

  function renderDetail(iso) {
    const s = sessionByDate(iso);
    const back = `<a class="icon-btn ghost" href="#/sessions" aria-label="Back to sessions">${icon('chevronLeft', 22)}</a>`;
    if (!s || !s.doc) {
      const d = parseISO(iso);
      return `<section class="screen">${glow}
        <header class="hero detail-hero">
          <div class="hero-top">${back}</div>
          <h1 class="hero-title is-text">${s ? `Day ${esc(s.day)}` : 'Nothing here yet'}</h1>
          ${d ? `<p class="detail-date">${esc(fmtLong(d))}</p>` : ''}
        </header>
        ${emptyState('Nothing here yet', s ? 'This session file could not be loaded. Try again in a moment.' : 'There is no session logged for this date.', 'calendar')}
      </section>`;
    }

    const doc = s.doc;
    const secs = doc.sections.filter((x) => x.hasContent);
    const chips = secs
      .map((x) => {
        const label = x.kind !== 'other' ? SECTIONS[x.kind].label : x.title;
        return `<button type="button" class="chip" data-action="scroll-to" data-target="sec-${secId(x)}">${esc(label)}</button>`;
      })
      .join('');

    const idx = state.sessions.indexOf(s);
    const prev = state.sessions[idx - 1];
    const next = state.sessions[idx + 1];

    return `<section class="screen detail">${glow}
      <header class="hero detail-hero">
        <div class="hero-top">${back}<span class="eyebrow"><span class="dot"></span>Session</span></div>
        <h1 class="hero-title">Day <span class="num">${esc(s.day)}</span></h1>
        <p class="detail-date">${esc(fmtLong(s.dateObj))}</p>
        ${doc.classLine ? `<div class="class-line"><span class="k">Class</span><p>${mdInline(doc.classLine)}</p></div>` : ''}
        ${doc.intro.map((p) => `<div class="intro prose">${md(p)}</div>`).join('')}
      </header>

      ${doc.legends.map(legendCard).join('')}

      ${secs.length ? `<nav class="chipbar" aria-label="Jump to section"><div class="chipbar-scroll">${chips}</div></nav>` : ''}

      ${secs.length ? secs.map((x) => renderSection(x)).join('') : emptyState('Nothing here yet', 'This session has no notes yet.', 'book')}

      ${prev || next ? `<nav class="detail-nav" aria-label="Other sessions">
        ${prev ? `<a href="#/session/${esc(prev.date)}"><small>Previous</small><strong>Day ${esc(prev.day)}</strong></a>` : ''}
        ${next ? `<a class="next" href="#/session/${esc(next.date)}"><small>Next</small><strong>Day ${esc(next.day)}</strong></a>` : ''}
      </nav>` : ''}
    </section>`;
  }

  const secId = (x) => (x.kind !== 'other' ? x.kind : normName(x.title).replace(/\s+/g, '-') || 'section');

  function legendCard(l) {
    return `<section class="card legend-card" aria-label="${esc(l.title)}">
      <p class="lc-title">${esc(l.title)}${l.note ? `<span>${esc(l.note)}</span>` : ''}</p>
      <div class="punch-grid">${l.items.map((i) => `<span class="punch"><b>${esc(i.n)}</b><span>${esc(i.name)}</span></span>`).join('')}</div>
    </section>`;
  }

  function secHead(x, extra = '') {
    const meta = x.kind !== 'other' ? SECTIONS[x.kind] : { label: x.title, icon: 'book' };
    return `<div class="dsec-head"><h2 class="dsec-title" id="h-${secId(x)}"><span class="ic">${icon(meta.icon, 18)}</span>${esc(meta.label)}</h2>${extra}</div>`;
  }

  function renderPart(p) {
    const body = `<div class="prose">${md(p.lines.join('\n'))}</div>`;
    if (p.kind === 'pi') {
      return `<div class="panel panel-pi">
        <div class="panel-head"><span class="panel-label">${esc(p.label)}</span><span class="tag-pi">${icon('sparkles', 12, 2)}Added by Pi Liang</span></div>
        ${p.extra ? `<p class="panel-note">${esc(p.extra.charAt(0).toUpperCase() + p.extra.slice(1))}</p>` : ''}
        ${body}
      </div>`;
    }
    if (p.kind === 'coach') {
      return `<div class="panel panel-coach"><div class="panel-head"><span class="panel-label">${esc(p.label)}</span></div>${body}</div>`;
    }
    if (p.label) {
      return `<div class="panel panel-plain"><div class="panel-head"><span class="panel-label">${esc(p.label)}</span></div>${body}</div>`;
    }
    return `<div class="panel panel-plain">${body}</div>`;
  }

  function renderSection(x) {
    const id = `sec-${secId(x)}`;
    const labelled = `aria-labelledby="h-${secId(x)}"`;

    if (x.kind === 'lesson') {
      const intro = x.parts.length ? `<div class="lesson-intro prose">${md(x.lines.join('\n'))}</div>` : '';
      const items = x.techniques
        .map((t, i) => {
          const info = techInfo(t.title);
          const pid = `tp-${i}`;
          return `<article class="tech tint-${info.cat}">
            <h3 class="tech-h"><button type="button" class="tech-toggle" data-action="toggle-tech" aria-expanded="false" aria-controls="${pid}">
              ${badge(info)}
              <span class="tech-names"><span class="tech-name">${esc(info.name)}</span>${info.sub ? `<span class="tech-sub">${esc(info.sub)}</span>` : ''}</span>
              <span class="tech-chev" aria-hidden="true">${icon('chevronDown', 18)}</span>
            </button></h3>
            <div class="tech-panel" id="${pid}" role="region" aria-label="${esc(info.name)}" inert>
              <div class="tech-inner"><div class="tech-parts">${t.parts.length ? t.parts.map(renderPart).join('') : emptyState('Nothing here yet', '', 'book', 'inline')}</div></div>
            </div>
          </article>`;
        })
        .join('');
      const n = x.techniques.length;
      const extra = n > 1 ? `<button type="button" class="text-btn" data-action="expand-all" aria-pressed="false">Expand all</button>` : '';
      return `<section class="dsec" id="${id}" ${labelled}>
        ${secHead(x, extra)}
        ${intro}
        ${n ? `<div class="tech-list">${items}</div>` : `<div class="card prose">${md(x.lines.join('\n'))}</div>`}
      </section>`;
    }

    if (x.kind === 'notes') {
      const items = x.items || [];
      const body = items.length
        ? `<ul class="notes-list">${items.map((i) => `<li>${mdInline(i)}</li>`).join('')}</ul>`
        : `<div class="prose">${md(x.lines.join('\n'))}</div>`;
      return `<section class="dsec" id="${id}" ${labelled}>
        ${secHead(x)}
        <div class="card notes-card"><span class="quote-mark" aria-hidden="true">“</span>${body}<p class="notes-sign">In my own words</p></div>
      </section>`;
    }

    if (x.kind === 'words') {
      return `<section class="dsec" id="${id}" ${labelled}>
        ${secHead(x, `<span class="meta">${x.words.length} word${x.words.length === 1 ? '' : 's'}</span>`)}
        <div class="card"><ul class="nw-list">${x.words
          .map(
            (w) => `<li>
              <p class="nw-line"><span class="nw-said">${mdInline(w.said)}</span><span class="nw-arrow" aria-label="becomes">→</span><span class="nw-term">${mdInline(w.term)}</span></p>
              ${w.note ? `<p class="nw-note">${mdInline(w.note)}</p>` : ''}
              ${exampleLine(w.example, w.main)}
            </li>`
          )
          .join('')}</ul></div>
      </section>`;
    }

    if (x.kind === 'next') {
      const items = x.items || [];
      return `<section class="dsec" id="${id}" ${labelled}>
        ${secHead(x)}
        <div class="card">${items.length ? `<ul class="todo light-todo">${items.map((i) => todoRow(i)).join('')}</ul>` : `<div class="prose">${md(x.lines.join('\n'))}</div>`}</div>
      </section>`;
    }

    // Conditioning, Body and anything else: white card; Pi Liang's parts get the lavender panel.
    return `<section class="dsec" id="${id}" ${labelled}>
      ${secHead(x)}
      <div class="card white-card-parts">${x.parts
        .map((p) => (p.kind === 'pi' ? renderPart(p) : `${p.label ? `<p class="panel-label">${esc(p.label)}</p>` : ''}<div class="prose">${md(p.lines.join('\n'))}</div>`))
        .join('')}</div>
    </section>`;
  }

  // ---------- Screens: Techniques ----------

  function renderTechniques() {
    const all = state.techniques;
    const learned = all.filter((t) => t.statusIdx >= 0);
    const upcoming = all.length - learned.length;
    const counts = STATUSES.map((_, i) => all.filter((t) => t.statusIdx === i).length);

    const header = `<header class="hero">
      <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Library</span></div>
      <h1 class="hero-title is-text">Techniques</h1>
      <p class="hero-sub">${all.length ? `<strong>${learned.length} learned</strong>${upcoming ? `<span class="sep"></span><span>${upcoming} not taught yet</span>` : ''}` : '<span>Everything the coach has taught</span>'}</p>
    </header>`;

    if (!all.length) {
      return `<section class="screen">${glow}${header}${emptyState('Nothing here yet', 'Techniques appear here once they are added to techniques.md.', 'target')}</section>`;
    }

    const summary = `<section class="card dark status-card" aria-label="Status summary">
      <div class="status-top">
        <div><div class="status-total">${learned.length}</div><div class="status-total-label">Techniques learned</div></div>
        ${upcoming ? `<span class="upnext">${upcoming} up next</span>` : ''}
      </div>
      <div class="status-bar" aria-hidden="true">${counts.map((c, i) => `<span class="s${i}${c ? '' : ' is-zero'}" style="flex-grow:${c || 0.0001}"></span>`).join('')}</div>
      <ul class="status-legend">${STATUSES.map((s, i) => `<li><span class="st-dot s${i}" aria-hidden="true"></span><span>${s}</span><b>${counts[i]}</b></li>`).join('')}</ul>
    </section>`;

    const filters = [{ key: 'all', label: 'All', n: all.length }]
      .concat(CATEGORIES.filter((c) => all.some((t) => t.cat.key === c.key)).map((c) => ({ key: c.key, label: c.label, n: all.filter((t) => t.cat.key === c.key).length })))
      .concat(state.categories.filter((c) => c.key === 'other').map((c) => ({ key: `other:${c.label}`, label: c.label, n: all.filter((t) => t.cat.label === c.label && t.cat.key === 'other').length })));

    if (!filters.some((f) => f.key === state.techFilter)) state.techFilter = 'all';

    return `<section class="screen">${glow}${header}
      ${summary}
      <section class="block" aria-labelledby="h-tlist">
        <div class="block-head"><h2 id="h-tlist">All techniques</h2></div>
        <div class="filters" role="group" aria-label="Filter by category">${filters
          .map((f) => `<button type="button" class="chip" data-action="filter" data-key="${esc(f.key)}" aria-pressed="${state.techFilter === f.key}">${esc(f.label)}<span class="chip-count">${f.n}</span></button>`)
          .join('')}</div>
        <div id="tgrid">${techGrid()}</div>
      </section>
    </section>`;
  }

  function techGrid() {
    const f = state.techFilter;
    const list = state.techniques.filter((t) =>
      f === 'all' ? true : f.startsWith('other:') ? t.cat.key === 'other' && t.cat.label === f.slice(6) : t.cat.key === f
    );
    if (!list.length) return emptyState('Nothing here yet', 'No techniques in this category yet.', 'target');
    return `<div class="tgrid">${list
      .map((t) => {
        const info = { num: t.num, name: t.short, title: t.name, cat: t.cat.key };
        const dots = [0, 1, 2, 3].map((i) => `<i${i <= t.statusIdx ? ' class="on"' : ''}></i>`).join('');
        const statusText = t.statusIdx >= 0 ? t.status : t.status || 'Not taught yet';
        return `<button type="button" class="tcard tint-${CATEGORIES.some((c) => c.key === t.cat.key) ? t.cat.key : 'other'}${t.statusIdx < 0 ? ' is-untaught' : ''}" data-action="open-tech" data-id="${t.id}" aria-haspopup="dialog" aria-label="${esc(t.name)}, ${esc(statusText)}">
          <span class="card-top">${badge(info)}<span class="arrow-btn light" aria-hidden="true">${icon('arrowUpRight', 18)}</span></span>
          <span class="tcard-name">${esc(t.short)}</span>
          ${t.sub ? `<span class="tcard-sub">${esc(t.sub)}</span>` : ''}
          ${t.thai ? `<span class="tcard-thai">${esc(t.thai)}</span>` : ''}
          <span class="tcard-foot">
            <span class="status-pill${t.statusIdx < 0 ? ' is-none' : ''}">${esc(statusText)}</span>
            <span class="dots" aria-hidden="true">${dots}</span>
          </span>
        </button>`;
      })
      .join('')}</div>`;
  }

  function sessionsFor(t) {
    return state.sessions.filter(
      (s) => s.techs.some((x) => namesMatch(t.name, x.title)) || (t.first && s.date === t.first) || (t.updated && s.date === t.updated && s.techs.length === 0)
    );
  }

  function techSheet(t) {
    const info = { num: t.num, name: t.short, title: t.name, cat: t.cat.key };
    const tint = CATEGORIES.some((c) => c.key === t.cat.key) ? t.cat.key : 'other';
    const sessions = sessionsFor(t);
    const drills = drillsFor(t);
    const ladder = STATUSES.map((s, i) => `<li class="${i < t.statusIdx ? 'on' : ''}${i === t.statusIdx ? ' current' : ''}">${s}${i === t.statusIdx ? '<span class="sr-only"> (current)</span>' : ''}</li>`).join('');
    const pics = picturesFor(t);
    return `<div class="sheet-hero">
        <div class="card-top">
          <span class="sheet-tags">${t.num ? badge(info) : ''}<span class="sheet-cat tint-${tint}">${esc(t.cat.label)}</span></span>
          <button type="button" class="icon-btn sheet-close" data-action="close-sheet" aria-label="Close">${icon('x', 20)}</button>
        </div>
        ${pics.length ? pictureFigure(pics[0], t, 0, 'is-sheet', pics.length > 1 ? `1 of ${pics.length} pictures` : '') : ''}
        <h2 class="sheet-title" id="sheet-title">${t.num ? `<span class="sr-only">${esc(t.num)} - </span>` : ''}${esc(t.short)}</h2>
        ${t.sub ? `<p class="sheet-thai" style="font-style:normal">${esc(t.sub)}</p>` : ''}
        ${t.thai ? `<p class="sheet-thai">${esc(t.thai)}</p>` : ''}
        <ol class="ladder" aria-label="Status: ${esc(t.status || 'Not taught yet')}">${ladder}</ol>
      </div>
      <div class="cue-card"><p class="k">Key cue</p><p class="v">${t.cue ? mdInline(t.cue) : 'Nothing here yet'}</p></div>
      <div class="facts">
        <div><p class="k">First taught</p><p class="v">${t.first ? esc(fmtISO(t.first) || t.first) : '-'}</p></div>
        <div><p class="k">Last updated</p><p class="v">${t.updated ? esc(fmtISO(t.updated) || t.updated) : '-'}</p></div>
      </div>
      ${drills.length ? `<div class="block">
        <div class="block-head"><h3 class="dsec-title" style="font-size:var(--fs-h3)">Home drill${drills.length === 1 ? '' : 's'}</h3><span class="meta">${drills.length}</span></div>
        <ul class="link-list">${drills
          .map((d) => `<li><a class="link-row drill-link" href="#/drills/${d.id}"><span class="dl-icon" aria-hidden="true">${icon('dumbbell', 18)}</span><span class="lr-text"><strong>${esc(d.title)}</strong>${d.fixes ? `<span>${mdInline(d.fixes)}</span>` : ''}</span><span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 18)}</span></a></li>`)
          .join('')}</ul>
      </div>` : ''}
      <div class="block">
        <div class="block-head"><h3 class="dsec-title" style="font-size:var(--fs-h3)">Sessions</h3><span class="meta">${sessions.length}</span></div>
        ${sessions.length
          ? `<ul class="link-list">${sessions
              .map(
                (s) => `<li><a class="link-row" href="#/session/${esc(s.date)}"><span class="lr-text"><strong>Day ${esc(s.day)}</strong><span>${esc(fmtLong(s.dateObj))}</span></span><span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 18)}</span></a></li>`
              )
              .join('')}</ul>`
          : emptyState('Nothing here yet', t.statusIdx < 0 ? 'Not taught yet. It will link here once a session covers it.' : 'No session mentions this yet.', 'calendar')}
      </div>`;
  }

  // ---------- Pictures ----------

  // data/pictures.json: { "<technique name from techniques.md>": [{ file, page, caption }] }.
  // Looked up by exact name first, then by the normalised name.
  function parsePictures(json) {
    const src = json && typeof json === 'object' && json.pictures && typeof json.pictures === 'object' ? json.pictures : json;
    const out = { exact: {}, norm: {} };
    if (!src || typeof src !== 'object') return out;
    for (const [name, list] of Object.entries(src)) {
      if (!Array.isArray(list)) continue;
      const pics = list
        .filter((p) => p && typeof p.file === 'string' && /^[\w./-]+\.(jpe?g|png|webp|gif|avif)$/i.test(p.file) && !p.file.includes('..'))
        .map((p) => ({
          file: p.file,
          page: typeof p.page === 'string' && /^https?:\/\//i.test(p.page) ? p.page : '',
          caption: typeof p.caption === 'string' ? p.caption.trim() : '',
          credit: typeof p.credit === 'string' ? p.credit.trim() : '',
          w: Number(p.width) || 0,
          h: Number(p.height) || 0,
        }));
      if (!pics.length) continue;
      out.exact[name.trim()] = pics;
      out.norm[normName(name)] = pics;
    }
    return out;
  }

  const picturesFor = (t) => (state.pictures.exact && (state.pictures.exact[t.name] || state.pictures.norm[normName(t.name)])) || [];

  // General rows like "Punching basics" aren't one move, so they get no picture.
  const pictureTechniques = () => state.techniques.filter((t) => t.cat.key !== 'combos' && !/\bbasics\b/i.test(t.name));

  const sourceHost = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; }
  };

  function pictureImg(p, t, i, cls = '') {
    const size = p.w && p.h ? ` width="${p.w}" height="${p.h}"` : '';
    return `<button type="button" class="pic-btn ${cls}" data-action="open-picture" data-id="${t.id}" data-i="${i}" aria-label="View full screen: ${esc(t.name)}${p.caption ? ` - ${esc(p.caption)}` : ''}">
      <img src="${esc(p.file)}" alt="${esc(p.caption || t.name)}"${size} loading="lazy" decoding="async">
    </button>`;
  }

  // Source link, plus the author and licence when the picture needs a credit (e.g. CC BY-SA).
  const sourceLink = (p) =>
    (p.page ? `<a class="pic-source" href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">${icon('externalLink', 14)}<span>${esc(sourceHost(p.page))}</span></a>` : '') +
    (p.credit ? `<span class="pic-credit">${esc(p.credit)}</span>` : '');

  function pictureFigure(p, t, i, cls = '', more = '') {
    return `<figure class="pic ${cls}">
      ${pictureImg(p, t, i)}
      <figcaption>${p.caption ? `<span class="pic-cap">${esc(p.caption)}</span>` : ''}<span class="pic-meta">${more ? `<span>${esc(more)}</span>` : ''}${sourceLink(p)}</span></figcaption>
    </figure>`;
  }

  function pictureCard(t) {
    const info = { num: t.num, name: t.short, title: t.name, cat: t.cat.key };
    const tint = CATEGORIES.some((c) => c.key === t.cat.key) ? t.cat.key : 'other';
    const pics = picturesFor(t);
    const [first, ...rest] = pics;
    return `<article class="pic-card tint-${tint}" aria-labelledby="pic-${t.id}">
      <div class="pic-head">
        ${badge(info)}
        <div class="pic-names"><h3 id="pic-${t.id}">${t.num ? `<span class="sr-only">${esc(t.num)} - </span>` : ''}${esc(t.short)}</h3>${t.sub ? `<span>${esc(t.sub)}</span>` : ''}</div>
        <button type="button" class="arrow-btn light" data-action="open-tech" data-id="${t.id}" aria-haspopup="dialog" aria-label="Open ${esc(t.name)}">${icon('arrowUpRight', 18)}</button>
      </div>
      ${first
        ? `${pictureFigure(first, t, 0, 'is-main')}${rest.length ? `<div class="pic-more">${rest.map((p, i) => pictureFigure(p, t, i + 1, 'is-thumb')).join('')}</div>` : ''}`
        : `<p class="pic-none">${icon('image', 18)}No picture yet</p>`}
    </article>`;
  }

  function renderPictures() {
    const list = pictureTechniques();
    const withPics = list.filter((t) => picturesFor(t).length).length;

    const header = `<header class="hero">
      <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Library</span></div>
      <h1 class="hero-title is-text">Pictures</h1>
      <p class="hero-sub">${list.length ? `<strong>${withPics} of ${list.length} techniques</strong><span class="sep"></span><span>Tap a picture to see it big</span>` : '<span>The right shape for each move</span>'}</p>
    </header>`;

    if (!list.length) {
      return `<section class="screen">${glow}${header}${emptyState('Nothing here yet', 'Pictures appear here once techniques are added to techniques.md.', 'image')}</section>`;
    }

    const groups = [];
    for (const t of list) {
      const key = `${t.cat.key}:${t.cat.key === 'other' ? t.cat.label : ''}`;
      let g = groups.find((x) => x.key === key);
      if (!g) { g = { key, cat: t.cat, items: [] }; groups.push(g); }
      g.items.push(t);
    }
    const order = (g) => { const i = CATEGORIES.findIndex((c) => c.key === g.cat.key); return i < 0 ? CATEGORIES.length : i; };
    groups.sort((a, b) => order(a) - order(b));

    return `<section class="screen">${glow}${header}
      ${groups
        .map((g, gi) => `<section class="block" aria-labelledby="h-pics-${gi}">
          <div class="block-head"><h2 id="h-pics-${gi}">${esc(g.cat.label)}</h2><span class="meta">${plural(g.items.length, 'technique')}</span></div>
          <div class="pic-list">${g.items.map(pictureCard).join('')}</div>
        </section>`)
        .join('')}
    </section>`;
  }

  // Full-screen view: one technique's pictures, with previous / next when there are more.
  const lightbox = document.getElementById('lightbox');
  const lb = { t: null, i: 0, ret: null, swiped: false };

  function lightboxHtml() {
    const pics = picturesFor(lb.t);
    const p = pics[lb.i];
    const many = pics.length > 1;
    return `<div class="lb-top">
        <span class="lb-title">${esc(lb.t.name)}${many ? `<span class="lb-count tabular">${lb.i + 1} / ${pics.length}</span>` : ''}</span>
        <button type="button" class="icon-btn lb-close" data-action="close-picture" aria-label="Close">${icon('x', 22)}</button>
      </div>
      <div class="lb-stage" data-action="close-picture">
        <img src="${esc(p.file)}" alt="${esc(p.caption || lb.t.name)}">
      </div>
      <div class="lb-foot">
        ${many ? `<button type="button" class="icon-btn lb-nav" data-action="picture-prev" aria-label="Previous picture"${lb.i === 0 ? ' disabled' : ''}>${icon('chevronLeft', 22)}</button>` : ''}
        <div class="lb-text">${p.caption ? `<p>${esc(p.caption)}</p>` : ''}${sourceLink(p)}</div>
        ${many ? `<button type="button" class="icon-btn lb-nav" data-action="picture-next" aria-label="Next picture"${lb.i === pics.length - 1 ? ' disabled' : ''}>${icon('chevronRight', 22)}</button>` : ''}
      </div>`;
  }

  function openPicture(t, i, trigger) {
    if (!picturesFor(t)[i]) return;
    if (lightbox.hidden) lb.ret = trigger || null;
    lb.t = t;
    lb.i = i;
    lightbox.innerHTML = lightboxHtml();
    lightbox.setAttribute('aria-label', `Picture: ${t.name}`);
    if (lightbox.hidden) {
      lightbox.hidden = false;
      document.body.classList.add('lightbox-open');
      [view, document.querySelector('.tabbar'), sheetLayer].forEach((el) => el.setAttribute('inert', ''));
      requestAnimationFrame(() => lightbox.classList.add('is-open'));
    }
    lightbox.querySelector('.lb-close').focus({ preventScroll: true });
  }

  function stepPicture(d) {
    const n = picturesFor(lb.t).length;
    const i = Math.min(n - 1, Math.max(0, lb.i + d));
    if (i === lb.i) return;
    openPicture(lb.t, i);
    const again = lightbox.querySelector(`[data-action="${d < 0 ? 'picture-prev' : 'picture-next'}"]:not([disabled])`) || lightbox.querySelector('.lb-close');
    again.focus({ preventScroll: true });
  }

  function closePicture() {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    lightbox.hidden = true;
    lightbox.innerHTML = '';
    document.body.classList.remove('lightbox-open');
    // The sheet may still be open underneath: keep the page behind it inert.
    sheetLayer.removeAttribute('inert');
    if (sheetLayer.hidden) {
      view.removeAttribute('inert');
      document.querySelector('.tabbar').removeAttribute('inert');
    }
    if (lb.ret && document.body.contains(lb.ret)) lb.ret.focus({ preventScroll: true });
    lb.ret = null;
    lb.t = null;
  }

  // ---------- Drills ----------

  const slug = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'drill';
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  // drills.md: one "## Drill name" per drill, then "- **Label:** value" bullets and a
  // numbered list under "How". Parsed by label, so order doesn't matter and missing
  // fields are fine.
  function parseDrills(raw) {
    const found = [];
    let d = null;
    let field = null;
    for (const line of clean(raw).split('\n')) {
      const h = line.match(/^##\s+(.+?)\s*$/);
      if (h) { d = { title: h[1], fields: {}, steps: [] }; found.push(d); field = null; continue; }
      if (!d) continue;
      const f = line.match(/^\s*[-*]\s+\*\*([^*]+?)\*\*\s*:?\s*(.*)$/);
      if (f) { field = f[1].replace(/:\s*$/, '').trim().toLowerCase(); d.fields[field] = f[2].trim(); continue; }
      const step = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (step && field && /^(how|steps?)/.test(field)) { d.steps.push(step[1].trim()); continue; }
      if (line.trim() && field && /^\s{2,}\S/.test(line)) {
        if (d.steps.length && /^(how|steps?)/.test(field)) d.steps[d.steps.length - 1] += ' ' + line.trim();
        else d.fields[field] = `${d.fields[field]} ${line.trim()}`.trim();
      }
    }
    const used = new Set();
    return found.map((x) => {
      const get = (re) => { const k = Object.keys(x.fields).find((key) => re.test(key)); return k ? x.fields[k] : ''; };
      const from = get(/^from/);
      const dayM = from.match(/day\s*(\d+)/i);
      const how = get(/^(how|steps?)/);
      let id = slug(x.title);
      while (used.has(id)) id += '-2';
      used.add(id);
      return {
        id,
        title: x.title,
        fixes: get(/^fix/),
        cue: get(/cue/),
        techText: get(/^technique/),
        date: (from.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || '',
        day: dayM ? dayM[1] : '',
        status: /fixed/i.test(get(/^status/)) ? 'fixed' : 'active',
        dose: get(/^dose/),
        steps: x.steps.length ? x.steps : how ? [how] : [],
      };
    });
  }

  // "1 - Jab, 2 - Cross" -> technique rows; "all punches" -> every row in that category.
  function drillLinks(d) {
    return d.techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label) => {
        const all = label.match(/^all\s+(.+)$/i);
        const cat = all ? CATEGORIES.find((c) => c.match.test(all[1].toLowerCase())) : null;
        if (cat) return { kind: 'cat', label: label.charAt(0).toUpperCase() + label.slice(1), cat, techs: state.techniques.filter((t) => t.cat.key === cat.key) };
        const t = findTechnique(label);
        return t ? { kind: 'tech', label, tech: t, techs: [t] } : { kind: 'text', label, techs: [] };
      });
  }

  // "Done today" ticks: { drillId: ['YYYY-MM-DD', ...] } in localStorage. If storage is
  // blocked, ticks still work for this visit.
  const DONE_KEY = 'muay-thai-log:drills-done';
  let doneCache = null;

  function doneMap() {
    if (!doneCache) {
      try { doneCache = JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch (e) { doneCache = {}; }
      if (!doneCache || typeof doneCache !== 'object' || Array.isArray(doneCache)) doneCache = {};
    }
    return doneCache;
  }

  const doneDates = (id) => (Array.isArray(doneMap()[id]) ? doneMap()[id] : []);
  const isDoneToday = (id) => doneDates(id).includes(toISO(today()));

  function toggleDone(id) {
    const t = toISO(today());
    const was = isDoneToday(id);
    const list = doneDates(id).filter((x) => x !== t);
    if (!was) list.push(t);
    doneMap()[id] = list.sort();
    try { localStorage.setItem(DONE_KEY, JSON.stringify(doneMap())); } catch (e) { /* storage blocked - keep it for this visit */ }
  }

  const activeDrills = () => state.drills.filter((d) => d.status === 'active');
  const drillsFor = (t) => activeDrills().filter((d) => d.techIds.has(t.id));

  function renderDrills(focusId) {
    const all = state.drills;
    const active = activeDrills();
    const fixed = all.length - active.length;
    const focus = focusId ? all.find((d) => d.id === focusId) : null;
    if (focus && state.drillFilter !== 'all' && state.drillFilter !== focus.status) state.drillFilter = 'all';

    const header = `<header class="hero">
      <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Practice</span></div>
      <h1 class="hero-title is-text">Home drills</h1>
      <p class="hero-sub">${all.length ? `<strong>${plural(active.length, 'active drill')}</strong>${fixed ? `<span class="sep"></span><span>${fixed} fixed</span>` : ''}` : '<span>Short drills that fix what the coach corrects</span>'}</p>
    </header>`;

    if (!all.length) {
      return `<section class="screen">${glow}${header}${timerEntryCard()}${callerEntryCard()}${emptyState('Nothing here yet', 'Home drills for the mistakes your coach corrects will show up here.', 'dumbbell')}</section>`;
    }

    const filters = [
      { key: 'active', label: 'Active', n: active.length },
      { key: 'fixed', label: 'Fixed', n: fixed },
      { key: 'all', label: 'All', n: all.length },
    ];

    return `<section class="screen">${glow}${header}
      ${timerEntryCard()}
      ${callerEntryCard()}
      <div id="drill-today">${drillToday()}</div>
      <section class="block" aria-labelledby="h-drills">
        <div class="block-head"><h2 id="h-drills">Drills</h2><span class="meta">Tick when done</span></div>
        <div class="filters" role="group" aria-label="Filter drills">${filters
          .map((f) => `<button type="button" class="chip" data-action="drill-filter" data-key="${f.key}" aria-pressed="${state.drillFilter === f.key}">${f.label}<span class="chip-count">${f.n}</span></button>`)
          .join('')}</div>
        <div id="drill-list">${drillList()}</div>
      </section>
    </section>`;
  }

  // Near-black summary card: how many active drills are ticked today.
  function drillToday() {
    const active = activeDrills();
    if (!active.length) return '';
    const done = active.filter((d) => isDoneToday(d.id)).length;
    return `<section class="card dark drill-today" aria-label="Today: ${done} of ${active.length} drills done">
      <div class="dt-row">
        <div><span class="dt-num">${done}<small> / ${active.length}</small></span><span class="dt-label">done today</span></div>
        <span class="dt-dots" aria-hidden="true">${active.map((d) => `<i${isDoneToday(d.id) ? ' class="on"' : ''}></i>`).join('')}</span>
      </div>
      <p class="dt-hint">${done === active.length ? 'All done for today. Rest well.' : 'A few minutes a day stops a mistake becoming a habit.'}</p>
    </section>`;
  }

  function drillList() {
    const f = state.drillFilter;
    const list = state.drills.filter((d) => f === 'all' || d.status === f);
    if (!list.length) {
      return f === 'fixed'
        ? emptyState('No fixed drills yet', 'A drill moves here once your coach stops correcting that mistake.', 'check')
        : emptyState('Nothing to practise', 'Every drill is marked fixed. New ones appear when the coach corrects something.', 'dumbbell');
    }
    return `<div class="drill-list">${list.map(drillCard).join('')}</div>`;
  }

  function drillCard(d) {
    const isActive = d.status === 'active';
    const done = isActive && isDoneToday(d.id);
    const days = doneDates(d.id).length;
    const session = d.date ? sessionByDate(d.date) : null;
    const chips = d.links.map((l) => {
      if (l.kind === 'tech') {
        const t = l.tech;
        return `<button type="button" class="chip-sm chip-tap tint-${CATEGORIES.some((c) => c.key === t.cat.key) ? t.cat.key : 'other'}" data-action="open-tech" data-id="${t.id}" aria-haspopup="dialog">${t.num ? `<span class="chip-n">${esc(t.num)}</span>` : ''}${esc(t.short)}</button>`;
      }
      if (l.kind === 'cat') return `<button type="button" class="chip-sm chip-tap tint-${l.cat.key}" data-action="go-category" data-key="${l.cat.key}">${esc(l.label)}</button>`;
      return `<span class="chip-sm">${esc(l.label)}</span>`;
    });
    if (d.day || d.date) {
      const label = d.day ? `Day ${d.day}` : fmtISO(d.date);
      chips.push(session
        ? `<a class="chip-sm chip-tap chip-day" href="#/session/${esc(session.date)}" aria-label="From ${esc(label)}">${icon('calendar', 13, 2)}${esc(label)}</a>`
        : `<span class="chip-sm chip-day">${icon('calendar', 13, 2)}${esc(label)}</span>`);
    }
    const foot = isActive || days
      ? `<p class="drill-foot">${icon('flame', 15)}<span>${days ? `Practised ${plural(days, 'day')}` : 'Not practised yet'}</span>${done ? '<span class="sep"></span><strong>Done today</strong>' : ''}</p>`
      : '';
    return `<article class="card drill${isActive ? '' : ' is-fixed'}" id="drill-${d.id}" aria-labelledby="dn-${d.id}">
      <div class="drill-top">
        <div class="drill-heading">
          <p class="drill-name" id="dn-${d.id}">${esc(d.title)}</p>
          ${d.fixes ? `<h3 class="drill-fixes"><span class="sr-only">Fixes: </span>${mdInline(d.fixes)}</h3>` : ''}
        </div>
        ${isActive
          ? `<button type="button" class="done-btn${done ? ' is-done' : ''}" data-action="drill-done" data-id="${d.id}" aria-pressed="${done}" aria-label="Done today: ${esc(d.title)}">${icon('check', 22, 2.5)}</button>`
          : `<span class="fixed-badge">${icon('check', 14, 2.5)}Fixed</span>`}
      </div>
      ${chips.length ? `<div class="chips drill-chips">${chips.join('')}</div>` : ''}
      ${d.cue ? `<div class="drill-cue"><p class="panel-label">Coach's cue</p><p class="drill-cue-text">${mdInline(d.cue)}</p></div>` : ''}
      ${d.dose ? `<p class="drill-dose">${icon('timer', 16)}<span><b>Dose</b> ${mdInline(d.dose)}</span></p>` : ''}
      ${d.steps.length ? `<div class="drill-how">
        <button type="button" class="how-toggle" data-action="toggle-how" aria-expanded="false" aria-controls="how-${d.id}">
          <span class="how-label">How to do it</span><span class="meta">${plural(d.steps.length, 'step')}</span>
          <span class="tech-chev" aria-hidden="true">${icon('chevronDown', 18)}</span>
        </button>
        <div class="how-panel" id="how-${d.id}" inert><div class="how-inner"><ol class="how-steps">${d.steps.map((s) => `<li>${mdInline(s)}</li>`).join('')}</ol></div></div>
      </div>` : ''}
      ${foot}
    </article>`;
  }

  // Compact Home card: how many drills to practise and how many are ticked today.
  function drillsHomeCard() {
    const active = activeDrills();
    if (!active.length) return '';
    const done = active.filter((d) => isDoneToday(d.id)).length;
    const sub = done ? `${done} of ${active.length} done today` : 'None done yet today';
    return `<a class="card drills-home" href="#/drills" aria-label="Home drills: ${plural(active.length, 'drill')} to practise, ${sub}">
      <span class="dh-icon" aria-hidden="true">${icon('dumbbell', 22)}</span>
      <span class="dh-text"><strong>${plural(active.length, 'drill')} to practise</strong><span>${sub}</span></span>
      <span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 20)}</span>
    </a>`;
  }

  // ---------- Combo caller ----------
  // A voice calls combos while Linh shadowboxes, in rounds with rests: punches as numbers
  // ("one, two"), leg strikes as words ("teep", "knee", "kick").
  // Pool: "My combos" (Combos table in techniques.md) + "All basics" (combos.md).

  const PUNCHES = { 1: 'jab', 2: 'cross', 3: 'lead hook', 4: 'rear hook', 5: 'lead uppercut', 6: 'rear uppercut' };
  const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  // Words in a combo code. weight = how many punches it counts as in the pace gap.
  const STRIKE_WORDS = {
    teep: { name: 'lead teep', clip: 'teep', weight: 2 },
    knee: { name: 'rear knee', clip: 'knee', weight: 2 },
    'switch knee': { name: 'switch knee', clip: 'switch-knee', weight: 2 },
    kick: { name: 'rear kick', clip: 'kick', weight: 2 },
    'fake teep': { name: 'fake teep', clip: 'fake-teep', weight: 1 },
    grab: { name: 'neck grab', clip: 'grab', weight: 1 },
  };
  const PACES = { slow: { label: 'Slow', ms: 5000 }, medium: { label: 'Medium', ms: 3500 }, fast: { label: 'Fast', ms: 2500 } };
  const FIRST_CALL_GAP_MS = 1500; // the first combo of a round: this long after "Round N" has ended
  const WARN_MS = 10000; // two clacks 10 seconds before the round ends
  const ONE_LINE_MAX = 7; // longer calls go on two lines in the big type ("1-6-3-2" is 7)

  // "1-2 (jab-cross)" -> "1-2"
  const comboCode = (s) => {
    const m = String(s || '').match(/^\s*(\d(?:\s*-\s*\d)*)(?!\d)/);
    return m ? m[1].replace(/\s+/g, '') : '';
  };
  // A combo code is its strikes joined by "-": "1-2", "teep-1-2-knee", "fake teep-kick".
  const comboTokens = (code) => code.split('-').map((t) => t.trim()).filter(Boolean);
  const isPunch = (t) => /^\d$/.test(t);
  const isToken = (t) => isPunch(t) || Object.prototype.hasOwnProperty.call(STRIKE_WORDS, t);
  const tokenName = (t) => (isPunch(t) ? PUNCHES[t] || t : STRIKE_WORDS[t] ? STRIKE_WORDS[t].name : t);
  const tokenWord = (t) => (isPunch(t) ? NUM_WORDS[+t] || t : t);
  const tokenClip = (t) => (isPunch(t) ? NUM_WORDS[+t] : STRIKE_WORDS[t] ? STRIKE_WORDS[t].clip : '');
  const comboSlug = (code) => code.replace(/\s+/g, '-'); // file name: combo-fake-teep-kick.m4a
  const punchNames = (code) => comboTokens(code).map(tokenName).join(', ');
  const spokenCombo = (code) => comboTokens(code).map(tokenWord).join(', ');
  const comboWeight = (code) => comboTokens(code).reduce((n, t) => n + (STRIKE_WORDS[t] ? STRIKE_WORDS[t].weight : 1), 0);

  // How a combo reads on screen: punches stay together as one burst, words apart.
  // "teep-1-2-knee" -> ["teep", "1-2", "knee"]
  function comboGroups(code) {
    const groups = [];
    let run = [];
    for (const t of comboTokens(code)) {
      if (isPunch(t)) { run.push(t); continue; }
      if (run.length) { groups.push(run.join('-')); run = []; }
      groups.push(t);
    }
    if (run.length) groups.push(run.join('-'));
    return groups;
  }
  const comboLabel = (code) => comboGroups(code).join(' ');
  // Width of a line in digit widths, for the big type's size: letters and spaces are narrower.
  const typeWidth = (line) => [...line].reduce((w, ch) => w + (/[a-z ]/.test(ch) ? 0.88 : 1), 0);

  // Big type: one line up to ONE_LINE_MAX characters, else two lines split between
  // groups (never inside "switch knee"), as even as possible.
  function comboLines(code) {
    const g = comboGroups(code);
    const one = g.join(' ');
    if (one.length <= ONE_LINE_MAX || g.length < 2) return [one];
    let best = null;
    for (let i = 1; i < g.length; i++) {
      const lines = [g.slice(0, i).join(' '), g.slice(i).join(' ')];
      const w = Math.max(...lines.map((l) => l.length));
      if (!best || w < best.w) best = { w, lines };
    }
    return best.lines;
  }

  // Combos.md cell -> code: "1-2" -> "1-2", "Fake teep - kick" -> "fake teep-kick".
  function tableCode(cell) {
    const tokens = comboTokens(stripMd(cell).toLowerCase().replace(/\s+/g, ' '));
    return tokens.length && tokens.every(isToken) ? tokens.join('-') : comboCode(stripMd(cell));
  }

  // One part of a coach combo in techniques.md -> a strike word, or null.
  function strikeWord(part) {
    const p = part.replace(/\s+/g, ' ').trim();
    if (/^fake teep$/.test(p)) return 'fake teep';
    if (/^switch knee$/.test(p)) return 'switch knee';
    if (/^(?:(?:lead|left|front) )?teep$/.test(p)) return 'teep';
    if (/^(?:(?:rear|right|straight) )*knee$/.test(p)) return 'knee';
    if (/^(?:(?:rear|right) )?(?:(?:body|head|low|middle) )?(?:round(?:house)? )?kick$/.test(p)) return 'kick';
    if (/^(?:neck )?grab$/.test(p)) return 'grab';
    return null;
  }

  // A coach combo -> { code, strikes }. "1-2 + right knee" -> "1-2-knee";
  // "Cross + right kick (2 + right kick)" -> "2-kick". If a part has no call word
  // (a check, a step back, a dip...), only the leading punch numbers are called, as before.
  function myCombo(name) {
    const s = stripMd(name).toLowerCase();
    const paren = ((s.match(/\(([^)]*)\)/) || [])[1] || '').trim();
    const main = s.replace(/\([^)]*\)/g, ' ').trim();
    const src = !/^\d/.test(main) && /^\d/.test(paren) ? paren : main;
    const tokens = [];
    const names = [];
    for (const part of src.split('+').map((p) => p.trim())) {
      const nums = part.match(/^(\d(?:\s*-\s*\d)*)(?:\s+to the (?:body|head))?$/);
      const word = nums ? null : strikeWord(part);
      if (nums) {
        const n = nums[1].replace(/\s+/g, '').split('-');
        tokens.push(...n);
        names.push(...n.map(tokenName));
      } else if (word) {
        tokens.push(word);
        names.push(part.replace(/\s+/g, ' '));
      } else {
        const code = comboCode(name);
        return code ? { code, strikes: punchNames(code) } : null;
      }
    }
    return tokens.length ? { code: tokens.join('-'), strikes: names.join(', ') } : null;
  }

  // combos.md has one table per kind (punch basics; teep and knee combos), each read by header.
  function parseCombos(raw) {
    const blocks = [];
    let cur = null;
    for (const l of clean(raw).split('\n')) {
      if (/^\s*\|/.test(l)) { if (!cur) blocks.push((cur = [])); cur.push(l); } else cur = null;
    }
    return blocks.flatMap((lines) => {
      const { head, rows } = parseTable(lines);
      if (!head.length) return [];
      const iCombo = Math.max(0, colIndex(head, /combo/));
      const iStrikes = colIndex(head, /punch|strike/);
      const iCall = colIndex(head, /call/);
      const iRange = colIndex(head, /range/);
      const get = (r, i) => (i >= 0 ? stripMd(r[i]) : '');
      return rows
        .map((r) => ({ code: tableCode(r[iCombo]), punches: get(r, iStrikes), call: get(r, iCall), range: get(r, iRange) }))
        .filter((c) => c.code);
    });
  }

  // Union of my combos and the basics, deduplicated by the code.
  function buildComboPool(basics) {
    const pool = new Map();
    for (const t of state.techniques.filter((x) => x.cat.key === 'combos')) {
      const m = myCombo(t.name);
      if (m && !pool.has(m.code)) pool.set(m.code, { code: m.code, punches: m.strikes, call: spokenCombo(m.code), range: '', mine: true, basic: false });
    }
    for (const b of basics) {
      const c = pool.get(b.code);
      if (c) Object.assign(c, { basic: true, punches: b.punches || c.punches, call: b.call || c.call, range: b.range });
      else pool.set(b.code, { code: b.code, punches: b.punches || punchNames(b.code), call: b.call || spokenCombo(b.code), range: b.range, mine: false, basic: true });
    }
    return [...pool.values()];
  }

  // Settings, remembered per device.
  const CALLER_KEY = 'muay-thai-log:caller';
  const CALLER_DEFAULTS = { rounds: 3, roundMin: 2, rest: 30, pace: 'medium', set: 'mine', off: [] };
  let callerSettingsCache = null;

  function callerSettings() {
    if (!callerSettingsCache) {
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(CALLER_KEY) || '{}') || {}; } catch (e) { saved = {}; }
      const pick = (v, ok, d) => (ok.includes(v) ? v : d);
      callerSettingsCache = {
        rounds: pick(saved.rounds, [1, 2, 3, 4, 5], CALLER_DEFAULTS.rounds),
        roundMin: pick(saved.roundMin, [1, 2, 3], CALLER_DEFAULTS.roundMin),
        rest: pick(saved.rest, [30, 60], CALLER_DEFAULTS.rest),
        pace: pick(saved.pace, Object.keys(PACES), CALLER_DEFAULTS.pace),
        set: pick(saved.set, ['mine', 'all'], CALLER_DEFAULTS.set),
        off: Array.isArray(saved.off) ? saved.off.filter((x) => typeof x === 'string') : [],
      };
    }
    return callerSettingsCache;
  }

  function saveCallerSettings() {
    try { localStorage.setItem(CALLER_KEY, JSON.stringify(callerSettings())); } catch (e) { /* storage blocked - settings last for this visit */ }
  }

  const listedCombos = (set) => state.combos.filter((c) => (set.set === 'mine' ? c.mine : true));
  const activeCombos = (set) => listedCombos(set).filter((c) => !set.off.includes(c.code));
  // A teep, knee or kick counts as 2 punches (a fake teep or grab as 1).
  const gapFor = (code, base) => base + 600 * Math.max(0, comboWeight(code) - 2);

  // Engine state. One 100ms interval drives everything, measured with performance.now(),
  // so pausing freezes the round clock and the calls together.
  const caller = { s: null, timer: null, wake: null, voice: null, result: null, seq: 0 };

  function callerEvent(type, detail = {}) {
    // Lets tests (and future features) follow the caller without real audio.
    window.dispatchEvent(new CustomEvent('combo-caller', { detail: { type, t: performance.now(), ...detail } }));
  }

  // --- Fallback player: recorded clips as <audio> media ---
  // Used only when Web Audio (below) isn't available or a buffer failed to decode; it
  // falls back to speechSynthesis in turn. Clips are made on a Mac with
  // audio/make_audio.py (voice: macOS "Samantha", 220 words per minute).
  const VOICE_CLIPS = ['one', 'two', 'three', 'four', 'five', 'six', 'teep', 'knee', 'switch-knee', 'kick', 'fake-teep', 'grab', 'round-one', 'round-two', 'round-three', 'round-four', 'round-five', 'rest', 'done'];
  const SFX_CLIPS = ['bell', 'bell-end', 'clack', 'gong', 'gong-end'];
  const CLIP_GAP_MS = 80; // between chained numbers: "one" - "two" - "three"
  const ROUND_LINE_DELAY_MS = 450; // "Round one" just after the start bell
  const END_LINE_DELAY_MS = 900; // "Rest" / "Done" after the three end strikes
  const clips = {};

  function clip(name) {
    if (!clips[name]) {
      const el = new Audio(`audio/${SFX_CLIPS.includes(name) ? 'sfx' : 'voice'}/${name}.m4a`);
      el.preload = 'auto';
      const c = { el, failed: false, active: false };
      el.addEventListener('error', () => { c.failed = true; });
      clips[name] = c;
    }
    return clips[name];
  }

  // Inside the Start tap: load every clip and touch it once, so iPhone lets the page
  // play it later without another tap.
  function unlockClips(names = [...VOICE_CLIPS, ...SFX_CLIPS, ...[...wa.comboFiles].map((c) => `combo-${comboSlug(c)}`)]) {
    names.forEach((name) => {
      const c = clip(name);
      if (c.unlocked || c.active) return;
      try {
        c.el.muted = true;
        const p = c.el.play();
        const settle = () => {
          if (!c.active) { c.el.pause(); c.el.currentTime = 0; }
          c.el.muted = false;
          c.unlocked = true;
        };
        if (p && typeof p.then === 'function') p.then(settle, () => { c.el.muted = false; });
        else settle();
      } catch (e) {
        c.el.muted = false;
      }
    });
  }

  // Fallback voice, only used when a clip can't load or play.
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
    const novelty = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandpa|grandma|eddy|flo|reed|rocko|sandy|shelley/i;
    const natural = /samantha|daniel|karen|moira|serena|tessa|ava|allison|susan|evan|nathan|google (us|uk) english|microsoft (aria|jenny|guy|libby|ryan)/i;
    const score = (v) => (v.localService ? 3 : 0) + (/^en[-_](us|gb)$/i.test(v.lang) ? 2 : 0) + (natural.test(v.name) ? 3 : 0) + (/enhanced|premium|natural/i.test(v.name) ? 2 : 0) - (novelty.test(v.name) ? 10 : 0);
    return voices.sort((a, b) => score(b) - score(a))[0] || null;
  }

  function speakFallback(text) {
    callerEvent('fallback', { text });
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      if (!caller.voice) caller.voice = pickVoice();
      if (caller.voice) u.voice = caller.voice;
      u.lang = caller.voice ? caller.voice.lang : 'en-US';
      u.rate = 1.1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* no voice at all - the screen still shows every call */ }
  }

  function stopVoice() {
    stopWaVoice();
    caller.seq++; // any running chain stops at its next step
    Object.keys(clips).filter((name) => !SFX_CLIPS.includes(name)).forEach((name) => {
      const c = clips[name];
      if (c.active) { c.active = false; c.el.pause(); c.el.currentTime = 0; }
    });
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  // Play voice clips one after another; onDone runs when the last one has finished
  // (or straight away if the fallback voice had to be used).
  function voice(names, text, onDone = () => {}) {
    stopVoice();
    const token = caller.seq;
    callerEvent('say', { text, clips: names });
    const fallback = () => {
      if (token !== caller.seq) return;
      caller.seq++;
      speakFallback(text);
      onDone();
    };
    if (names.some((n) => clip(n).failed)) return fallback();
    let i = 0;
    const step = () => {
      if (token !== caller.seq) return;
      if (i >= names.length) return onDone();
      const name = names[i++];
      const c = clip(name);
      if (c.failed) return fallback();
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(watchdog);
        c.active = false;
        if (token !== caller.seq) return;
        if (i < names.length) setTimeout(step, CLIP_GAP_MS);
        else onDone();
      };
      // If "ended" never arrives (a stalled clip), carry on anyway.
      const watchdog = setTimeout(finish, ((Number.isFinite(c.el.duration) && c.el.duration) || 1) * 1000 + 700);
      c.active = true;
      c.el.muted = false;
      try { c.el.currentTime = 0; } catch (e) { /* not loaded yet */ }
      c.el.addEventListener('ended', finish, { once: true });
      callerEvent('clip', { name });
      let p;
      try { p = c.el.play(); } catch (e) { p = Promise.reject(e); }
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (finished) return;
          finished = true;
          clearTimeout(watchdog);
          c.active = false;
          // Refused after it had already started: don't say it a second time.
          if (c.el.currentTime > 0.05) { if (token === caller.seq) onDone(); return; }
          fallback();
        });
      }
    };
    step();
  }

  function sound(kind, at) {
    if (waReady([kind])) {
      callerEvent(kind, { player: 'webaudio' });
      try {
        const src = wa.ctx.createBufferSource();
        src.buffer = wa.buffers[kind];
        src.connect(wa.ctx.destination);
        src.start(Math.max(at || 0, wa.ctx.currentTime + 0.01));
      } catch (e) { /* bells are a bonus */ }
      return;
    }
    callerEvent(kind, { player: 'media' });
    const c = clip(kind);
    if (c.failed) return;
    try {
      c.active = true; // so the unlock step in the Start tap leaves the first bell playing
      c.unlocked = true;
      c.el.addEventListener('ended', () => { c.active = false; }, { once: true });
      c.el.muted = false;
      c.el.currentTime = 0;
      const p = c.el.play();
      if (p && typeof p.catch === 'function') p.catch(() => { c.active = false; });
    } catch (e) { c.active = false; /* the screen keeps working without bells */ }
  }

  const wordClips = (code) => comboTokens(code).map(tokenClip).filter((w) => VOICE_CLIPS.includes(w));
  const roundClip = (n) => (VOICE_CLIPS.includes(`round-${NUM_WORDS[n]}`) ? [`round-${NUM_WORDS[n]}`] : []);

  // Run a line a moment later, unless the session was stopped or paused in between.
  function later(ms, fn) {
    const s = caller.s;
    const token = caller.seq;
    setTimeout(() => { if (caller.s === s && caller.seq === token && !(s && s.paused)) fn(); }, ms);
  }

  // --- Web Audio player (main) ---
  // Linh's iPhone retests: live speech glitched, and chained <audio> clips started late
  // and unevenly, so a combo broke up and ran into the next call. Now every combo is ONE
  // recorded phrase (audio/voice/combo-1-2-5-2.m4a), decoded once and started exactly
  // on the audio clock. If a combo file is missing, its number clips are chained instead.
  const LEAD_S = 0.06; // start sounds just ahead on the audio clock
  const NUM_GAP_S = 0.06; // between chained number clips (missing combo file only)
  const LOOKAHEAD_MS = 200; // a call is queued this early so it starts exactly on time
  const WARM_S = 0.3; // silent warm-up buffer in the Start tap; the first bell comes after it
  const READY_TIMEOUT_MS = 10000; // "Getting ready..." never waits longer than this
  const wa = { ctx: null, buffers: {}, loading: null, comboFiles: new Set(), voice: [], silent: null, warmEnd: 0 };

  const clipPath = (name) => `audio/${SFX_CLIPS.includes(name) || name === 'silence' ? 'sfx' : 'voice'}/${name}.m4a`;
  const AudioCtx = () => window.AudioContext || window.webkitAudioContext;

  function decode(ctx, data) {
    return new Promise((resolve, reject) => {
      const p = ctx.decodeAudioData(data, resolve, reject); // Safari's older callback form too
      if (p && typeof p.then === 'function') p.then(resolve, reject);
    });
  }

  // Fetch and decode every clip once. Runs when the caller screen opens: an
  // OfflineAudioContext decodes without a tap, and the buffers play in the real context.
  function loadBuffers() {
    if (wa.loading) return wa.loading;
    if (!AudioCtx()) return Promise.resolve();
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    let decoder = null;
    try { decoder = OAC ? new OAC(1, 1, 48000) : null; } catch (e) { decoder = null; }
    decoder = decoder || wa.ctx;
    if (!decoder) return Promise.resolve(); // decode after the Start tap instead
    wa.loading = fetch('audio/voice/combos.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((m) => {
        (Array.isArray(m.combos) ? m.combos : []).forEach((c) => wa.comboFiles.add(c));
        const names = [...VOICE_CLIPS, ...SFX_CLIPS, ...[...wa.comboFiles].map((c) => `combo-${comboSlug(c)}`)];
        return Promise.all(names.map((name) => fetch(clipPath(name))
          .then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
          .then((data) => decode(decoder, data))
          .then((buf) => { wa.buffers[name] = buf; })
          .catch(() => { /* this clip uses a fallback */ })));
      })
      .then(() => callerEvent('buffers', { count: Object.keys(wa.buffers).length }));
    return wa.loading;
  }

  // Inside the Start tap (iPhone's rule for sound).
  function startAudioSession(load = loadBuffers) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
    // A silent looping <audio> keeps iPhone in media playback, so the silent switch
    // doesn't mute Web Audio. Stopped on Stop and after "Done".
    try {
      if (!wa.silent) { wa.silent = new Audio(clipPath('silence')); wa.silent.loop = true; wa.silent.preload = 'auto'; }
      const p = wa.silent.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* no silent loop - the switch may mute sound */ }
    const AC = AudioCtx();
    if (AC && !wa.ctx) { try { wa.ctx = new AC(); } catch (e) { wa.ctx = null; } }
    if (wa.ctx) {
      if (wa.ctx.state !== 'running') { try { wa.ctx.resume(); } catch (e) { /* ignore */ } }
      try { // a short silent buffer, played in the tap, unlocks and warms up iPhone's audio
        const src = wa.ctx.createBufferSource();
        src.buffer = wa.ctx.createBuffer(1, Math.round(22050 * WARM_S), 22050);
        src.connect(wa.ctx.destination);
        src.start(0);
        wa.warmEnd = wa.ctx.currentTime + WARM_S;
      } catch (e) { wa.warmEnd = 0; }
    }
    load();
  }

  function stopAudioSession() {
    try { if (wa.silent) wa.silent.pause(); } catch (e) { /* ignore */ }
  }

  const waReady = (names) => !!wa.ctx && names.length > 0 && names.every((n) => wa.buffers[n]);
  const clipsLength = (names) => names.reduce((t, n, i) => t + wa.buffers[n].duration + (i ? NUM_GAP_S : 0), 0);
  const callClips = (code) => (wa.comboFiles.has(code) ? [`combo-${comboSlug(code)}`] : wordClips(code));

  function stopWaVoice() {
    wa.voice.forEach((src) => { src.onended = null; try { src.stop(); } catch (e) { /* already stopped */ } });
    wa.voice = [];
  }

  // One voice at a time: stop whatever is playing, then schedule `names` back to back
  // from audio time `at`. onEnd(audioTime) runs when the last one has really ended.
  function waVoice(names, at, onEnd) {
    const ctx = wa.ctx;
    stopWaVoice();
    let t = Math.max(at || 0, ctx.currentTime + LEAD_S);
    const start = t;
    const srcs = names.map((name, i) => {
      const src = ctx.createBufferSource();
      src.buffer = wa.buffers[name];
      src.connect(ctx.destination);
      src.start(t);
      t += src.buffer.duration + (i < names.length - 1 ? NUM_GAP_S : 0);
      return src;
    });
    const last = srcs[srcs.length - 1];
    last.onended = () => {
      if (wa.voice[wa.voice.length - 1] !== last) return;
      wa.voice = [];
      if (onEnd) onEnd(ctx.currentTime);
    };
    wa.voice = srcs;
    return { start, end: t, sources: srcs.length };
  }

  // Round lines, "Rest", "Done": Web Audio if ready, else the <audio> player, else speech.
  function line(name, text) {
    if (waReady([name])) {
      callerEvent('say', { text, clips: [name], player: 'webaudio' });
      waVoice([name]);
    } else {
      voice([name], text);
    }
  }

  // Between the Start tap and the first bell ("Getting ready..."): every sound this
  // session needs is decoded, and the audio clock is really running - it has moved past
  // the warm-up buffer. Linh's iPhone doubled the first combo of each round when sound
  // started while the audio was still getting going or a clip wasn't decoded yet.
  function neededClips(set, pool) {
    const names = ['bell', 'bell-end', 'clack', 'rest', 'done'];
    for (let n = 1; n <= set.rounds; n++) names.push(...roundClip(n));
    pool.forEach((c) => names.push(...callClips(c.code)));
    return [...new Set(names)];
  }

  async function prepareAudio(set, pool) {
    if (!wa.ctx) return; // no Web Audio: the <audio> player needs no decoding
    const deadline = performance.now() + READY_TIMEOUT_MS;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const within = (p) => Promise.race([p, wait(Math.max(0, deadline - performance.now()))]);
    await within(loadBuffers());
    // A clip that didn't decode gets one more try, in the real audio context.
    const missing = neededClips(set, pool).filter((n) => !wa.buffers[n]);
    if (missing.length) {
      await within(Promise.all(missing.map((name) => fetch(clipPath(name))
        .then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
        .then((data) => decode(wa.ctx, data))
        .then((buf) => { wa.buffers[name] = buf; })
        .catch(() => { /* this clip uses a fallback */ }))));
    }
    while (performance.now() < deadline && !(wa.ctx.state === 'running' && wa.ctx.currentTime >= wa.warmEnd)) {
      if (wa.ctx.state !== 'running') { try { wa.ctx.resume(); } catch (e) { /* ignore */ } }
      await wait(50);
    }
    callerEvent('ready', { missing: neededClips(set, pool).filter((n) => !wa.buffers[n]), state: wa.ctx.state });
  }

  // --- Screen wake lock ---
  async function requestWake() {
    const hint = () => { const el = document.getElementById('live-wake'); if (el) el.hidden = false; };
    if (!('wakeLock' in navigator)) return hint();
    try {
      caller.wake = await navigator.wakeLock.request('screen');
      caller.wake.addEventListener('release', () => { caller.wake = null; });
    } catch (e) {
      hint();
    }
  }

  function releaseWake() {
    if (caller.wake) caller.wake.release().catch(() => {});
    caller.wake = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && (caller.s || timer.s) && !caller.wake) requestWake();
  });

  // --- Engine ---
  function shuffled(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Shuffle bag: every combo once per pass (evenly spread), never the same one twice in a row.
  function fillBag(s) {
    if (s.bag.length) return;
    s.bag = shuffled(s.pool);
    if (s.pool.length > 1 && s.last && s.bag[0].code === s.last.code) {
      const j = 1 + Math.floor(Math.random() * (s.bag.length - 1));
      [s.bag[0], s.bag[j]] = [s.bag[j], s.bag[0]];
    }
  }

  function nextCombo() {
    const s = caller.s;
    fillBag(s);
    s.last = s.bag.shift();
    return s.last;
  }

  // Seconds since the session started, on the audio clock when there is one.
  function sessionNow(s) {
    return wa.ctx && s.ctx0 != null ? wa.ctx.currentTime - s.ctx0 : (performance.now() - s.perf0) / 1000;
  }

  function startCaller() {
    if (caller.s || caller.prep) return; // a second tap never starts a second session
    const set = callerSettings();
    const pool = activeCombos(set);
    if (!pool.length) return;
    caller.result = null;
    // iPhone only plays sound that starts from a tap: the audio context, its warm-up
    // buffer and the silent loop start here, and the <audio> fallback clips are unlocked.
    startAudioSession();
    unlockClips();
    requestWake();
    const prep = {};
    caller.prep = prep;
    view.querySelectorAll('[data-action="caller-start"], [data-action="caller-again"]').forEach((b) => {
      b.disabled = true;
      b.textContent = 'Getting ready...';
    });
    prepareAudio(set, pool).catch(() => {}).then(() => {
      if (caller.prep !== prep) return; // left the screen while getting ready
      caller.prep = null;
      beginSession(set, pool);
    });
  }

  function cancelPrep() {
    if (!caller.prep) return;
    caller.prep = null;
    releaseWake();
    stopAudioSession();
  }

  function beginSession(set, pool) {
    caller.s = {
      pool, rounds: set.rounds, roundMs: set.roundMin * 60000, restMs: set.rest * 1000, base: PACES[set.pace].ms,
      phase: 'round', round: 1, elapsed: 0, nextCallAt: Infinity, waitLine: false, warned: false, paused: false,
      calls: 0, current: null, last: null, bag: [], lastT: performance.now(), speaking: false, warnPending: false,
      pending: null, noMore: false, log: [], firsts: [], perf0: performance.now(), ctx0: wa.ctx ? wa.ctx.currentTime : null,
    };
    state.callerView = 'live';
    document.body.classList.add('caller-live');
    view.innerHTML = liveScreen();
    beginRound(1);
    clearInterval(caller.timer);
    caller.timer = setInterval(tickCaller, 100);
    cancelAnimationFrame(caller.raf);
    caller.raf = requestAnimationFrame(frameCaller);
    if (!caller.wake) requestWake();
  }

  // Bell, then "Round N", then the first combo FIRST_CALL_GAP_MS after "Round N" has
  // really ended. With Web Audio all three are scheduled on the audio clock.
  function beginRound(n) {
    const s = caller.s;
    stopVoice();
    Object.assign(s, { phase: 'round', round: n, elapsed: 0, nextCallAt: Infinity, waitLine: true, warned: false, warnPending: false, current: null, pending: null, speaking: false, noMore: false });
    const name = roundClip(n)[0] || 'round-one';
    const text = `Round ${NUM_WORDS[n] || n}`;
    const first = { round: n, lineStart: null, lineEnd: null, sched: null, start: null, player: '', sources: 0, n: null };
    s.firsts.push(first);
    if (waReady([name])) {
      const bellAt = Math.max(wa.ctx.currentTime + LEAD_S, wa.warmEnd || 0);
      sound('bell', bellAt);
      callerEvent('say', { text, clips: [name], player: 'webaudio' });
      const plan = waVoice([name], bellAt + ROUND_LINE_DELAY_MS / 1000);
      first.lineStart = plan.start - s.ctx0;
      first.lineEnd = plan.end - s.ctx0;
      s.nextCallAt = (plan.end - wa.ctx.currentTime) * 1000 + FIRST_CALL_GAP_MS; // the round clock is at 0
      s.waitLine = false;
    } else {
      sound('bell');
      later(ROUND_LINE_DELAY_MS, () => {
        first.lineStart = sessionNow(s);
        voice([name], text, () => {
          if (caller.s !== s || s.round !== n || s.phase !== 'round' || !s.waitLine) return;
          first.lineEnd = sessionNow(s);
          s.waitLine = false;
          s.nextCallAt = s.elapsed + (s.paused ? 0 : performance.now() - s.lastT) + FIRST_CALL_GAP_MS;
        });
      });
    }
    updateLive(true);
  }

  function endRound() {
    const s = caller.s;
    stopVoice();
    Object.assign(s, { speaking: false, pending: null });
    sound('bell-end');
    if (s.round >= s.rounds) return finishCaller();
    Object.assign(s, { phase: 'rest', elapsed: 0, current: null });
    later(END_LINE_DELAY_MS, () => line('rest', 'Rest'));
    updateLive(true);
  }

  // The voice of a call has ended: the next call comes one pace gap after this moment.
  function afterCall(s, entry, endedAt) {
    if (caller.s !== s || entry.end != null) return;
    clearTimeout(entry.watchdog);
    entry.end = endedAt;
    s.speaking = false;
    const sinceTick = s.paused ? 0 : performance.now() - s.lastT;
    s.nextCallAt = s.elapsed + sinceTick + gapFor(entry.code, s.base);
    callerEvent('ended', { code: entry.code, n: entry.n });
  }

  function makeCall(s, startInMs) {
    if (caller.s !== s || s.speaking) return; // never two calls at once
    const c = nextCombo();
    const names = callClips(c.code);
    s.calls++;
    s.speaking = true;
    const entry = { n: s.calls, code: c.code, names, player: '', sched: null, shown: null, len: null, end: null, gap: null };
    const prev = s.log[s.log.length - 1];
    s.log.push(entry);
    if (s.log.length > 60) s.log.shift();
    if (waReady(names)) {
      entry.player = 'webaudio';
      const plan = waVoice(names, wa.ctx.currentTime + startInMs / 1000, (t) => afterCall(s, entry, t - s.ctx0));
      entry.sources = plan.sources;
      entry.sched = plan.start - s.ctx0;
      entry.len = plan.end - plan.start;
      s.pending = { combo: c, at: plan.start, entry }; // shown when the voice starts (frameCaller)
      // If "ended" never arrives (an interrupted audio context), carry on anyway.
      entry.watchdog = setTimeout(() => { stopWaVoice(); afterCall(s, entry, sessionNow(s)); }, startInMs + entry.len * 1000 + 1500);
    } else {
      entry.player = wa.ctx ? 'media (no buffer)' : 'media';
      entry.sources = 1;
      entry.sched = entry.shown = sessionNow(s);
      s.current = c;
      voice(names, c.call || spokenCombo(c.code), () => afterCall(s, entry, sessionNow(s)));
      updateLive(true);
    }
    if (prev && prev.end != null) prev.gap = entry.sched - prev.end;
    const first = s.firsts[s.firsts.length - 1];
    if (first && first.round === s.round && first.n == null) {
      Object.assign(first, { n: entry.n, code: c.code, sched: entry.sched, start: entry.shown, player: entry.player, sources: entry.sources });
      entry.first = first;
      if (entry.player !== 'webaudio') callerEvent('first', { ...first });
    }
    callerEvent('call', { code: c.code, round: s.round, player: entry.player, clips: names, sched: entry.sched, len: entry.len });
  }

  // The combo the next call will use, without taking it from the bag.
  function peekCombo() {
    const s = caller.s;
    fillBag(s);
    return s.bag[0];
  }

  function tickCaller() {
    const s = caller.s;
    if (!s) return;
    const t = performance.now();
    const dt = Math.min(t - s.lastT, 1000); // a throttled background tab can't skip a round
    s.lastT = t;
    if (s.paused) return;
    s.elapsed += dt;
    if (s.phase === 'round') {
      const left = s.roundMs - s.elapsed;
      if (!s.warned && left <= WARN_MS) { s.warned = true; s.warnPending = true; }
      // Web Audio mixes the clacks with the voice; the <audio> fallback waits for a gap.
      if (s.warnPending && (!s.speaking || waReady(['clack']))) { s.warnPending = false; sound('clack'); }
      if (left <= 0) return endRound();
      const dueIn = s.nextCallAt - s.elapsed;
      const names = !s.speaking && !s.noMore && !s.waitLine ? callClips(peekCombo().code) : null;
      if (names && dueIn <= (waReady(names) ? LOOKAHEAD_MS : 0)) {
        const len = waReady(names) ? clipsLength(names) * 1000 : names.length * 450;
        const startIn = Math.max(0, dueIn);
        // Never start a call that would still be talking when the round ends.
        if (s.elapsed + startIn + len > s.roundMs - 250) s.noMore = true;
        else makeCall(s, startIn);
      }
    } else if (s.phase === 'rest' && s.elapsed >= s.restMs) {
      return beginRound(s.round + 1);
    }
    updateLive(false);
  }

  // Every frame: show a queued combo the moment its voice starts on the audio clock.
  function frameCaller() {
    const s = caller.s;
    if (!s) return;
    if (s.pending && wa.ctx && wa.ctx.currentTime >= s.pending.at) {
      const p = s.pending;
      s.pending = null;
      s.current = p.combo;
      p.entry.shown = wa.ctx.currentTime - s.ctx0;
      if (p.entry.first) {
        p.entry.first.start = p.entry.shown;
        callerEvent('first', { ...p.entry.first });
      }
      callerEvent('show', { code: p.combo.code, n: p.entry.n });
      updateLive(true);
    }
    caller.raf = requestAnimationFrame(frameCaller);
  }

  function teardownCaller() {
    stopVoice();
    clearInterval(caller.timer);
    caller.timer = null;
    cancelAnimationFrame(caller.raf);
    caller.s = null;
    releaseWake();
    document.body.classList.remove('caller-live');
  }

  function finishCaller() {
    const s = caller.s;
    caller.result = { rounds: s.round, calls: s.calls };
    teardownCaller();
    const token = caller.seq;
    setTimeout(() => { if (caller.seq === token && !caller.s) line('done', 'Done'); }, END_LINE_DELAY_MS);
    setTimeout(() => { if (!caller.s) stopAudioSession(); }, END_LINE_DELAY_MS + 2500);
    state.callerView = 'done';
    view.innerHTML = renderCaller();
    window.scrollTo(0, 0);
  }

  function stopCaller(rerender = true) {
    if (!caller.s) return;
    stopVoice();
    callerEvent('stop');
    teardownCaller();
    stopAudioSession();
    state.callerView = 'setup';
    if (rerender) { view.innerHTML = renderCaller(); window.scrollTo(0, 0); }
  }

  function togglePause() {
    const s = caller.s;
    if (!s) return;
    s.paused = !s.paused;
    s.lastT = performance.now();
    if (s.paused) {
      stopVoice();
      const open = s.log[s.log.length - 1];
      if (open && open.end == null) { clearTimeout(open.watchdog); open.end = sessionNow(s); open.player += ' (paused)'; }
      Object.assign(s, { speaking: false, pending: null });
    } else {
      if (s.waitLine) { s.waitLine = false; s.nextCallAt = s.elapsed; } // the pause cut "Round N" short
      s.nextCallAt = Math.max(s.nextCallAt, s.elapsed + 800); // a breath before the next call
    }
    callerEvent(s.paused ? 'pause' : 'resume');
    updateLive(false);
  }

  const mmss = (ms) => { const sec = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };

  // --- Screens ---
  function liveScreen() {
    return `<section class="live is-round" id="live" aria-label="Combo caller">
      <div class="live-top">
        <div><p class="live-round" id="live-round">Round 1 / 1</p><p class="live-state" id="live-state" hidden>Paused</p></div>
        <p class="live-time" id="live-time" aria-live="off">0:00</p>
      </div>
      <div class="live-bar" aria-hidden="true"><span id="live-bar"></span></div>
      <div class="live-main">
        <p class="live-combo" id="live-combo">Round 1</p>
        <p class="live-punches" id="live-punches">&nbsp;</p>
      </div>
      <pre class="live-debug" id="live-debug"${state.callerDebug ? '' : ' hidden'} aria-label="Sound timing log"></pre>
      <p class="live-hint" id="live-wake" hidden>Keep your screen on - it may lock during the round.</p>
      <div class="live-actions">
        <button type="button" class="live-btn primary" id="live-pause" data-action="caller-pause">${icon('pause', 22, 2)}<span>Pause</span></button>
        <button type="button" class="live-btn" data-action="caller-stop">${icon('square', 20, 2)}<span>Stop</span></button>
      </div>
    </section>`;
  }

  function updateLive(pop) {
    const s = caller.s;
    const el = (id) => document.getElementById(id);
    const live = el('live');
    if (!s || !live) return;
    const rest = s.phase === 'rest';
    live.classList.toggle('is-round', !rest);
    live.classList.toggle('is-rest', rest);
    live.classList.toggle('is-paused', s.paused);
    live.classList.toggle('is-warning', !rest && s.warned);
    const total = rest ? s.restMs : s.roundMs;
    el('live-round').textContent = rest ? `Rest · next: round ${s.round + 1} of ${s.rounds}` : `Round ${s.round} / ${s.rounds}`;
    el('live-state').hidden = !s.paused;
    el('live-time').textContent = mmss(total - s.elapsed);
    el('live-bar').style.transform = `scaleX(${Math.min(1, s.elapsed / total)})`;
    const combo = el('live-combo');
    const lines = rest ? ['Rest'] : s.current ? comboLines(s.current.code) : [`Round ${s.round}`];
    const text = lines.join('\n');
    if (combo.textContent !== text || pop) {
      combo.textContent = text;
      combo.style.setProperty('--len', String(Math.max(3, ...lines.map(typeWidth))));
      combo.classList.toggle('two-lines', lines.length > 1);
      el('live-punches').textContent = rest ? `Breathe. Round ${s.round + 1} starts soon.` : s.current ? s.current.punches : 'Get ready';
      if (pop) { combo.classList.remove('pop'); void combo.offsetWidth; combo.classList.add('pop'); }
    }
    const dbg = el('live-debug');
    dbg.hidden = !state.callerDebug;
    if (state.callerDebug) dbg.textContent = debugText(s);
    const btn = el('live-pause');
    const label = s.paused ? 'Resume' : 'Pause';
    if (btn.textContent.trim() !== label) btn.innerHTML = `${icon(s.paused ? 'play' : 'pause', 22, 2)}<span>${label}</span>`;
  }

  // Debug view (#/caller?debug, or long-press the round label): when each call was
  // scheduled, shown, how long it was, when it ended, the gap after it, and the player.
  // Times are seconds since Start, on the audio clock.
  function debugText(s) {
    const f = (x) => (x == null ? '    -' : x.toFixed(2).padStart(5));
    const g = (x) => (x == null ? '-' : x.toFixed(2));
    const player = wa.ctx ? `webaudio (${wa.ctx.state})` : 'media';
    const head = [
      `player ${player} · buffers ${Object.keys(wa.buffers).length} · combo files ${wa.comboFiles.size} · silent loop ${wa.silent && !wa.silent.paused ? 'on' : 'off'}`,
      `now ${f(sessionNow(s))} · next call in ${s.speaking ? 'after this one' : !Number.isFinite(s.nextCallAt) ? 'after the round line' : `${Math.max(0, (s.nextCallAt - s.elapsed) / 1000).toFixed(2)} s`}`,
      // First call of each round: scheduled, actual start, player x sources, when "Round N" ended.
      ...s.firsts.slice(-3).map((x) => `R${x.round} 1st ${g(x.sched)} start ${g(x.start)} ${x.player || '-'}${x.sources ? ` x${x.sources}` : ''} · line end ${g(x.lineEnd)}`),
      ' #  combo    sched  shown   len    end    gap  player',
    ];
    const rows = s.log.slice(-6).map((e) => `${String(e.n).padStart(2)}  ${e.code.padEnd(8)} ${f(e.sched)}  ${f(e.shown)} ${f(e.len)}  ${f(e.end)}  ${f(e.gap)}  ${e.player}`);
    return [...head, ...rows].join('\n');
  }

  function segmented(key, options, value, label) {
    return `<div class="seg" role="group" aria-label="${esc(label)}">${options
      .map(([v, text]) => `<button type="button" data-action="caller-set" data-key="${key}" data-value="${v}" aria-pressed="${v === value}">${esc(text)}</button>`)
      .join('')}</div>`;
  }

  function renderCaller() {
    if (state.callerView === 'done' && caller.result) return callerDone();
    const set = callerSettings();
    const listed = listedCombos(set);
    const on = activeCombos(set);
    const totalMin = set.rounds * set.roundMin + ((set.rounds - 1) * set.rest) / 60;
    const header = `<header class="hero">
      <div class="hero-top"><a class="icon-btn ghost" href="#/drills" aria-label="Back to drills">${icon('chevronLeft', 22)}</a><span class="eyebrow"><span class="dot"></span>Practice</span></div>
      <h1 class="hero-title is-text">Combo caller</h1>
      <p class="hero-sub"><span>A voice calls combos while you shadowbox - punches as numbers, teeps, knees and kicks as words.</span></p>
    </header>`;
    if (!state.combos.length) {
      return `<section class="screen">${glow}${header}${emptyState('Nothing here yet', 'Combos from techniques.md and combos.md will show up here.', 'volume')}</section>`;
    }
    const rows = listed
      .map((c) => {
        const isOn = !set.off.includes(c.code);
        return `<li><button type="button" class="combo-row" role="checkbox" aria-checked="${isOn}" data-action="caller-combo" data-code="${esc(c.code)}">
          <span class="check${isOn ? ' done' : ''}" aria-hidden="true">${isOn ? icon('check', 16, 2.5) : ''}</span>
          <span class="combo-text"><strong>${esc(comboLabel(c.code))}</strong><span>${esc(c.punches)}</span></span>
          ${c.mine && set.set === 'all' ? '<span class="combo-tag">Mine</span>' : ''}
        </button></li>`;
      })
      .join('');
    return `<section class="screen caller-setup">${glow}${header}
      <section class="card caller-card" aria-label="Rounds">
        <div class="set-row"><p class="set-label">Rounds</p>${segmented('rounds', [1, 2, 3, 4, 5].map((n) => [n, String(n)]), set.rounds, 'Rounds')}</div>
        <div class="set-row"><p class="set-label">Round length</p>${segmented('roundMin', [[1, '1 min'], [2, '2 min'], [3, '3 min']], set.roundMin, 'Round length')}</div>
        <div class="set-row"><p class="set-label">Rest</p>${segmented('rest', [[30, '30 s'], [60, '60 s']], set.rest, 'Rest between rounds')}</div>
        <div class="set-row"><p class="set-label">Pace <span class="set-note">about ${(PACES[set.pace].ms / 1000).toString()} s between calls</span></p>${segmented('pace', Object.entries(PACES).map(([k, p]) => [k, p.label]), set.pace, 'Pace')}</div>
      </section>
      <section class="block" aria-labelledby="h-combos">
        <div class="block-head"><h2 id="h-combos">Combos</h2><span class="meta">${on.length} of ${listed.length} on</span></div>
        <div class="segmented" role="group" aria-label="Which combos">
          <button type="button" data-action="caller-set" data-key="set" data-value="mine" aria-pressed="${set.set === 'mine'}">My combos</button>
          <button type="button" data-action="caller-set" data-key="set" data-value="all" aria-pressed="${set.set === 'all'}">All basics</button>
        </div>
        ${listed.length ? `<div class="card combo-card"><ul class="combo-list">${rows}</ul></div>` : emptyState('No combos yet', 'Combos your coach teaches will show up here. Try All basics.', 'volume')}
      </section>
      <div class="caller-start">
        <button type="button" class="start-btn" data-action="caller-start"${on.length && !caller.prep ? '' : ' disabled'}>${caller.prep ? 'Getting ready...' : `${icon('play', 22, 2)}Start`}</button>
        <p class="start-note">${on.length ? `${plural(set.rounds, 'round')} of ${set.roundMin} min · about ${Math.round(totalMin)} min in total` : 'Turn on at least one combo to start.'}</p>
        <p class="small-print">Sound on, phone where you can see it.</p>
      </div>
    </section>`;
  }

  function callerDone() {
    const r = caller.result;
    const drill = state.drills.find((d) => /combo shadowboxing/i.test(d.title));
    const canTick = drill && drill.status === 'active' && !isDoneToday(drill.id);
    const ticked = drill && drill.status === 'active' && isDoneToday(drill.id);
    return `<section class="screen">${glow}
      <header class="hero">
        <div class="hero-top"><a class="icon-btn ghost" href="#/drills" aria-label="Back to drills">${icon('chevronLeft', 22)}</a><span class="eyebrow"><span class="dot"></span>Combo caller</span></div>
        <h1 class="hero-title is-text">Done</h1>
        <p class="hero-sub"><span>Nice work. Shake out the arms.</span></p>
      </header>
      <section class="card stats done-stats" aria-label="Result">
        <div class="stat"><span class="stat-num">${r.rounds}</span><span class="stat-label">${r.rounds === 1 ? 'Round' : 'Rounds'}</span></div>
        <div class="stat"><span class="stat-num">${r.calls}</span><span class="stat-label">Combos called</span></div>
      </section>
      <p class="sr-only" role="status">Done - ${plural(r.rounds, 'round')}, ${plural(r.calls, 'combo')} called</p>
      <div class="caller-start">
        ${canTick ? `<button type="button" class="start-btn tick" data-action="caller-tick-drill" data-id="${drill.id}">${icon('check', 22, 2.5)}Mark ${esc(drill.title)} done today</button>` : ''}
        ${ticked ? `<p class="done-note">${icon('check', 16, 2.5)}${esc(drill.title)} is ticked for today</p>` : ''}
        <div class="done-actions">
          <button type="button" class="pill-btn" data-action="caller-again"${caller.prep ? ' disabled' : ''}>${caller.prep ? 'Getting ready...' : `${icon('rotate', 18)}Go again`}</button>
          <a class="pill-btn" href="#/drills">${icon('dumbbell', 18)}Back to drills</a>
        </div>
      </div>
    </section>`;
  }

  // Entry card at the top of the Drills tab.
  function callerEntryCard() {
    if (!state.combos.length) return '';
    return `<a class="card caller-entry tint-punches" href="#/caller">
      <span class="ce-icon" aria-hidden="true">${icon('volume', 22)}</span>
      <span class="dh-text"><strong>Combo caller</strong><span>A voice calls combos while you shadowbox</span></span>
      <span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 20)}</span>
    </a>`;
  }

  // ---------- Round timer ----------
  // An interval clock for class-style work: count down, Boong, rest, Boong, next one.
  // Everything follows one timeline measured on the wall clock (Date.now), so a slowed or
  // sleeping tab catches up to the right place instead of falling behind. Sounds are put
  // on the audio clock up to TIMER_AHEAD_MS early, so each Boong lands exactly on 0:00.

  const TIMER_KEY = 'muay-thai-log:timer';
  const TIMER_READY_MS = 10000; // time to get into place after Start
  const TIMER_AHEAD_MS = 1500;
  const TIMER_LATE_MS = 700; // a sound later than this is dropped, never played at the wrong time
  const TIMER_MAX_ROUNDS = 20;
  const TIMER_SOUNDS = ['gong', 'gong-end', 'three', 'two', 'one', 'done'];
  const WHEEL_ROW = 44; // px, matches .wheel-item in styles.css
  const WHEELS = { // work time: minutes on the left, seconds on the right
    min: { label: 'Minutes', values: Array.from({ length: 11 }, (_, i) => i) },
    sec: { label: 'Seconds', values: Array.from({ length: 12 }, (_, i) => i * 5) },
  };
  const WORK_MIN_S = 5; // 0:00 is not a round
  const WORK_MAX_S = 10 * 60 + 55;
  const TIMER_REST = [[15, '15 s'], [30, '30 s'], [60, '60 s']];
  const TIMER_MODES = {
    stations: { label: 'Stations', one: 'station', work: 'Each station', live: 'Work', defaults: { rounds: 6, work: 60, rest: 30 } },
    plank: { label: 'Plank', one: 'plank', work: 'Hold', live: 'Hold', defaults: { rounds: 3, work: 60, rest: 15 } },
  };
  const timer = { s: null, tick: null, result: null, srcs: [], run: 0 };
  let timerSettingsCache = null;

  const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // Each mode remembers its own numbers.
  function timerSettings() {
    if (timerSettingsCache) return timerSettingsCache;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(TIMER_KEY)) || {}; } catch (e) { /* first visit or storage blocked */ }
    const set = { mode: TIMER_MODES[saved.mode] ? saved.mode : 'stations', count: saved.count !== false };
    Object.entries(TIMER_MODES).forEach(([k, m]) => {
      const v = saved[k] || {};
      set[k] = {
        rounds: Number.isInteger(v.rounds) && v.rounds >= 1 && v.rounds <= TIMER_MAX_ROUNDS ? v.rounds : m.defaults.rounds,
        work: Number.isInteger(v.work) && v.work % 5 === 0 && v.work >= WORK_MIN_S && v.work <= WORK_MAX_S ? v.work : m.defaults.work,
        rest: TIMER_REST.some(([n]) => n === v.rest) ? v.rest : m.defaults.rest,
      };
    });
    timerSettingsCache = set;
    return set;
  }

  function saveTimerSettings() {
    try { localStorage.setItem(TIMER_KEY, JSON.stringify(timerSettings())); } catch (e) { /* storage blocked - settings last for this visit */ }
  }

  // --- Minutes and seconds wheels: two scrolling columns that snap to a row ---
  function wheelHtml(key, value) {
    const w = WHEELS[key];
    return `<div class="wheel" data-wheel="${key}" tabindex="0" role="spinbutton" aria-label="${w.label}" aria-valuemin="${w.values[0]}" aria-valuemax="${w.values[w.values.length - 1]}" aria-valuenow="${value}">${w.values
      .map((n) => `<div class="wheel-item${n === value ? ' is-on' : ''}" data-action="timer-wheel" aria-hidden="true">${key === 'sec' ? pad(n) : n}</div>`)
      .join('')}</div>`;
  }

  const wheelIndex = (el) => Math.min(WHEELS[el.dataset.wheel].values.length - 1, Math.max(0, Math.round(el.scrollTop / WHEEL_ROW)));

  function turnWheel(el, i, smooth = true) {
    const top = Math.min(WHEELS[el.dataset.wheel].values.length - 1, Math.max(0, i)) * WHEEL_ROW;
    if (smooth && !reduceMotion.matches) el.scrollTo({ top, behavior: 'smooth' });
    else el.scrollTop = top;
  }

  // After the setup screen is drawn: turn both wheels to the saved time.
  function placeWheels() {
    const set = timerSettings();
    const work = set[set.mode].work;
    view.querySelectorAll('.wheel').forEach((el) => {
      const n = el.dataset.wheel === 'min' ? Math.floor(work / 60) : work % 60;
      turnWheel(el, WHEELS[el.dataset.wheel].values.indexOf(n), false);
    });
  }

  // Read both wheels while they turn. The rest of the screen isn't redrawn, so a flick keeps rolling.
  function readWheels() {
    const [min, sec] = ['min', 'sec'].map((k) => view.querySelector(`.wheel[data-wheel="${k}"]`));
    if (!min || !sec) return;
    const value = (el) => WHEELS[el.dataset.wheel].values[wheelIndex(el)];
    [min, sec].forEach((el) => {
      const i = wheelIndex(el);
      if (el.children[i].classList.contains('is-on')) return;
      [...el.children].forEach((c, k) => c.classList.toggle('is-on', k === i));
      el.setAttribute('aria-valuenow', String(value(el)));
    });
    const set = timerSettings();
    const work = Math.max(WORK_MIN_S, value(min) * 60 + value(sec));
    if (work === set[set.mode].work) return;
    set[set.mode].work = work;
    saveTimerSettings();
    const note = document.getElementById('timer-note');
    if (note) note.textContent = timerNote(set);
  }

  let wheelRest = null;
  document.addEventListener('scroll', (e) => {
    if (!e.target.classList || !e.target.classList.contains('wheel')) return;
    readWheels();
    clearTimeout(wheelRest);
    wheelRest = setTimeout(() => { // both wheels stopped on 0:00 -> 0:05
      const all = [...view.querySelectorAll('.wheel')];
      if (all.length === 2 && all.every((el) => wheelIndex(el) === 0)) turnWheel(all[1], 1);
    }, 250);
  }, true);

  document.addEventListener('keydown', (e) => {
    const el = e.target.closest && e.target.closest('.wheel');
    const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!el || !step) return;
    e.preventDefault();
    turnWheel(el, wheelIndex(el) + step, false);
  });

  function setTimer(key, value) {
    const set = timerSettings();
    if (key === 'mode') set.mode = value;
    else if (key === 'count') set.count = value === 'on';
    else if (key === 'rounds') set[set.mode].rounds = Math.min(TIMER_MAX_ROUNDS, Math.max(1, set[set.mode].rounds + Number(value)));
    else set[set.mode][key] = Number(value);
    saveTimerSettings();
    const y = window.scrollY;
    view.innerHTML = renderTimer();
    placeWheels();
    window.scrollTo(0, y);
    const sel = `[data-action="timer-set"][data-key="${key}"]`;
    const again = view.querySelector(`${sel}[data-value="${value}"]:not([disabled])`) || view.querySelector(`${sel}:not([disabled])`);
    if (again) again.focus({ preventScroll: true });
  }

  // Only the few clips the timer needs, so it is ready fast on gym mobile data.
  function loadTimerSounds() {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    let decoder = wa.ctx;
    try { if (!decoder && OAC) decoder = new OAC(1, 1, 48000); } catch (e) { /* decode after the Start tap instead */ }
    if (!decoder) return;
    TIMER_SOUNDS.filter((n) => !wa.buffers[n]).forEach((name) => {
      fetch(clipPath(name))
        .then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
        .then((data) => decode(decoder, data))
        .then((buf) => { wa.buffers[name] = buf; })
        .catch(() => { /* the <audio> player is the fallback */ });
    });
  }

  // The whole session as one timeline: get ready, work, rest, work ... (no rest after the
  // last one), plus every sound with its place on that timeline.
  function timerPlan(set) {
    const { rounds, work, rest } = set[set.mode];
    const phases = [];
    let at = 0;
    const add = (type, n, ms) => { phases.push({ type, n, from: at, to: at + ms }); at += ms; };
    add('ready', 1, TIMER_READY_MS);
    for (let n = 1; n <= rounds; n++) {
      add('work', n, work * 1000);
      if (n < rounds) add('rest', n + 1, rest * 1000);
    }
    const cues = [];
    phases.forEach((p, i) => {
      if (set.count) ['three', 'two', 'one'].forEach((name, k) => cues.push({ name, at: p.to - (3 - k) * 1000 }));
      cues.push({ name: i === phases.length - 1 ? 'gong-end' : 'gong', at: p.to });
    });
    cues.push({ name: 'done', at: at + 3600 });
    return { phases, cues, total: at };
  }

  function startTimer() {
    if (timer.s) return;
    readWheels(); // a wheel may still be turning
    const set = timerSettings();
    stopTimerSounds();
    timer.run++;
    timer.result = null;
    // iPhone only allows sound that starts from a tap. The get-ready countdown gives the
    // clips time to load, so there is nothing to wait for here.
    startAudioSession(loadTimerSounds);
    unlockClips(TIMER_SOUNDS);
    if (!caller.wake) requestWake();
    timer.s = { ...timerPlan(set), mode: set.mode, set: { ...set[set.mode] }, t0: Date.now(), pos: 0, paused: false, shown: '' };
    state.timerView = 'live';
    document.body.classList.add('caller-live');
    view.innerHTML = timerLive();
    updateTimer();
    clearInterval(timer.tick);
    timer.tick = setInterval(tickTimer, 100);
  }

  function tickTimer() {
    const s = timer.s;
    if (!s || s.paused) return;
    s.pos = Date.now() - s.t0;
    playCues(s, s.pos);
    if (s.pos >= s.total) return finishTimer();
    updateTimer();
  }

  function playCues(s, pos) {
    if (wa.ctx && wa.ctx.state !== 'running') { try { wa.ctx.resume(); } catch (e) { /* ignore */ } }
    s.cues.forEach((c) => {
      const inMs = c.at - pos;
      if (c.played || inMs > TIMER_AHEAD_MS) return;
      if (inMs < -TIMER_LATE_MS) { c.played = true; return; }
      if (waReady([c.name])) {
        if (wa.ctx.state !== 'running') return; // try again on the next tick, until it's too late
        c.played = true;
        const at = Math.max(wa.ctx.currentTime + inMs / 1000, wa.ctx.currentTime + 0.01);
        const src = wa.ctx.createBufferSource();
        src.buffer = wa.buffers[c.name];
        src.connect(wa.ctx.destination);
        src.start(at);
        timer.srcs.push({ src, at });
        timerEvent('sound', { name: c.name, pos: c.at, player: 'webaudio' });
      } else if (inMs <= 0) {
        c.played = true;
        sound(c.name);
        timerEvent('sound', { name: c.name, pos: c.at, player: 'media' });
      }
    });
  }

  function timerEvent(type, detail = {}) {
    window.dispatchEvent(new CustomEvent('round-timer', { detail: { type, t: Date.now(), ...detail } }));
  }

  // onlyQueued: leave a Boong that is already ringing alone (used by Pause).
  function stopTimerSounds(onlyQueued = false) {
    timer.srcs.forEach(({ src, at }) => {
      if (onlyQueued && wa.ctx && at <= wa.ctx.currentTime) return;
      try { src.stop(); } catch (e) { /* already stopped */ }
    });
    timer.srcs = [];
    if (!onlyQueued) TIMER_SOUNDS.forEach((n) => { const c = clips[n]; if (c && c.active) { c.active = false; c.el.pause(); } });
  }

  function toggleTimerPause() {
    const s = timer.s;
    if (!s) return;
    if (!s.paused) {
      s.pos = Date.now() - s.t0;
      if (s.pos >= s.total) return tickTimer();
      s.paused = true;
      stopTimerSounds(true);
      s.cues.forEach((c) => { if (c.at > s.pos) c.played = false; });
    } else {
      s.paused = false;
      s.t0 = Date.now() - s.pos;
    }
    timerEvent(s.paused ? 'pause' : 'resume');
    updateTimer();
  }

  function teardownTimer() {
    clearInterval(timer.tick);
    timer.tick = null;
    timer.s = null;
    releaseWake();
    document.body.classList.remove('caller-live');
  }

  function finishTimer() {
    const s = timer.s;
    timer.result = { mode: s.mode, ...s.set };
    teardownTimer();
    // The three closing strikes are already queued or ringing; "Done" follows them.
    const run = timer.run;
    const over = s.cues[s.cues.length - 1];
    setTimeout(() => { if (timer.run === run && state.timerView === 'done') playCues(s, Math.max(over.at, Date.now() - s.t0)); }, Math.max(0, over.at - (Date.now() - s.t0)));
    setTimeout(() => { if (timer.run === run && !timer.s && !caller.s && !caller.prep) stopAudioSession(); }, 6000);
    state.timerView = 'done';
    timerEvent('done');
    view.innerHTML = renderTimer();
    window.scrollTo(0, 0);
  }

  function stopTimer(rerender = true) {
    const live = !!timer.s;
    if (!live && state.timerView !== 'done') return;
    timer.run++;
    stopTimerSounds();
    if (live) teardownTimer();
    if (!caller.s && !caller.prep) stopAudioSession();
    state.timerView = 'setup';
    if (rerender) { view.innerHTML = renderTimer(); placeWheels(); window.scrollTo(0, 0); }
  }

  function timerLive() {
    return `<section class="live is-ready" id="timer-live" aria-label="Round timer">
      <div class="live-top">
        <div><p class="live-round" id="timer-round"></p><p class="live-state" id="timer-state" hidden>Paused</p></div>
        <p class="timer-left" id="timer-left"></p>
      </div>
      <div class="live-bar" aria-hidden="true"><span id="timer-bar"></span></div>
      <div class="live-main">
        <p class="timer-phase" id="timer-phase" role="status"></p>
        <p class="timer-clock" id="timer-clock" role="timer" aria-live="off"></p>
        <p class="live-punches" id="timer-next"></p>
      </div>
      <p class="live-hint" id="live-wake" hidden>Keep your screen on - the sound may stop if it locks.</p>
      <div class="live-actions">
        <button type="button" class="live-btn primary" id="timer-pause" data-action="timer-pause">${icon('pause', 22, 2)}<span>Pause</span></button>
        <button type="button" class="live-btn" data-action="timer-stop">${icon('square', 20, 2)}<span>Stop</span></button>
      </div>
    </section>`;
  }

  const secText = (sec) => [sec >= 60 ? `${Math.floor(sec / 60)} min` : '', sec % 60 ? `${sec % 60} s` : ''].filter(Boolean).join(' ');

  function timerNote(set) {
    const v = set[set.mode];
    const total = (v.rounds * v.work + (v.rounds - 1) * v.rest) * 1000;
    return `${plural(v.rounds, TIMER_MODES[set.mode].one)} of ${secText(v.work)} · ${mmss(total)} in total`;
  }

  function updateTimer() {
    const s = timer.s;
    const live = document.getElementById('timer-live');
    if (!s || !live) return;
    const el = (id) => document.getElementById(id);
    const put = (id, text) => { const e = el(id); if (e.textContent !== text) e.textContent = text; };
    const m = TIMER_MODES[s.mode];
    const p = s.phases.find((x) => s.pos < x.to) || s.phases[s.phases.length - 1];
    const left = p.to - s.pos;
    ['ready', 'work', 'rest'].forEach((t) => live.classList.toggle(`is-${t}`, p.type === t));
    live.classList.toggle('is-paused', s.paused);
    const lastOne = p.n === s.set.rounds;
    put('timer-round', p.type === 'work' ? `${capital(m.one)} ${p.n} / ${s.set.rounds}` : `Next: ${m.one} ${p.n} / ${s.set.rounds}`);
    put('timer-left', `${mmss(s.total - s.pos)} left`);
    put('timer-phase', p.type === 'ready' ? 'Get ready' : p.type === 'rest' ? 'Rest' : m.live);
    put('timer-next', p.type === 'work' ? (lastOne ? 'Last one' : `Then rest ${secText(s.set.rest)}`) : `Then ${m.live.toLowerCase()} ${secText(s.set.work)}`);
    el('timer-state').hidden = !s.paused;
    el('timer-bar').style.transform = `scaleX(${Math.min(1, (s.pos - p.from) / (p.to - p.from))})`;
    const clock = el('timer-clock');
    const text = mmss(left);
    if (clock.textContent !== text) {
      clock.textContent = text;
      clock.classList.remove('pop');
      clock.classList.toggle('is-long', text.length > 4); // 10:00 and up
      if (left <= 3000) { void clock.offsetWidth; clock.classList.add('pop'); }
    }
    const btn = el('timer-pause');
    const label = s.paused ? 'Resume' : 'Pause';
    if (btn.textContent.trim() !== label) btn.innerHTML = `${icon(s.paused ? 'play' : 'pause', 22, 2)}<span>${label}</span>`;
  }

  function renderTimer() {
    if (state.timerView === 'live' && timer.s) return timerLive();
    if (state.timerView === 'done' && timer.result) return timerDone();
    const set = timerSettings();
    const m = TIMER_MODES[set.mode];
    const v = set[set.mode];
    const seg = (key, options, value, label) => `<div class="seg" role="group" aria-label="${esc(label)}">${options
      .map(([x, text]) => `<button type="button" data-action="timer-set" data-key="${key}" data-value="${x}" aria-pressed="${x === value}">${esc(text)}</button>`)
      .join('')}</div>`;
    const name = `${capital(m.one)}s`;
    return `<section class="screen caller-setup">${glow}
      <header class="hero">
        <div class="hero-top"><a class="icon-btn ghost" href="#/drills" aria-label="Back to drills">${icon('chevronLeft', 22)}</a><span class="eyebrow"><span class="dot"></span>Practice</span></div>
        <h1 class="hero-title is-text">Round timer</h1>
        <p class="hero-sub"><span>Boong - rest. Boong - go again.</span></p>
      </header>
      <section class="card caller-card timer-card" aria-label="Timer settings">
        ${seg('mode', Object.entries(TIMER_MODES).map(([k, x]) => [k, x.label]), set.mode, 'What the timer is for')}
        <div class="set-row timer-count"><p class="set-label">${name}</p>
          <div class="stepper" role="group" aria-label="${name}">
            <button type="button" data-action="timer-set" data-key="rounds" data-value="-1" aria-label="One less"${v.rounds <= 1 ? ' disabled' : ''}>${icon('minus', 20, 2.25)}</button>
            <span class="stepper-num" aria-live="polite">${v.rounds}</span>
            <button type="button" data-action="timer-set" data-key="rounds" data-value="1" aria-label="One more"${v.rounds >= TIMER_MAX_ROUNDS ? ' disabled' : ''}>${icon('plus', 20, 2.25)}</button>
          </div>
        </div>
        <div class="set-row timer-count"><p class="set-label">${m.work}</p>
          <div class="wheels" role="group" aria-label="${m.work}">
            ${wheelHtml('min', Math.floor(v.work / 60))}<span class="wheel-unit" aria-hidden="true">min</span>
            ${wheelHtml('sec', v.work % 60)}<span class="wheel-unit" aria-hidden="true">sec</span>
          </div>
        </div>
        <div class="set-row"><p class="set-label">Rest between</p>${seg('rest', TIMER_REST, v.rest, 'Rest between')}</div>
        <div class="set-row timer-count"><p class="set-label"><span>Count <span class="nowrap">3-2-1</span></span></p>${seg('count', [['on', 'On'], ['off', 'Off']], set.count ? 'on' : 'off', 'Voice counts three, two, one before each Boong')}</div>
      </section>
      <div class="caller-start">
        <button type="button" class="start-btn" data-action="timer-start">${icon('play', 22, 2)}Start</button>
        <p class="start-note" id="timer-note">${timerNote(set)}</p>
        <p class="small-print">You get 10 seconds to get into place. Sound on, and keep this screen open.</p>
      </div>
    </section>`;
  }

  function timerDone() {
    const r = timer.result;
    const m = TIMER_MODES[r.mode];
    return `<section class="screen">${glow}
      <header class="hero">
        <div class="hero-top"><a class="icon-btn ghost" href="#/drills" aria-label="Back to drills">${icon('chevronLeft', 22)}</a><span class="eyebrow"><span class="dot"></span>Round timer</span></div>
        <h1 class="hero-title is-text">Done</h1>
        <p class="hero-sub"><span>Nice work. Breathe out long.</span></p>
      </header>
      <section class="card stats done-stats" aria-label="Result">
        <div class="stat"><span class="stat-num">${r.rounds}</span><span class="stat-label">${capital(m.one)}${r.rounds === 1 ? '' : 's'}</span></div>
        <div class="stat"><span class="stat-num">${mmss(r.rounds * r.work * 1000)}</span><span class="stat-label">${r.mode === 'plank' ? 'Time held' : 'Work time'}</span></div>
      </section>
      <div class="caller-start"><div class="done-actions">
        <button type="button" class="pill-btn" data-action="timer-start">${icon('rotate', 18)}Go again</button>
        <button type="button" class="pill-btn" data-action="timer-stop">${icon('timer', 18)}Change times</button>
      </div></div>
    </section>`;
  }

  // Entry card on the Drills tab, above the Combo caller.
  function timerEntryCard() {
    return `<a class="card caller-entry tint-stance" href="#/timer">
      <span class="ce-icon" aria-hidden="true">${icon('timer', 22)}</span>
      <span class="dh-text"><strong>Round timer</strong><span>Work and rest countdown for stations and planks</span></span>
      <span class="arrow-btn" aria-hidden="true">${icon('arrowUpRight', 20)}</span>
    </a>`;
  }

  // ---------- Screens: Words ----------

  function allWords() {
    const map = new Map();
    for (const s of state.sessions) {
      if (!s.words) continue;
      for (const w of s.words.words) {
        const key = fold(w.main).replace(/\s+/g, ' ').trim();
        if (!key || map.has(key)) continue;
        map.set(key, { ...w, session: s });
      }
    }
    return [...map.values()].sort((a, b) => a.main.localeCompare(b.main, 'en', { sensitivity: 'base' }));
  }

  function renderWords() {
    const words = allWords();
    const sessionsWith = new Set(words.map((w) => w.session.date)).size;
    const header = `<header class="hero">
      <div class="hero-top"><span class="eyebrow"><span class="dot"></span>Vocabulary</span></div>
      <h1 class="hero-title is-text">Words</h1>
      <p class="hero-sub">${words.length ? `<strong>${words.length} word${words.length === 1 ? '' : 's'}</strong><span class="sep"></span><span>from ${sessionsWith} session${sessionsWith === 1 ? '' : 's'}</span>` : '<span>Standard terms for the things I describe</span>'}</p>
    </header>`;

    if (!words.length) {
      return `<section class="screen">${glow}${header}${emptyState('Nothing here yet', 'New words from your sessions will collect here.', 'message')}${thaiCard()}</section>`;
    }

    return `<section class="screen">${glow}${header}
      <div class="segmented" role="group" aria-label="View">
        <button type="button" data-action="words-mode" data-mode="list" aria-pressed="${state.wordsMode === 'list'}">${icon('list', 18)}List</button>
        <button type="button" data-action="words-mode" data-mode="flash" aria-pressed="${state.wordsMode === 'flash'}">${icon('layers', 18)}Flashcards</button>
      </div>
      <div id="words-body">${state.wordsMode === 'flash' ? flashView(words) : wordsListView(words)}</div>
    </section>`;
  }

  function wordsListView(words) {
    return `<div class="search" role="search">
        ${icon('search', 20)}
        <label class="sr-only" for="word-search">Search words</label>
        <input id="word-search" type="search" placeholder="Search words..." autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(state.wordsQuery)}">
        <button type="button" class="clear" data-action="clear-search" aria-label="Clear search"${state.wordsQuery ? '' : ' hidden'}>${icon('x', 18)}</button>
      </div>
      <div id="word-results">${wordResults(words)}</div>
      ${thaiCard()}`;
  }

  // Pattern for the standard term inside an example sentence. "load / load up" matches
  // either part (longest first); "the" also matches "your", and plurals are allowed,
  // so "roll the shoulder" finds "Roll your shoulder".
  const FILLER = /^(the|your|my|a|an)$/i;
  const IRREGULAR = { foot: 'f(?:oo|ee)t' };
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function termPattern(main) {
    const alts = String(main || '')
      .split(/\s*\/\s*/)
      .map((x) => x.trim())
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((part) =>
        part
          .split(/\s+/)
          .map((w) => (FILLER.test(w) ? '(?:the|your|my|his|her|their|a|an)' : IRREGULAR[w.toLowerCase()] || `${escRe(w)}(?:e?s)?`))
          .join('\\s+')
      );
    return alts.length ? new RegExp(`\\b(?:${alts.join('|')})\\b`, 'gi') : null;
  }

  // "Example" line under a word: the standard term in bold, search hits marked.
  // Spans only, so it can sit inside the flashcard button.
  function exampleLine(example, main, q = '') {
    const text = String(example || '').trim();
    if (!text) return '';
    let body = '';
    if (/[*_`]/.test(text)) {
      body = mdInline(text); // already formatted by hand in the notes
    } else {
      const n = text.length;
      const term = new Uint8Array(n);
      const hit = new Uint8Array(n);
      const re = termPattern(main);
      if (re) for (const m of text.matchAll(re)) term.fill(1, m.index, m.index + m[0].length);
      const f = fold(text);
      if (q && f.length === n) {
        for (let i = f.indexOf(q); i >= 0; i = f.indexOf(q, i + q.length)) hit.fill(1, i, i + q.length);
      }
      for (let i = 0; i < n; ) {
        let j = i;
        while (j < n && term[j] === term[i] && hit[j] === hit[i]) j++;
        let seg = esc(text.slice(i, j));
        if (hit[i]) seg = `<mark>${seg}</mark>`;
        if (term[i]) seg = `<strong>${seg}</strong>`;
        body += seg;
        i = j;
      }
    }
    return `<span class="example"><span class="ex-label">Example</span><span class="ex-text">${body}</span></span>`;
  }

  function highlight(text, q) {
    const safe = esc(text);
    if (!q) return safe;
    const f = fold(text);
    const i = f.indexOf(q);
    if (i < 0 || f.length !== text.length) return safe;
    return `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
  }

  function wordResults(words) {
    const q = fold(state.wordsQuery.trim());
    const list = q ? words.filter((w) => fold(`${stripMd(w.said)} ${stripMd(w.term)} ${stripMd(w.note)} ${stripMd(w.example)}`).includes(q)) : words;
    if (!list.length) {
      return `<div class="card words-card">${emptyState('No matches', `Nothing matches “${state.wordsQuery.trim()}”. Try a shorter word.`, 'search', 'inline')}</div>`;
    }
    return `<p class="sr-only" aria-live="polite">${list.length} word${list.length === 1 ? '' : 's'}</p>
      <div class="card words-card"><ul class="word-list">${list
        .map(
          (w) => `<li class="word-row">
            <div class="word-main">
              <p class="word-term"><strong>${highlight(w.main, q)}</strong>${w.extra ? ` <span class="word-extra">${mdInline(w.extra)}</span>` : ''}</p>
              <a class="day-pill" href="#/session/${esc(w.session.date)}" aria-label="First used on Day ${esc(w.session.day)}">Day ${esc(w.session.day)}</a>
            </div>
            ${w.said ? `<p class="word-said"><span class="lbl">I said</span>${highlight(stripMd(w.said), q)}</p>` : ''}
            ${w.note ? `<p class="word-note">${mdInline(w.note)}</p>` : ''}
            ${exampleLine(w.example, w.main, q)}
          </li>`
        )
        .join('')}</ul></div>`;
  }

  function thaiCard() {
    if (!state.thai.length) return '';
    return `<section class="block" aria-labelledby="h-thai">
      <div class="card dark">
        <div class="dark-head"><h2 id="h-thai" class="dark-title"><span class="icon-dot">${icon('sparkles', 18)}</span>Thai words to know</h2></div>
        <ul class="thai-list">${state.thai.map((w) => `<li><b lang="th-Latn">${esc(w.term)}</b><span>${esc(w.meaning)}</span></li>`).join('')}</ul>
      </div>
    </section>`;
  }

  function flashOrder(words) {
    const f = state.flash;
    if (!f.order || f.order.length !== words.length) { f.order = words.map((_, i) => i); f.i = 0; }
    return f.order;
  }

  function flashView(words) {
    const order = flashOrder(words);
    const f = state.flash;
    const w = words[order[f.i]];
    return `<div class="flash-wrap">
      <button type="button" class="flash${f.revealed ? ' is-revealed' : ''}" data-action="flip" aria-label="${f.revealed ? 'Show what I said' : 'Reveal the standard term'}">
        <span class="flash-face flash-front"${f.revealed ? ' aria-hidden="true"' : ''}>
          <span class="flash-kicker"><span>I said</span><span>Day ${esc(w.session.day)}</span></span>
          <span class="flash-text">${esc(stripMd(w.said) || '?')}</span>
          <span class="flash-hint">${icon('eye', 16)}Tap to reveal</span>
        </span>
        <span class="flash-face flash-back"${f.revealed ? '' : ' aria-hidden="true"'}>
          <span class="flash-kicker"><span>Standard term</span><span>${icon('rotate', 16)}</span></span>
          <span class="flash-text">${esc(w.main)}</span>
          ${w.extra ? `<span class="flash-extra">${mdInline(w.extra)}</span>` : ''}
          ${w.note ? `<span class="flash-note">${mdInline(w.note)}</span>` : ''}
          ${exampleLine(w.example, w.main)}
        </span>
      </button>
      <div class="flash-controls">
        <button type="button" class="icon-btn" data-action="flash-prev" aria-label="Previous card"${f.i === 0 ? ' disabled' : ''}>${icon('chevronLeft', 22)}</button>
        <span class="flash-count" aria-live="polite">${f.i + 1} <small>/ ${order.length}</small></span>
        <button type="button" class="icon-btn" data-action="flash-next" aria-label="Next card"${f.i >= order.length - 1 ? ' disabled' : ''}>${icon('chevronRight', 22)}</button>
      </div>
      <div style="display:flex;justify-content:center"><button type="button" class="pill-btn" data-action="shuffle">${icon('shuffle', 18)}Shuffle</button></div>
    </div>`;
  }

  // ---------- Router ----------

  const view = document.getElementById('view');
  let currentRoute = '';
  let spyObserver = null;

  function parseRoute() {
    const h = (location.hash || '#/').replace(/^#/, '');
    const m = h.match(/^\/session\/(\d{4}-\d{2}-\d{2})\/?$/);
    if (m) return { name: 'session', tab: 'sessions', arg: m[1] };
    if (/^\/sessions\/?$/.test(h)) return { name: 'sessions', tab: 'sessions' };
    if (/^\/techniques\/?$/.test(h)) return { name: 'techniques', tab: 'techniques' };
    if (/^\/pictures\/?$/.test(h)) return { name: 'pictures', tab: 'pictures' };
    if (/^\/words\/?$/.test(h)) return { name: 'words', tab: 'words' };
    const cl = h.match(/^\/caller\/?(\?debug)?$/);
    if (cl) return { name: 'caller', tab: 'drills', arg: cl[1] ? 'debug' : undefined };
    if (/^\/timer\/?$/.test(h)) return { name: 'timer', tab: 'drills' };
    const dr = h.match(/^\/drills(?:\/([a-z0-9-]+))?\/?$/);
    if (dr) return { name: 'drills', tab: 'drills', arg: dr[1] };
    return { name: 'home', tab: 'home' };
  }

  const TITLES = { home: 'Home', sessions: 'Sessions', techniques: 'Techniques', pictures: 'Pictures', drills: 'Drills', caller: 'Combo caller', timer: 'Round timer', words: 'Words' };

  function render() {
    if (!state.loaded) return;
    closePicture();
    closeSheet(true);
    const r = parseRoute();
    const key = `${r.name}:${r.arg || ''}`;
    const changed = key !== currentRoute;
    currentRoute = key;
    if (caller.s && r.name !== 'caller') stopCaller(false); // leaving the caller stops it
    if (r.name !== 'caller') cancelPrep();
    if (r.name !== 'timer') stopTimer(false); // leaving the timer stops it
    if (changed && r.name === 'timer') { state.timerView = 'setup'; loadTimerSounds(); }
    if (changed && r.name === 'caller') state.callerView = 'setup';
    if (r.name === 'caller') {
      if (r.arg === 'debug') state.callerDebug = true;
      loadBuffers(); // decode the clips now, so Start can play them straight away
    }

    let html;
    try {
      if (r.name === 'session') html = renderDetail(r.arg);
      else if (r.name === 'sessions') html = renderSessions();
      else if (r.name === 'techniques') html = renderTechniques();
      else if (r.name === 'pictures') html = renderPictures();
      else if (r.name === 'words') html = renderWords();
      else if (r.name === 'drills') html = renderDrills(r.arg);
      else if (r.name === 'caller') html = renderCaller();
      else if (r.name === 'timer') html = renderTimer();
      else html = renderHome();
    } catch (e) {
      console.warn('Render failed', e);
      html = `<section class="screen">${glow}<header class="hero"><div class="hero-top"><span class="eyebrow"><span class="dot"></span>Muay Thai</span></div><h1 class="hero-title is-text">Nothing here yet</h1></header>${emptyState('Nothing here yet', 'Something in the notes could not be read. The rest of the log is still here.', 'book')}</section>`;
    }
    view.innerHTML = html;

    document.querySelectorAll('.tab').forEach((a) => {
      a.classList.remove('is-tight');
      if (a.dataset.tab === r.tab) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    fitTabLabel();

    const s = r.name === 'session' ? sessionByDate(r.arg) : null;
    document.title = `${s ? `Day ${s.day}` : TITLES[r.name] || 'Home'} · Muay Thai Log`;

    if (changed) window.scrollTo(0, 0);
    if (r.name === 'timer') placeWheels();
    if (r.name === 'drills' && r.arg) focusDrill(r.arg);
    if (r.name === 'session') setupScrollSpy();
  }

  // If the active label doesn't fit (very narrow screen, large text), show the icon only.
  function fitTabLabel() {
    const act = document.querySelector('.tab[aria-current="page"]');
    if (!act) return;
    act.classList.remove('is-tight');
    if (act.scrollWidth > act.clientWidth + 1) act.classList.add('is-tight');
  }

  // Highlight the chip for the section in view, and pin the bar style once stuck.
  function setupScrollSpy() {
    if (spyObserver) spyObserver.disconnect();
    const bar = view.querySelector('.chipbar');
    if (!bar) return;
    const sections = [...view.querySelectorAll('.dsec')];
    const chips = [...bar.querySelectorAll('.chip')];
    const setActive = (id) => {
      chips.forEach((c) => {
        const on = c.dataset.target === id;
        c.classList.toggle('is-active', on);
        if (on) {
          c.setAttribute('aria-current', 'true');
          const sc = bar.querySelector('.chipbar-scroll');
          const left = c.offsetLeft - (sc.clientWidth - c.offsetWidth) / 2;
          sc.scrollTo({ left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        } else c.removeAttribute('aria-current');
      });
    };
    const onScroll = () => {
      const stickTop = parseFloat(getComputedStyle(bar).top) || 0;
      bar.classList.toggle('is-stuck', bar.getBoundingClientRect().top <= stickTop + 0.5);
      let current = sections[0] ? sections[0].id : '';
      for (const sec of sections) if (sec.getBoundingClientRect().top <= stickTop + 120) current = sec.id;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && sections.length) current = sections[sections.length - 1].id;
      if (current !== bar.dataset.active) { bar.dataset.active = current; setActive(current); }
    };
    let ticking = false;
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; if (document.body.contains(bar)) onScroll(); });
    };
    window.removeEventListener('scroll', window.__spy || (() => {}));
    window.__spy = handler;
    window.addEventListener('scroll', handler, { passive: true });
    onScroll();
  }

  // ---------- Bottom sheet ----------

  const sheetLayer = document.getElementById('sheet');
  const sheetBody = document.getElementById('sheet-body');
  let sheetReturn = null;
  let sheetTimer = null;

  function openSheet(html, trigger) {
    clearTimeout(sheetTimer);
    sheetReturn = trigger || null;
    sheetBody.innerHTML = html;
    sheetBody.scrollTop = 0;
    sheetLayer.hidden = false;
    document.body.classList.add('sheet-open');
    view.setAttribute('inert', '');
    document.querySelector('.tabbar').setAttribute('inert', '');
    requestAnimationFrame(() => {
      sheetLayer.classList.add('is-open');
      const btn = sheetBody.querySelector('.sheet-close');
      if (btn) btn.focus({ preventScroll: true });
    });
  }

  function closeSheet(immediate = false) {
    if (sheetLayer.hidden) return;
    sheetLayer.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    view.removeAttribute('inert');
    document.querySelector('.tabbar').removeAttribute('inert');
    const done = () => { sheetLayer.hidden = true; sheetBody.innerHTML = ''; };
    if (immediate || reduceMotion.matches) done();
    else sheetTimer = setTimeout(done, 260);
    if (!immediate && sheetReturn && document.body.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
    sheetReturn = null;
  }

  // ---------- Events ----------

  function toggleTech(btn, force) {
    const art = btn.closest('.tech');
    const open = force !== undefined ? force : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    art.classList.toggle('open', open);
    const panel = art.querySelector('.tech-panel');
    if (open) panel.removeAttribute('inert');
    else panel.setAttribute('inert', '');
  }

  // Jump to a drill from a technique sheet or link: scroll it into view and ring it.
  function focusDrill(id) {
    const card = document.getElementById(`drill-${id}`);
    if (!card) return;
    card.classList.add('is-focus');
    const top = card.getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top, behavior: 'auto' });
  }

  function toggleHow(btn, force) {
    const box = btn.closest('.drill-how');
    const open = force !== undefined ? force : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    box.classList.toggle('open', open);
    const panel = box.querySelector('.how-panel');
    if (open) panel.removeAttribute('inert');
    else panel.setAttribute('inert', '');
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;

    if (a === 'toggle-tech') {
      toggleTech(el);
      const all = view.querySelector('[data-action="expand-all"]');
      if (all) {
        const btns = [...view.querySelectorAll('.tech-toggle')];
        const allOpen = btns.every((b) => b.getAttribute('aria-expanded') === 'true');
        all.textContent = allOpen ? 'Collapse all' : 'Expand all';
        all.setAttribute('aria-pressed', String(allOpen));
      }
    } else if (a === 'expand-all') {
      const open = el.getAttribute('aria-pressed') !== 'true';
      view.querySelectorAll('.tech-toggle').forEach((b) => toggleTech(b, open));
      el.setAttribute('aria-pressed', String(open));
      el.textContent = open ? 'Collapse all' : 'Expand all';
    } else if (a === 'scroll-to') {
      const target = document.getElementById(el.dataset.target);
      if (target) {
        const bar = view.querySelector('.chipbar');
        const offset = bar ? bar.offsetHeight + parseFloat(getComputedStyle(bar).top) + 8 : 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        const h = target.querySelector('h2');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
    } else if (a === 'cal-prev' || a === 'cal-next') {
      const m = state.calMonth;
      state.calMonth = new Date(m.getFullYear(), m.getMonth() + (a === 'cal-next' ? 1 : -1), 1);
      const holder = document.getElementById('cal');
      holder.innerHTML = calendarCard();
      const again = holder.querySelector(`[data-action="${a}"]`);
      if (again) again.focus();
    } else if (a === 'filter') {
      state.techFilter = el.dataset.key;
      view.querySelectorAll('[data-action="filter"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      document.getElementById('tgrid').innerHTML = techGrid();
    } else if (a === 'caller-set' || a === 'caller-combo') {
      const set = callerSettings();
      if (a === 'caller-set') {
        const k = el.dataset.key;
        set[k] = k === 'pace' || k === 'set' ? el.dataset.value : Number(el.dataset.value);
      } else {
        const code = el.dataset.code;
        set.off = set.off.includes(code) ? set.off.filter((x) => x !== code) : [...set.off, code];
      }
      saveCallerSettings();
      const y = window.scrollY;
      const focusSel = a === 'caller-set' ? `[data-action="caller-set"][data-key="${el.dataset.key}"][data-value="${el.dataset.value}"]` : `[data-action="caller-combo"][data-code="${el.dataset.code}"]`;
      view.innerHTML = renderCaller();
      window.scrollTo(0, y);
      const again = view.querySelector(focusSel);
      if (again) again.focus({ preventScroll: true });
    } else if (a === 'caller-start' || a === 'caller-again') {
      startCaller();
    } else if (a === 'caller-pause') {
      togglePause();
    } else if (a === 'caller-stop') {
      stopCaller();
    } else if (a === 'caller-tick-drill') {
      if (!isDoneToday(el.dataset.id)) toggleDone(el.dataset.id);
      view.innerHTML = renderCaller();
    } else if (a === 'timer-set') {
      setTimer(el.dataset.key, el.dataset.value);
    } else if (a === 'timer-wheel') {
      turnWheel(el.parentElement, [...el.parentElement.children].indexOf(el));
    } else if (a === 'timer-start') {
      startTimer();
    } else if (a === 'timer-pause') {
      toggleTimerPause();
    } else if (a === 'timer-stop') {
      stopTimer();
    } else if (a === 'drill-filter') {
      state.drillFilter = el.dataset.key;
      view.querySelectorAll('[data-action="drill-filter"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      document.getElementById('drill-list').innerHTML = drillList();
    } else if (a === 'drill-done') {
      const id = el.dataset.id;
      toggleDone(id);
      const card = document.getElementById(`drill-${id}`);
      const d = state.drills.find((x) => x.id === id);
      if (card && d) {
        const wasOpen = card.querySelector('.drill-how.open');
        card.outerHTML = drillCard(d);
        const fresh = document.getElementById(`drill-${id}`);
        if (wasOpen) toggleHow(fresh.querySelector('.how-toggle'), true);
        fresh.querySelector('.done-btn').focus({ preventScroll: true });
      }
      const today = document.getElementById('drill-today');
      if (today) today.innerHTML = drillToday();
    } else if (a === 'toggle-how') {
      toggleHow(el);
    } else if (a === 'go-category') {
      state.techFilter = el.dataset.key;
      location.hash = '#/techniques';
    } else if (a === 'open-tech') {
      const t = state.techniques.find((x) => x.id === el.dataset.id);
      if (t) openSheet(techSheet(t), el);
    } else if (a === 'close-sheet') {
      closeSheet();
    } else if (a === 'open-picture') {
      const t = state.techniques.find((x) => x.id === el.dataset.id);
      if (t) openPicture(t, Number(el.dataset.i) || 0, el);
    } else if (a === 'close-picture') {
      // Tapping the dark area closes; tapping the picture itself or swiping doesn't.
      if (el.classList.contains('lb-stage') && (e.target.tagName === 'IMG' || lb.swiped)) { lb.swiped = false; return; }
      closePicture();
    } else if (a === 'picture-prev' || a === 'picture-next') {
      stepPicture(a === 'picture-prev' ? -1 : 1);
    } else if (a === 'words-mode') {
      if (state.wordsMode === el.dataset.mode) return;
      state.wordsMode = el.dataset.mode;
      state.flash.revealed = false;
      view.querySelectorAll('[data-action="words-mode"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      document.getElementById('words-body').innerHTML = state.wordsMode === 'flash' ? flashView(allWords()) : wordsListView(allWords());
    } else if (a === 'clear-search') {
      state.wordsQuery = '';
      const input = document.getElementById('word-search');
      input.value = '';
      el.hidden = true;
      document.getElementById('word-results').innerHTML = wordResults(allWords());
      input.focus();
    } else if (a === 'flip' || a === 'flash-prev' || a === 'flash-next' || a === 'shuffle') {
      const f = state.flash;
      const words = allWords();
      if (a === 'flip') f.revealed = !f.revealed;
      if (a === 'flash-prev' && f.i > 0) { f.i--; f.revealed = false; }
      if (a === 'flash-next' && f.i < words.length - 1) { f.i++; f.revealed = false; }
      if (a === 'shuffle') {
        const o = words.map((_, i) => i);
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        f.order = o; f.i = 0; f.revealed = false;
      }
      if (a === 'flip') {
        // Toggle in place so the transition runs and focus stays on the card.
        el.classList.toggle('is-revealed', f.revealed);
        el.setAttribute('aria-label', f.revealed ? 'Show what I said' : 'Reveal the standard term');
        const [front, back] = el.querySelectorAll('.flash-face');
        (f.revealed ? back : front).removeAttribute('aria-hidden');
        (f.revealed ? front : back).setAttribute('aria-hidden', 'true');
        return;
      }
      document.getElementById('words-body').innerHTML = flashView(words);
      const focusSel = a === 'shuffle' ? '[data-action="shuffle"]' : `[data-action="${a}"]`;
      const next = document.querySelector(`${focusSel}:not([disabled])`) || document.querySelector('[data-action="flip"]');
      if (next) next.focus();
    }
  });

  let pressTimer = null;
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#live-round')) return;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      state.callerDebug = !state.callerDebug;
      updateLive(false);
    }, 700);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => document.addEventListener(t, () => clearTimeout(pressTimer), true));

  // Swipe left / right in the full-screen view.
  let swipeX = null;
  lightbox.addEventListener('pointerdown', (e) => { swipeX = e.target.closest('.lb-stage') ? e.clientX : null; lb.swiped = false; });
  lightbox.addEventListener('pointerup', (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) { lb.swiped = true; stepPicture(dx < 0 ? 1 : -1); }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'word-search') return;
    state.wordsQuery = e.target.value;
    const clear = view.querySelector('[data-action="clear-search"]');
    if (clear) clear.hidden = !state.wordsQuery;
    document.getElementById('word-results').innerHTML = wordResults(allWords());
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closePicture(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); stepPicture(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (e.key === 'Tab') {
        const f = [...lightbox.querySelectorAll('a[href], button:not([disabled])')];
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (!sheetLayer.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key === 'Tab') {
        const f = [...sheetLayer.querySelectorAll('a[href], button:not([disabled])')];
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  });

  sheetLayer.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#/"]')) closeSheet(true);
  });

  window.addEventListener('hashchange', render);
  window.addEventListener('resize', fitTabLabel);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTabLabel);

  // ---------- Start ----------

  load()
    .catch((e) => { console.warn('Load failed', e); state.loaded = true; })
    .then(render);
})();
