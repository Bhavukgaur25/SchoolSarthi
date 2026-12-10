/* SchoolSaathi UI kit */
(function () {
const SS = window.SS, h = React.createElement, { useState, useEffect, useRef, useMemo } = React;
const html = SS.html = htm.bind(h);
SS.useS = () => { const [, f] = useState(0); useEffect(() => SS.sub(() => f(x => x + 1)), []); return SS.S; };
SS.t = k => SS.S.lang === 'hi' ? ((SS.HI || {})[k] || k) : k;
SS.tx = o => o == null ? '' : typeof o === 'string' ? SS.t(o) : (o[SS.S.lang] || o.en);
const t = SS.t;

/* icons: 24px stroke paths */
const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  bus: 'M6 17h12M6 17v2m12-2v2M5 4h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 11h16M8 14h.01M16 14h.01',
  book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13v-4',
  cal: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2v4M16 2v4',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  users: 'M16 21a6 6 0 0 0-12 0M10 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21a5 5 0 0 0-5-5M16 3.5a4 4 0 0 1 0 7.5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
  check: 'M20 6 9 17l-5-5',
  x: 'M18 6 6 18M6 6l12 12',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6',
  rupee: 'M6 4h12M6 9h12M14 20 7 13h2a5 5 0 0 0 0-9',
  mega: 'M3 11v3a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6M20 6a8 8 0 0 1 0 12',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8',
  plus: 'M12 5v14M5 12h14',
  send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  grad: 'M22 9 12 4 2 9l10 5 10-5zM6 11v5c3 2 9 2 12 0v-5',
  pen: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM14 6l4 4',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  pin: 'M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  play: 'M7 4v16l13-8z', pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  reset: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z',
  wallet: 'M20 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6M17 14h.01',
  gauge: 'M12 14l4-4M3.3 19a10 10 0 1 1 17.4 0',
  siren: 'M7 18v-6a5 5 0 0 1 10 0v6M5 21h14M5 18h14M12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4',
  layers: 'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  clip: 'M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM8 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2M9 13l2 2 4-4',
  left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6', down: 'M6 9l6 6 6-6',
  trend: 'M22 7 13.5 15.5 8.5 10.5 2 17M16 7h6v6',
  star: 'M12 2l3 6.3 7 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 7-1z',
  flag: 'M4 22V4M4 4h13l-2 4 2 4H4',
  key: 'M15 7a4 4 0 1 1-3.5 6L4 20.5V17h3v-3h3l1.5-1.5A4 4 0 0 1 15 7z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  door: 'M14 4h5v16h-5M10 17l5-5-5-5M15 12H3'
};
SS.Icon = ({ n, s = 18, c }) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke=${c || 'currentColor'} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style=${{ flex: 'none' }}><path d=${P[n] || P.file} /></svg>`;
const Icon = SS.Icon;

SS.QGrid = ({ items }) => html`<div className="qgrid">${items.map((x, k) => html`<button key=${x.l} className=${'qa c' + (x.c != null ? x.c : k)} onClick=${x.on}><span className="qi"><${Icon} n=${x.i} s=${21} />${x.b ? html`<span className="nb">${x.b}</span>` : null}</span><span className="ql">${x.l}</span></button>`)}</div>`;
SS.Btn = ({ kind = 'sec', sm, icon, children, ...p }) => html`<button type="button" className=${'btn ' + kind + (sm ? ' sm' : '')} ...${p}>${icon && html`<${Icon} n=${icon} s=${sm ? 15 : 17} />`}${children}</button>`;
SS.Badge = ({ k = 'mute', children, dot }) => html`<span className=${'bdg ' + k}>${dot && html`<i></i>`}${children}</span>`;
SS.Card = ({ title, sub, action, children, className = '', pad = true, icon }) => html`<section className=${'card ' + className}>
  ${(title || action) && html`<header className="ch"><div>${title && html`<h3>${icon && html`<span className="chi"><${Icon} n=${icon} s=${15} /></span>`}${title}</h3>`}${sub && html`<p>${sub}</p>`}</div>${action}</header>`}
  <div className=${pad ? 'cb' : ''}>${children}</div></section>`;
SS.Stat = ({ label, value, sub, k, icon, delta }) => html`<div className=${'stat ' + (k || '')}>
  <div className="sl">${icon && html`<span className="si"><${Icon} n=${icon} s=${16} /></span>`}${label}</div>
  <div className="sv">${value}</div>${(sub || delta) && html`<div className="ss">${delta && html`<span className=${'dl ' + (delta[0] === '-' ? 'neg' : 'pos')}>${delta}</span>`} ${sub}</div>`}</div>`;
SS.Seg = ({ opts, v, on, small }) => html`<div className=${'seg' + (small ? ' sm' : '')} role="tablist">${opts.map(o => html`<button key=${o.v} role="tab" aria-selected=${v === o.v} className=${v === o.v ? 'on' : ''} onClick=${() => on(o.v)}>${o.icon && html`<${Icon} n=${o.icon} s=${15} />`}${o.l}${o.b ? html`<span className="nb">${o.b}</span>` : null}</button>`)}</div>`;
SS.Field = ({ label, children, hint }) => html`<label className="fld"><span>${label}</span>${children}${hint && html`<small>${hint}</small>`}</label>`;
SS.Avatar = ({ name = '?', s = 36, hue }) => { const n = name.replace(/^(Mr\.|Ms\.|Dr\.)\s*/, ''); const i = n.split(' ').map(x => x[0]).slice(0, 2).join(''); const hh = hue != null ? hue : [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360; return html`<span className="av" style=${{ width: s, height: s, fontSize: s * .38, background: `hsl(${hh} 70% 94%)`, color: `hsl(${hh} 55% 32%)` }}>${i}</span>`; };
SS.Empty = ({ icon = 'inbox', text }) => html`<div className="empty"><${Icon} n=${icon} s=${26} /><p>${text}</p></div>`;
SS.Switch = ({ on, set, label }) => html`<button type="button" role="switch" aria-checked=${!!on} className=${'sw' + (on ? ' on' : '')} onClick=${() => set(!on)}><i></i>${label && html`<span>${label}</span>`}</button>`;
SS.Progress = ({ v, k }) => html`<div className=${'prog ' + (k || '')}><i style=${{ width: Math.max(0, Math.min(100, v)) + '%' }}></i></div>`;

SS.Modal = ({ open, onClose, title, children, foot, wide }) => {
  useEffect(() => { if (!open) return; const f = e => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [open]);
  if (!open) return null;
  return html`<div className="mov" onClick=${e => e.target === e.currentTarget && onClose()}><div className=${'mdl' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label=${title}>
    <header><h3>${title}</h3><button className="ib" aria-label=${t('Close')} onClick=${onClose}><${Icon} n="x" /></button></header>
    <div className="mb">${children}</div>${foot && html`<footer>${foot}</footer>`}</div></div>`;
};

/* charts */
SS.Bars = ({ rows, fmt = v => v, max }) => { const m = max || Math.max(...rows.map(r => r.v), 1); return html`<div className="bars">${rows.map(r => html`<div className="br" key=${r.l}><span className="bl">${r.l}</span><div className="bt"><i style=${{ width: (r.v / m * 100) + '%', background: r.c || 'var(--ind)' }}></i>${r.v2 != null && html`<b style=${{ left: (r.v2 / m * 100) + '%' }} title="Class average"></b>`}</div><span className="bv">${fmt(r.v)}</span></div>`)}</div>`; };
SS.Cols = ({ data, h: hh = 160, fmt = v => v, max, hl }) => { const m = max || Math.max(...data.map(d => d.v), 1); return html`<div className="cols" style=${{ height: hh }}>${data.map((d, i) => html`<div className="col" key=${i} title=${d.l + ': ' + fmt(d.v)}><span className="cv">${fmt(d.v)}</span><i style=${{ height: (d.v / m * 100) + '%', background: d.c || (hl === i ? 'var(--ind)' : 'var(--ind-2)') }}></i><span className="cl">${d.l}</span></div>`)}</div>`; };
SS.Line = ({ labels, series, h: hh = 180, min, max, fmt = v => v }) => {
  const ref = useRef(), [w, setW] = useState(500);
  useEffect(() => { const ro = new ResizeObserver(e => setW(e[0].contentRect.width)); ro.observe(ref.current); return () => ro.disconnect(); }, []);
  const all = series.flatMap(s => s.v.filter(x => x != null)), lo = min != null ? min : Math.min(...all), hi = max != null ? max : Math.max(...all), pl = 34, pr = 10, pt = 10, pb = 24;
  const X = i => pl + i * (w - pl - pr) / Math.max(1, labels.length - 1), Y = v => pt + (1 - (v - lo) / ((hi - lo) || 1)) * (hh - pt - pb);
  const ticks = [lo, (lo + hi) / 2, hi], step = Math.ceil(labels.length / Math.max(2, Math.floor(w / 70)));
  return html`<div ref=${ref} className="line"><svg width=${w} height=${hh} role="img" aria-label=${series.map(s => s.n).join(', ')}>
    ${ticks.map(v => html`<g key=${v}><line x1=${pl} x2=${w - pr} y1=${Y(v)} y2=${Y(v)} stroke="var(--line)" /><text x=${pl - 6} y=${Y(v) + 4} textAnchor="end">${fmt(Math.round(v))}</text></g>`)}
    ${labels.map((l, i) => i % step === 0 && html`<text key=${'l' + i} x=${X(i)} y=${hh - 6} textAnchor="middle">${l}</text>`)}
    ${series.map(s => { const pts = s.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean); return html`<g key=${s.n}>${s.area && html`<path d=${'M' + pts.map(p => p.join(',')).join('L') + `L${pts[pts.length - 1][0]},${hh - pb}L${pts[0][0]},${hh - pb}Z`} fill=${s.c} opacity=".08" />`}<polyline points=${pts.map(p => p.join(',')).join(' ')} fill="none" stroke=${s.c} stroke-width="2.4" stroke-dasharray=${s.dash ? '5 4' : ''} stroke-linejoin="round" />${pts.map((p, i) => html`<circle key=${i} cx=${p[0]} cy=${p[1]} r=${pts.length < 12 ? 3.5 : 0} fill="var(--bg)" stroke=${s.c} stroke-width="2" />`)}</g>`; })}
  </svg>${series.length > 1 && html`<div className="lg">${series.map(s => html`<span key=${s.n}><i style=${{ background: s.c }}></i>${s.n}</span>`)}</div>`}</div>`;
};
SS.Donut = ({ v, total = 100, s = 120, c = 'var(--ind)', label, sub }) => { const r = s / 2 - 9, C = 2 * Math.PI * r, f = Math.min(1, v / total); return html`<div className="donut" style=${{ width: s, height: s, '--ds': s + 'px' }}><svg width=${s} height=${s} aria-hidden="true"><circle cx=${s / 2} cy=${s / 2} r=${r} fill="none" stroke="var(--line)" stroke-width="10" /><circle cx=${s / 2} cy=${s / 2} r=${r} fill="none" stroke=${c} stroke-width="10" stroke-linecap="round" stroke-dasharray=${C * f + ' ' + C} transform=${`rotate(-90 ${s / 2} ${s / 2})`} style=${{ transition: 'stroke-dasharray .6s' }} /></svg><div><b>${label}</b>${sub && html`<small>${sub}</small>`}</div></div>`; };

/* table */
SS.Table = ({ cols, rows, page = 10, search, filters, empty, onRow, rowKey = r => r.id }) => {
  const [q, setQ] = useState(''), [pg, setPg] = useState(0), [sort, setSort] = useState(null);
  let r = rows;
  if (q && search) { const qq = q.toLowerCase(); r = r.filter(x => search(x).toLowerCase().includes(qq)); }
  if (sort) { const c = cols.find(c => c.k === sort.k); const v = c.sv || (x => x[c.k]); r = [...r].sort((a, b) => { const A = v(a), B2 = v(b); return (A > B2 ? 1 : A < B2 ? -1 : 0) * sort.d; }); }
  const n = Math.max(1, Math.ceil(r.length / page)), p = Math.min(pg, n - 1), view = r.slice(p * page, p * page + page);
  return html`<div className="tbl">
    ${(search || filters) && html`<div className="tbar">${search && html`<div className="srch"><${Icon} n="search" s=${16} /><input value=${q} onInput=${e => { setQ(e.target.value); setPg(0); }} placeholder=${t('Search')} aria-label=${t('Search')} /></div>`}${filters}</div>`}
    <div className="scroll"><table><thead><tr>${cols.map(c => html`<th key=${c.k} style=${{ textAlign: c.a || 'left', width: c.w }} onClick=${() => c.sort !== false && setSort(s => ({ k: c.k, d: s && s.k === c.k ? -s.d : 1 }))} className=${c.sort !== false ? 'srt' : ''}>${c.l}${sort && sort.k === c.k ? (sort.d > 0 ? ' ↑' : ' ↓') : ''}</th>`)}</tr></thead>
    <tbody>${view.map(x => html`<tr key=${rowKey(x)} onClick=${onRow ? () => onRow(x) : null} className=${onRow ? 'clk' : ''}>${cols.map(c => html`<td key=${c.k} style=${{ textAlign: c.a || 'left' }}>${c.r ? c.r(x) : x[c.k]}</td>`)}</tr>`)}</tbody></table>
    ${!view.length && html`<${SS.Empty} text=${empty || t('Nothing found')} />`}</div>
    ${r.length > page && html`<div className="pgr"><span>${p * page + 1}–${Math.min(r.length, p * page + page)} ${t('of')} ${r.length}</span><button className="ib" disabled=${p === 0} onClick=${() => setPg(p - 1)} aria-label=${t('Previous')}><${Icon} n="left" /></button><button className="ib" disabled=${p >= n - 1} onClick=${() => setPg(p + 1)} aria-label=${t('Next')}><${Icon} n="right" /></button></div>`}
  </div>`;
};

SS.Timeline = ({ items }) => html`<ol className="tline">${items.map((x, i) => html`<li key=${i} className=${x.k || ''}><i></i><div><b>${x.title}</b>${x.sub && html`<small>${x.sub}</small>`}</div><time>${x.t || ''}</time></li>`)}</ol>`;

SS.Toasts = () => { const S = SS.useS(); return html`<div className="toasts" role="status" aria-live="polite">${S.toasts.slice(-3).map(x => html`<div key=${x.id} className=${'toast ' + x.kind}><${Icon} n=${x.kind === 'delay' || x.kind === 'alert' ? 'alert' : x.kind === 'board' || x.kind === 'arrive' ? 'check' : 'bell'} s=${18} /><div><b>${SS.tx(x.title)}</b><p>${SS.tx(x.body)}</p></div></div>`)}</div>`; };

/* status helpers */
SS.kOf = st => ({ P: 'ok', A: 'bad', L: 'warn', LV: 'info', H: 'mute' })[st] || 'mute';
SS.attLabel = st => t({ P: 'Present', A: 'Absent', L: 'Late', LV: 'On leave', H: 'Holiday' }[st] || 'Not marked');
SS.ago = m => SS.fmt(m);
SS.useNow = () => SS.S.now;

/* notification list (shared) */
SS.NotifList = ({ role, child, max = 50 }) => {
  const S = SS.useS();
  const list = S.notifs.filter(n => n.to.includes(role) && (!child || !n.child || n.child === child)).slice(0, max);
  useEffect(() => () => { list.forEach(n => n.read = true); }, []);
  if (!list.length) return html`<${SS.Empty} icon="bell" text=${t('No notifications yet. They appear here as the day runs.')} />`;
  return html`<ul className="nlist">${list.map(n => html`<li key=${n.id} className=${n.kind + (n.read ? '' : ' unread')}><span className="ni"><${Icon} n=${n.kind === 'delay' || n.kind === 'alert' ? 'alert' : n.kind === 'board' || n.kind === 'arrive' ? 'check' : n.kind === 'near' ? 'bus' : n.kind === 'msg' ? 'chat' : n.kind === 'hw' ? 'book' : n.kind === 'fee' ? 'wallet' : 'bell'} s=${16} /></span><div><b>${SS.tx(n.title)}</b><p>${SS.tx(n.body)}</p><time>${SS.fmt(n.t)}${n.child ? ' · ' + SS.stu(n.child).name.split(' ')[0] : ''}</time></div></li>`)}</ul>`;
};
SS.unread = (role, child) => SS.S.notifs.filter(n => !n.read && n.to.includes(role) && (!child || !n.child || n.child === child)).length;
SS.markRead = role => { SS.S.notifs.forEach(n => { if (n.to.includes(role)) n.read = true; }); SS.emit(); };

/* announcements list */
SS.AnnList = ({ aud, sec, max = 20 }) => { const S = SS.useS(); const list = S.announcements.filter(a => a.aud === 'All' || aud.includes(a.aud) || (sec && a.aud === 'Class ' + sec)).sort((a, b) => (b.pin - a.pin) || b.d.localeCompare(a.d)).slice(0, max);
  return html`<ul className="ann">${list.map(a => html`<li key=${a.id}><div className="ah">${a.pin && html`<${SS.Badge} k="ind">${t('Pinned')}<//>`}<span>${SS.tx(a.by)} · ${SS.dateLabel(a.d, S.lang)}</span>${a.aud !== 'All' && html`<${SS.Badge}>${t(a.aud)}<//>`}</div><b>${SS.tx(a.title)}</b><p>${SS.tx(a.body)}</p></li>`)}</ul>`; };
})();
