/* SchoolSaathi: stylised live map of Jaipur with simulated buses */
(function () {
const SS = window.SS, html = SS.html, t = SS.t;
const HUES = ['#4f46e5', '#0284c7', '#7c3aed', '#2563eb', '#0891b2', '#6366f1', '#0f766e', '#9333ea', '#1d4ed8', '#0e7490'];
SS.HUES = HUES;
const W = 1040, H = 660;

function Backdrop() {
  const sc = SS.SCHOOL, b2 = SS.busDefs[1].stops[1];
  return html`<g aria-hidden="true">
    <rect width=${W} height=${H} fill="var(--map)" />
    <g opacity=".9">${[0, 1, 2, 3].map(i => html`<path key=${i} d=${`M${40 + i * 18} ${-10} C ${120 + i * 30} ${60 + i * 14}, ${250 + i * 10} ${40 + i * 18}, ${330 - i * 6} ${-10}`} fill="none" stroke="var(--hill)" stroke-width="1.4" />`)}</g>
    <path d="M0 0 H360 C300 50 220 80 120 70 C60 65 20 90 0 120 Z" fill="var(--hill)" opacity=".35" />
    <text x="40" y="34" className="mlab">${t('Nahargarh hills')}</text>
    <ellipse cx=${sc.x} cy=${sc.y} rx="420" ry="285" fill="none" stroke="var(--road)" stroke-width="12" />
    <ellipse cx=${sc.x} cy=${sc.y} rx="250" ry="170" fill="none" stroke="var(--road)" stroke-width="8" />
    ${[[0, 330, W, 300], [520, 0, 540, H], [80, H, 900, 0], [0, 520, W, 160]].map((l, i) => html`<line key=${i} x1=${l[0]} y1=${l[1]} x2=${l[2]} y2=${l[3]} stroke="var(--road)" stroke-width="9" stroke-linecap="round" />`)}
    <rect x="380" y="120" width="170" height="92" rx="14" fill="var(--pink)" stroke="var(--pinks)" stroke-dasharray="6 5" stroke-width="1.5" />
    <text x="392" y="140" className="mlab">${t('Walled City')}</text>
    <ellipse cx=${b2.x + 24} cy=${b2.y - 6} rx="34" ry="17" fill="var(--water)" />
    <text x="700" y="640" className="mlab">${t('Jaipur Airport')} →</text>
    <path d="M880 40 l14 0 l4 -6 l4 6 l14 0 l-14 4 l2 10 l-6 -4 l-6 4 l2 -10 z" fill="var(--hill)" opacity=".6" />
  </g>`;
}

SS.FleetMap = ({ focus, select, onSelect, home, labels = 'focus', zoom, height, hide }) => {
  const S = SS.useS();
  const defs = SS.busDefs, sc = SS.SCHOOL;
  let vb = `0 0 ${W} ${H}`;
  if (zoom) { const d = defs[zoom - 1], xs = d.stops.map(s => s.x).concat(sc.x), ys = d.stops.map(s => s.y).concat(sc.y); const x0 = Math.min(...xs) - 70, x1 = Math.max(...xs) + 70, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 60; const w = Math.max(x1 - x0, (y1 - y0) * 1.3), hh = w / 1.3; vb = `${(x0 + x1) / 2 - w / 2} ${(y0 + y1) / 2 - hh / 2} ${w} ${hh}`; }
  const sz = zoom ? 1.5 : 1;
  return html`<div className="map" style=${height ? { height } : null}><svg viewBox=${vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label=${t('Live map of school bus routes in Jaipur')}>
    <${Backdrop} />
    ${defs.map((d, i) => { const f = !focus || focus === d.id; return html`<g key=${d.id} opacity=${f ? 1 : .22} className="rt">
      <polyline points=${d.stops.map(s => s.x + ',' + s.y).concat(sc.x + ',' + sc.y).join(' ')} fill="none" stroke=${HUES[i]} stroke-width=${(focus === d.id ? 6 : 4) * (zoom ? .8 : 1)} stroke-linejoin="round" stroke-linecap="round" opacity=".8" />
      ${d.stops.map((s, k) => html`<g key=${k}><circle cx=${s.x} cy=${s.y} r=${6 * sz * (zoom ? .7 : 1)} fill="var(--bg)" stroke=${HUES[i]} stroke-width=${2.5 * (zoom ? .8 : 1)} />
        ${(labels === 'all' || (labels === 'focus' && focus === d.id) || (labels === 'focus' && !focus && k === 0)) && html`<text x=${s.x + (s.x < sc.x ? -10 : 10)} y=${s.y + (k % 2 ? 18 : -10) * (zoom ? .8 : 1)} textAnchor=${s.x < sc.x ? 'end' : 'start'} className=${'slab' + (zoom ? ' z' : '')}>${s.n}</text>`}</g>`)}
    </g>`; })}
    ${home && html`<g transform=${`translate(${home.x},${home.y})`}><circle r=${zoom ? 20 : 16} fill="none" stroke="var(--ind)" stroke-width="2" stroke-dasharray="4 3"><animate attributeName="r" values=${zoom ? '16;24;16' : '13;19;13'} dur="2.4s" repeatCount="indefinite" /></circle><text y=${zoom ? -26 : -22} textAnchor="middle" className="slab hm">${t('Your stop')}</text></g>`}
    <g transform=${`translate(${sc.x - 22},${sc.y - 26})`}><path d="M0 18 L22 4 L44 18Z" fill="var(--navy)" /><rect x="3" y="18" width="38" height="26" rx="3" fill="var(--bg)" stroke="var(--navy)" stroke-width="2.5" /><rect x="18" y="30" width="8" height="14" fill="var(--navy)" /><path d="M22 4V-10l10 4-10 4" fill="var(--ind)" stroke="var(--navy)" stroke-width="1.5" /></g>
    <text x=${sc.x} y=${sc.y + 36} textAnchor="middle" className="slab sch">Sunrise International School</text>
    ${S.buses.filter(b => b.id !== hide).map(b => { const p = SS.pos(b), st = SS.status(b), f = !focus || focus === b.id, sel = select === b.id, late = Math.round(SS.proj(b)); const col = st.k === 'bad' ? 'var(--red)' : st.k === 'warn' ? 'var(--amber)' : b.state === 'run' ? 'var(--navy)' : 'var(--mute-2)';
      return html`<g key=${b.id} className="bm" style=${{ transform: `translate(${p.x}px,${p.y}px) scale(${zoom ? 1.15 : 1})`, opacity: f ? 1 : .35, cursor: onSelect ? 'pointer' : 'default' }} onClick=${onSelect ? () => onSelect(b.id) : null} role=${onSelect ? 'button' : null} aria-label=${'Bus ' + b.id + ', ' + SS.tx(st.t)}>
        ${(sel || (focus === b.id && b.state === 'run')) && html`<circle r="26" fill=${col} opacity=".14"><animate attributeName="r" values="18;30;18" dur="2s" repeatCount="indefinite" /></circle>`}
        <rect x="-19" y="-13" width="38" height="26" rx="8" fill=${col} stroke="var(--bg)" stroke-width="2.5" />
        <text y="5" textAnchor="middle" className="bnum">${b.id}</text>
        ${late >= S.settings.threshold && b.state === 'run' && html`<g transform="translate(18,-16)"><rect x="-2" y="-10" width="34" height="16" rx="8" fill="var(--red)" /><text x="15" y="2" textAnchor="middle" className="blate">+${late}m</text></g>`}
      </g>`; })}
  </svg></div>`;
};
})();
