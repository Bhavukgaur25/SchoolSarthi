/* SchoolSaathi: Transport Manager desk */
(function () {
const SS = window.SS, html = SS.html, { useState } = React, t = SS.t, tx = SS.tx, Icon = SS.Icon, { Btn, Badge, Card, Modal, Field, Avatar, Empty, Seg, Stat, Table, Progress } = SS;
const TODAY = SS.TODAY;
const H = ({ title, sub, action }) => html`<div className="ph"><div><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div>${action}</div>`;
const JL = { home: 'Waiting at home', atStop: 'At stop', onbus: 'On bus', school: 'At school', onbusPM: 'On bus (home)', atStopPM: 'At drop stop', home2: 'Dropped off', absent: 'Absent', held: 'Held on bus' };
SS.JL = JL;
const jk = st => ({ onbus: 'ind', onbusPM: 'ind', school: 'ok', home2: 'ok', absent: 'mute', held: 'bad', atStop: 'warn', atStopPM: 'warn' })[st] || '';

SS.reportIncident = (bus, type, sev, note, by) => {
  const S = SS.S, n = { id: 'INC-' + (301 + S.incidents.length), bus, type, sev, note, by, t: S.now, status: 'Open' };
  S.incidents.unshift(n); SS.alert(bus, 'incident', SS.L(`${type} on Bus ${bus}: ${note || 'reported'}`, `बस ${bus}: ${type}`));
  SS.notify({ to: ['transport', 'principal'], title: SS.L(`Incident on Bus ${bus}: ${type}`, `बस ${bus} पर घटना: ${type}`), body: SS.L(`${sev} severity · ${note || 'No details'} · reported by ${by}`, `${sev} · ${by}`), kind: 'alert', from: by === 'Mahesh Meena' ? 'driver' : 'admin' });
  return n;
};

function BusPanel({ id }) {
  const S = SS.useS(), b = SS.B(id), d = SS.D(id), st = SS.status(b), w = SS.wps(b), kids = SS.kidsOn(b), on = kids.filter(s => ['onbus', 'onbusPM', 'atStop', 'atStopPM'].includes(S.j[s.id].st)).length;
  const sim = k => { if (k === 'delay') { SS.reportDelay(id, 10, SS.L('Simulated traffic jam', 'नकली ट्रैफ़िक जाम'), 'transport'); } else if (k === 'over') SS.overspeed(id, 57); else SS.deviate(id); SS.emit(); };
  return html`<${Card} title=${'Bus ' + id + ' · ' + d.reg} sub=${d.model + ' · ' + d.cap + ' ' + t('seats') + ' · ' + d.km + ' km ' + t('route')} icon="bus" action=${html`<${Badge} k=${st.k} dot>${tx(st.t)}<//>`}>
    <div className="g3">${[[t('Speed'), SS.speed(b) + ' km/h'], [t('On board'), on + '/' + kids.length], [t('Delay'), Math.round(SS.proj(b)) + ' min']].map(([a, v]) => html`<div key=${a}><div className="tiny muted">${a}</div><b style=${{ fontSize: 19, color: a === t('Speed') && SS.speed(b) > 40 ? 'var(--red)' : '' }}>${v}</b></div>`)}</div>
    <div className="list" style=${{ marginTop: 8 }}>${[[d.driver, t('Driver'), d.dPhone], [d.attendant, t('Attendant'), d.aPhone]].map(([n, r, p]) => html`<div className="li" key=${n}><${Avatar} name=${n} s=${30} /><div className="tx"><b>${n}</b><small>${r} · ${p}</small></div></div>`)}</div>
    <h4 style=${{ fontSize: 13.5, margin: '10px 0 6px' }}>${b.trip === 'am' ? t('Morning route') : t('Return route')}</h4>
    <${SS.Timeline} items=${w.map((p, i) => ({ title: p.k >= 0 ? d.stops[p.k].n : t('School'), sub: p.k >= 0 ? SS.kidsOn(b, p.k).length + ' ' + t('students') : '', t: SS.fmt(i <= b.idx ? p.t + b.delay : SS.eta(b, i)), k: i <= b.idx ? 'done' : i === b.idx + 1 && b.state === 'run' ? 'now' : '' }))} />
    <h4 style=${{ fontSize: 13.5, margin: '4px 0 6px' }}>${t('Simulate for demo')}</h4>
    <div className="row"><${Btn} sm icon="clock" onClick=${() => sim('delay')} disabled=${b.state === 'done'}>${t('Delay +10 min')}<//><${Btn} sm icon="gauge" onClick=${() => sim('over')} disabled=${b.state !== 'run'}>${t('Overspeed')}<//><${Btn} sm icon="route" onClick=${() => sim('dev')} disabled=${b.state !== 'run'}>${t('Route deviation')}<//></div><//>`;
}

function Live() {
  const S = SS.useS(), [sel, setSel] = useState(4), run = S.buses.filter(b => b.state === 'run'), late = run.filter(b => SS.proj(b) >= S.settings.threshold), unack = S.alerts.filter(a => !a.ack);
  const onb = S.buses.reduce((a, b) => a + SS.kidsOn(b).filter(s => ['onbus', 'onbusPM', 'atStop', 'atStopPM'].includes(S.j[s.id].st)).length, 0);
  return html`<${H} title=${t('Live fleet')} sub=${'10 ' + t('buses') + ' · ' + SS.students.filter(s => s.bus).length + ' ' + t('students use school transport')} />
    <div className="kpis"><${Stat} icon="bus" label=${t('On the road')} value=${run.length + '/10'} /><${Stat} icon="clock" label=${t('Running late')} value=${late.length} k=${late.length ? 'bad' : ''} sub=${t('over') + ' ' + S.settings.threshold + ' ' + t('min')} /><${Stat} icon="users" label=${t('Students on board')} value=${onb} /><${Stat} icon="alert" label=${t('Open alerts')} value=${unack.length} k=${unack.length ? 'bad' : ''} /></div>
    <div className="gA"><${Card} pad=${false}><div style=${{ padding: 12 }}><${SS.FleetMap} select=${sel} onSelect=${setSel} focus=${null} labels="focus" /><p className="tiny muted" style=${{ margin: '8px 4px 0' }}>${t('Click a bus on the map or in the table to see its details.')}</p></div><//><${BusPanel} id=${sel} /></div>
    <div className="gA"><${Card} title=${t('All buses')}><${SS.FleetTable} onSel=${setSel} sel=${sel} /><//><${Card} title=${t('Latest alerts')} icon="alert">${S.alerts.length ? html`<ul className="nlist">${S.alerts.slice(0, 6).map(a => html`<li key=${a.id} className=${a.ack ? '' : 'alert unread'}><span className="ni"><${Icon} n=${a.type === 'over' ? 'gauge' : a.type === 'dev' ? 'route' : a.type === 'incident' || a.type === 'sos' ? 'siren' : 'clock'} s=${16} /></span><div><b>${tx(a.text)}</b><time>${SS.fmt(a.t)}</time></div></li>`)}</ul>` : html`<${Empty} icon="shield" text=${t('All quiet. Alerts appear here.')} />`}<//></div>`;
}

function Alerts() {
  const S = SS.useS(), [f, setF] = useState('all'), list = S.alerts.filter(a => f === 'all' || a.type === f);
  const lab = { delay: t('Delay'), over: t('Overspeeding'), dev: t('Route deviation'), incident: t('Incident'), sos: 'SOS' };
  return html`<${H} title=${t('Alerts')} sub=${t('Delays, overspeeding, route deviations and incidents')} action=${html`<${Seg} opts=${[{ v: 'all', l: t('All') }, { v: 'delay', l: lab.delay }, { v: 'over', l: lab.over }, { v: 'dev', l: lab.dev }, { v: 'incident', l: lab.incident }]} v=${f} on=${setF} />`} />
    <${Card}>${list.length ? html`<${Table} rows=${list} page=${12} cols=${[{ k: 't', l: t('Time'), r: a => SS.fmt(a.t) }, { k: 'bus', l: t('Bus'), r: a => 'Bus ' + a.bus }, { k: 'type', l: t('Type'), r: a => html`<${Badge} k=${a.type === 'delay' ? 'warn' : 'bad'}>${lab[a.type]}<//>` }, { k: 'text', l: t('Details'), r: a => tx(a.text) }, { k: 'ack', l: '', sort: false, r: a => a.ack ? html`<${Badge} k="ok">${t('Acknowledged')}<//>` : html`<${Btn} sm onClick=${() => { a.ack = true; SS.log('transport', SS.L('Alert acknowledged: Bus ' + a.bus, 'अलर्ट स्वीकार: बस ' + a.bus)); SS.emit(); }}>${t('Acknowledge')}<//>` }]} />` : html`<${Empty} icon="shield" text=${t('No alerts yet. Press play: Bus 7 overspeeds at 7:08 and Bus 9 leaves its route at 7:19.')} />`}<//>`;
}

function Routes() {
  const S = SS.useS(), [sel, setSel] = useState(1), d = SS.D(sel), b = SS.B(sel);
  const shift = m => { d.stops.forEach(s => { s.am += m; }); d.amStart += m; d.amSchool += m; SS.log('transport', SS.L(`Bus ${sel} morning timings shifted ${m > 0 ? '+' : ''}${m} min`, `बस ${sel} का समय ${m} मिनट बदला`)); SS.emit(); };
  return html`<${H} title=${t('Routes and schedules')} sub=${t('Pickup and drop-off timings for every stop')} />
    <div className="chips">${SS.busDefs.map(x => html`<button key=${x.id} className=${'chip' + (sel === x.id ? ' on' : '')} onClick=${() => setSel(x.id)}><i style=${{ width: 8, height: 8, borderRadius: 9, background: SS.HUES[x.id - 1], display: 'inline-block' }}></i>Bus ${x.id}</button>`)}</div>
    <div className="gA"><${Card} title=${'Bus ' + sel + ': ' + d.stops[0].n + ' → ' + t('School')} sub=${d.km + ' km · 5 ' + t('stops') + ' · ' + SS.kidsOn(b).length + ' ' + t('students')} icon="route" action=${b.state === 'idle' && html`<div className="row"><${Btn} sm onClick=${() => shift(-5)}>−5 min<//><${Btn} sm onClick=${() => shift(5)}>+5 min<//></div>`}>
      <div className="scroll"><table className="stack"><thead><tr><th>#</th><th>${t('Stop')}</th><th style=${{ textAlign: 'right' }}>${t('Students')}</th><th style=${{ textAlign: 'right' }}>${t('Pickup')}</th><th style=${{ textAlign: 'right' }}>${t('Drop-off')}</th></tr></thead><tbody>
      ${d.stops.map((s, k) => html`<tr key=${k}><td>${k + 1}</td><td className="b">${s.n}</td><td style=${{ textAlign: 'right' }}>${SS.kidsOn(b, k).length}</td><td style=${{ textAlign: 'right' }}>${SS.fmt(s.am)}</td><td style=${{ textAlign: 'right' }}>${SS.fmt(s.pm)}</td></tr>`)}
      <tr><td>★</td><td className="b">${t('School')}</td><td></td><td style=${{ textAlign: 'right' }}>${SS.fmt(d.amSchool)}</td><td style=${{ textAlign: 'right' }}>${t('leaves')} ${SS.fmt(d.pmStart)}</td></tr></tbody></table></div>
      ${b.state !== 'idle' && html`<p className="tiny muted" style=${{ margin: '8px 0 0' }}>${t('Timings can be changed before the morning trip starts.')}</p>`}<//>
    <${Card} pad=${false}><div style=${{ padding: 12 }}><${SS.FleetMap} focus=${sel} zoom=${sel} labels="focus" /></div><//></div>
    <${Card} title=${t('All pickup timings')} icon="clock"><div className="scroll"><table><thead><tr><th>${t('Bus')}</th>${[1, 2, 3, 4, 5].map(i => html`<th key=${i} style=${{ textAlign: 'right' }}>${t('Stop')} ${i}</th>`)}<th style=${{ textAlign: 'right' }}>${t('School')}</th><th style=${{ textAlign: 'right' }}>${t('Return')}</th></tr></thead><tbody>${SS.busDefs.map(x => html`<tr key=${x.id}><td className="b">Bus ${x.id}</td>${x.stops.map((s, k) => html`<td key=${k} style=${{ textAlign: 'right' }} title=${s.n}>${SS.fmt(s.am).replace(' AM', '')}</td>`)}<td style=${{ textAlign: 'right' }}>${SS.fmt(x.amSchool).replace(' AM', '')}</td><td style=${{ textAlign: 'right' }}>${SS.fmt(x.pmStart)}</td></tr>`)}</tbody></table></div><//>`;
}

function Staff() {
  const rows = SS.busDefs.flatMap(d => [{ id: 'd' + d.id, n: d.driver, r: 'Driver', bus: d.id, p: d.dPhone, x: 'DL valid till ' + (2027 + d.id % 4), tr: d.id % 3 ? 'Done' : 'Due Jan', rt: (4.2 + (d.id % 5) * .15).toFixed(1) }, { id: 'a' + d.id, n: d.attendant, r: 'Attendant', bus: d.id, p: d.aPhone, x: 'Police verified', tr: 'Done', rt: (4.4 + (d.id % 4) * .12).toFixed(1) }]);
  return html`<${H} title=${t('Drivers and attendants')} sub=${t('20 transport staff · all police verified')} />
    <${Card}><${Table} rows=${rows} page=${20} search=${x => x.n + ' ' + x.bus} cols=${[{ k: 'n', l: t('Name'), r: x => html`<div className="row" style=${{ flexWrap: 'nowrap' }}><${Avatar} name=${x.n} s=${28} /><span className="b">${x.n}</span></div>` }, { k: 'r', l: t('Role'), r: x => t(x.r) }, { k: 'bus', l: t('Bus'), r: x => 'Bus ' + x.bus }, { k: 'p', l: t('Phone'), r: x => x.p }, { k: 'x', l: t('Documents'), r: x => html`<${Badge} k="ok">${x.x}<//>` }, { k: 'tr', l: t('Safety training'), r: x => html`<${Badge} k=${x.tr === 'Done' ? 'ok' : 'warn'}>${t(x.tr)}<//>` }, { k: 'rt', l: t('Rating'), a: 'right', r: x => '★ ' + x.rt }]} /><//>`;
}

function Roster() {
  const S = SS.useS(), [sel, setSel] = useState(4), b = SS.B(sel), rows = SS.kidsOn(b).map(s => ({ ...s, st: S.j[s.id].st }));
  return html`<${H} title=${t('Student boarding roster')} sub=${t('Live boarding status for every student on a bus')} action=${html`<select className="inp" style=${{ width: 'auto' }} value=${sel} onChange=${e => setSel(+e.target.value)} aria-label=${t('Bus')}>${SS.busDefs.map(x => html`<option key=${x.id} value=${x.id}>Bus ${x.id} · ${x.attendant}</option>`)}</select>`} />
    <div className="kpis">${['onbus', 'school', 'home2', 'absent'].map(k => html`<${Stat} key=${k} label=${t(JL[k])} value=${rows.filter(r => r.st === k || (k === 'onbus' && r.st === 'onbusPM')).length} />`)}</div>
    <${Card}><${Table} rows=${rows} page=${15} search=${s => s.name} cols=${[{ k: 'name', l: t('Student'), r: s => html`<span className="b">${s.name}</span>` }, { k: 'sec', l: t('Class') }, { k: 'stop', l: t('Stop'), sv: s => s.stop, r: s => SS.D(sel).stops[s.stop].n }, { k: 'st', l: t('Status'), r: s => html`<${Badge} k=${jk(s.st)}>${t(JL[s.st])}<//>` }, { k: 'b', l: t('Boarded'), r: s => S.j[s.id].amBoard != null ? SS.fmt(S.j[s.id].amBoard) : '–' }, { k: 'dr', l: t('Dropped'), r: s => S.j[s.id].drop != null ? SS.fmt(S.j[s.id].drop) : '–' }, { k: 'mother', l: t('Guardian') }]} /><//>`;
}

function Incidents() {
  const S = SS.useS(), [f, setF] = useState({ bus: 4, type: 'Breakdown', sev: 'Medium', note: '' });
  return html`<${H} title=${t('Emergency and incident reports')} sub=${t('Every report reaches the principal instantly')} />
    <div className="gB"><${Card} title=${t('Report an incident')} icon="siren"><div style=${{ display: 'grid', gap: 10 }}>
      <div className="g2"><${Field} label=${t('Bus')}><select className="inp" value=${f.bus} onChange=${e => setF({ ...f, bus: +e.target.value })}>${SS.busDefs.map(x => html`<option key=${x.id} value=${x.id}>Bus ${x.id}</option>`)}</select><//><${Field} label=${t('Type')}><select className="inp" value=${f.type} onChange=${e => setF({ ...f, type: e.target.value })}>${['Breakdown', 'Accident', 'Medical', 'Student behaviour', 'Road blockage', 'Other'].map(x => html`<option key=${x} value=${x}>${t(x)}</option>`)}</select><//></div>
      <${Field} label=${t('Severity')}><${Seg} opts=${['Low', 'Medium', 'High'].map(x => ({ v: x, l: t(x) }))} v=${f.sev} on=${v => setF({ ...f, sev: v })} /><//>
      <${Field} label=${t('What happened?')}><textarea className="inp" value=${f.note} onChange=${e => setF({ ...f, note: e.target.value })} placeholder=${t('For example: Flat tyre near Durgapura, replacement bus sent')}></textarea><//>
      <${Btn} kind="danger" icon="siren" onClick=${() => { SS.reportIncident(f.bus, f.type, f.sev, f.note.trim(), 'Rakesh Choudhary'); setF({ ...f, note: '' }); }}>${t('Submit report')}<//></div><//>
    <${Card} title=${t('Reports today')} icon="clip">${S.incidents.length ? html`<div className="list">${S.incidents.map(n => html`<div className="li" key=${n.id}><${Icon} n="siren" s=${18} c=${n.sev === 'High' ? 'var(--red)' : 'var(--amber)'} /><div className="tx"><b>${n.id} · Bus ${n.bus} · ${t(n.type)}</b><small>${n.note || '—'} · ${n.by} · ${SS.fmt(n.t)}</small></div>${n.status === 'Open' ? html`<${Btn} sm onClick=${() => { n.status = 'Closed'; SS.log('transport', SS.L(n.id + ' closed', n.id + ' बंद')); SS.emit(); }}>${t('Close')}<//>` : html`<${Badge} k="ok">${t('Closed')}<//>`}</div>`)}</div>` : html`<${Empty} icon="shield" text=${t('No incidents reported today.')} />`}<//></div>`;
}

function History() {
  const S = SS.useS(), today = S.buses.filter(b => b.trip === 'pm' || b.state === 'atSchool').map(b => ({ d: TODAY, bus: b.id, tr: 'AM', dl: Math.round(b.trip === 'am' ? b.delay : 0), km: SS.D(b.id).km, stu: SS.kidsOn(b).filter(s => S.j[s.id].amBoard != null).length, maxKmh: b.over ? b.over.kmh : 38 + (b.id % 6), alerts: S.alerts.filter(a => a.bus === b.id).length }));
  const rows = today.concat(S.tripHistory).map((r, i) => ({ ...r, id: i }));
  return html`<${H} title=${t('Trip history')} sub=${t('Every trip from the last week, with delays and speed')} />
    <${Card}><${Table} rows=${rows} page=${15} search=${r => 'Bus ' + r.bus + ' ' + r.d} cols=${[{ k: 'd', l: t('Date'), r: r => SS.dateLabel(r.d, S.lang) + (r.d === TODAY ? ' · ' + t('today') : '') }, { k: 'bus', l: t('Bus'), r: r => 'Bus ' + r.bus }, { k: 'tr', l: t('Trip'), r: r => r.tr === 'AM' ? t('Morning') : t('Return') }, { k: 'dl', l: t('Delay'), a: 'right', r: r => html`<${Badge} k=${r.dl >= 5 ? 'bad' : r.dl >= 2 ? 'warn' : 'ok'}>${r.dl} min<//>` }, { k: 'stu', l: t('Students'), a: 'right' }, { k: 'km', l: 'km', a: 'right' }, { k: 'maxKmh', l: t('Top speed'), a: 'right', r: r => html`<span style=${{ color: r.maxKmh > 40 ? 'var(--red)' : '' }}>${r.maxKmh} km/h</span>` }]} /><//>`;
}

function Analytics() {
  const S = SS.useS(), H2 = S.tripHistory, ids = SS.busDefs.map(d => d.id);
  const ot = ids.map(id => { const r = H2.filter(x => x.bus === id); return { l: 'Bus ' + id, v: Math.round(r.filter(x => x.dl < 5).length / r.length * 100) }; });
  const days = [...new Set(H2.map(x => x.d))].sort(), avg = days.map(d => { const r = H2.filter(x => x.d === d); return +(r.reduce((a, x) => a + x.dl, 0) / r.length).toFixed(1); });
  const over = H2.filter(x => x.maxKmh > 40).length + S.alerts.filter(a => a.type === 'over').length;
  return html`<${H} title=${t('Transport performance')} sub=${t('Last 6 school days plus today')} />
    <div className="kpis"><${Stat} icon="check" label=${t('On-time trips')} value=${Math.round(H2.filter(x => x.dl < 5).length / H2.length * 100) + '%'} sub=${t('under 5 min late')} k="ok" /><${Stat} icon="clock" label=${t('Average delay')} value=${(H2.reduce((a, x) => a + x.dl, 0) / H2.length).toFixed(1) + ' min'} /><${Stat} icon="gauge" label=${t('Overspeeding events')} value=${over} k=${over ? 'bad' : ''} /><${Stat} icon="route" label=${t('Kilometres this week')} value=${H2.reduce((a, x) => a + x.km, 0).toLocaleString('en-IN')} /></div>
    <div className="gB"><${Card} title=${t('On-time rate by bus')} icon="bus"><${SS.Bars} rows=${ot.map(x => ({ ...x, c: x.v < 75 ? 'var(--amber)' : 'var(--ind)' }))} fmt=${v => v + '%'} max=${100} /><//>
    <${Card} title=${t('Average delay per day')} icon="trend"><${SS.Line} labels=${days.map(d => SS.dateLabel(d, S.lang))} series=${[{ n: t('Minutes'), c: 'var(--ind)', v: avg, area: true }]} min=${0} max=${Math.ceil(Math.max(...avg) + 1)} h=${250} /><//></div>`;
}

SS.TV = { Live, Alerts, Routes, Roster, Staff, Incidents, History, Analytics };
})();
