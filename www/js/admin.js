/* SchoolSaathi: Principal & school admin dashboard */
(function () {
const SS = window.SS, html = SS.html, { useState } = React, t = SS.t, tx = SS.tx, Icon = SS.Icon, { Btn, Badge, Card, Modal, Field, Avatar, Empty, Seg, Stat, Table, Progress } = SS;
const TODAY = SS.TODAY;
const todayRate = () => { const S = SS.S; const v = SS.SECTIONS.map(s => S.attToday[s]).filter(Boolean); const n = SS.SECTIONS.map(s => S.attToday[s] ? SS.students.filter(x => x.sec === s).length : 0); const tot = n.reduce((a, b) => a + b, 0); return { pct: tot ? v.reduce((a, x, i) => a + x.rate * n.filter(Boolean)[i], 0) / tot : 0, marked: v.length }; };
const feeStatus = id => { const F = SS.S.fees[id]; const due = F.filter(q => !q.paid && q.due <= '2026-12-31'); return due.some(q => q.due < TODAY) ? 'Overdue' : due.length ? 'Due' : 'Paid'; };
SS.feeStatus = feeStatus;
const H = ({ title, sub, action }) => html`<div className="ph"><div><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div>${action}</div>`;

function Overview({ go }) {
  const S = SS.useS(), tr = todayRate(), ft = SS.feeTotals(), run = S.buses.filter(b => b.state === 'run'), late = run.filter(b => SS.proj(b) >= S.settings.threshold), open = S.tickets.filter(c => !['Resolved', 'Closed'].includes(c.status)).length;
  const qs = ['Q1', 'Q2', 'Q3'].map(q => { let col = 0, tot = 0; SS.students.forEach(s => { const x = S.fees[s.id].find(i => i.n === q); tot += x.amt; if (x.paid) col += x.amt; }); return { l: q, v: Math.round(col / tot * 100) }; });
  return html`<${H} title=${t('Good morning, Dr. Rathore')} sub=${t('Wednesday, 9 December · everything happening at Sunrise International School, live')} action=${html`<div className="row"><${Btn} icon="mega" onClick=${() => go('ann')}>${t('New announcement')}<//><${Btn} kind="pri" icon="route" onClick=${() => go('t_live')}>${t('Fleet')}<//></div>`} />
    <div className="kpis">
      <${Stat} icon="users" label=${t('Students')} value="500" sub=${t('Classes 1–12 · 24 sections')} />
      <${Stat} icon="check" label=${t('Attendance today')} value=${tr.marked ? tr.pct.toFixed(1) + '%' : '–'} sub=${tr.marked + '/24 ' + t('sections marked')} k=${tr.pct >= 90 ? 'ok' : ''} />
      <${Stat} icon="bus" label=${t('Buses running late')} value=${late.length + '/' + run.length} sub=${run.length ? t('of buses on the road') : t('No buses on the road')} k=${late.length ? 'bad' : ''} />
      <${Stat} icon="wallet" label=${t('Fee collection')} value=${Math.round(ft.col / ft.due * 100) + '%'} sub=${'₹' + (ft.col / 1e5).toFixed(1) + ' ' + t('lakh collected')} k="ind" />
      <${Stat} icon="inbox" label=${t('Active tickets')} value=${open} sub=${S.tickets.filter(c => c.status === 'Open').length + ' ' + t('awaiting action')} k=${open > 6 ? 'bad' : ''} />
      <${Stat} icon="book" label=${t('Teachers')} value="30" sub=${t('2 on leave today')} /></div>
    <div className="gA">
      <${Card} title=${t('Live fleet')} sub=${t('10 buses · tap the map in Transport for details')} icon="map" action=${html`<${Btn} sm onClick=${() => go('t_live')}>${t('Open')}<//>`}><${SS.FleetMap} labels="none" /><div className="row" style=${{ marginTop: 10 }}>${S.buses.map(b => { const st = SS.status(b); return html`<${Badge} key=${b.id} k=${st.k}>${'Bus ' + b.id}: ${tx(st.t)}<//>`; })}</div><//>
      <${Card} title=${t('Live activity')} sub=${t('From every app, as it happens')} icon="spark"><${SS.LiveFeed} max=${30} /><//></div>
    <div className="gC">
      <${Card} title=${t('Attendance, last 4 weeks')} icon="trend"><${SS.Line} labels=${S.trend.map(x => SS.dateLabel(x.d, S.lang))} series=${[{ n: t('Attendance'), c: 'var(--ind)', v: S.trend.map(x => x.v), area: true }]} min=${85} max=${100} h=${170} fmt=${v => v + '%'} /><//>
      <${Card} title=${t('Fee collection by instalment')} icon="wallet"><${SS.Cols} data=${qs} fmt=${v => v + '%'} max=${100} h=${170} hl=${2} /><//>
      <${Card} title=${t('Needs your attention')} icon="alert"><div className="list">
        ${S.tickets.filter(c => c.status === 'Open').slice(0, 3).map(c => html`<button key=${c.id} className="li" style=${{ border: 0, borderBottom: '1px solid var(--line)', background: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }} onClick=${() => go('tickets')}><${Icon} n="inbox" s=${16} c="var(--amber)" /><div className="tx"><b>${c.title}</b><small>${c.id} · ${t(c.type)} · ${t(c.pri)}</small></div></button>`)}
        ${late.map(b => html`<div className="li" key=${b.id}><${Icon} n="bus" s=${16} c="var(--red)" /><div className="tx"><b>Bus ${b.id} ${t('is')} ${Math.round(SS.proj(b))} ${t('min late')}</b><small>${tx(b.reason)}</small></div></div>`)}
        ${S.att7BMarked == null && html`<div className="li"><${Icon} n="clock" s=${16} c="var(--mute)" /><div className="tx"><b>${t('7B attendance not yet marked')}</b><small>Ms. Kavita Rao</small></div></div>`}</div><//></div>`;
}

function Students() {
  const S = SS.useS(), [cls, setCls] = useState('All'), [tab, setTab] = useState('list'), [open, setOpen] = useState(null);
  const rows = SS.students.filter(s => cls === 'All' || s.sec === cls), O = open && SS.stu(open);
  const pend = S.leaves.filter(l => l.status === 'Pending');
  return html`<${H} title=${t('Students')} sub=${t('500 students across 24 sections')} action=${html`<${Seg} opts=${[{ v: 'list', l: t('Directory') }, { v: 'leave', l: t('Leave requests'), b: pend.length }]} v=${tab} on=${setTab} />`} />
    ${tab === 'list' ? html`<${Card}><${Table} rows=${rows} search=${s => s.name + ' ' + s.father + ' ' + s.adm} page=${12} onRow=${s => setOpen(s.id)}
      filters=${html`<select className="inp" style=${{ width: 'auto' }} value=${cls} onChange=${e => setCls(e.target.value)} aria-label=${t('Class')}><option value="All">${t('All classes')}</option>${SS.SECTIONS.map(s => html`<option key=${s}>${s}</option>`)}</select>`}
      cols=${[{ k: 'name', l: t('Student'), r: s => html`<div className="row" style=${{ flexWrap: 'nowrap' }}><${Avatar} name=${s.name} s=${28} /><span className="b">${s.name}</span></div>` }, { k: 'sec', l: t('Class') }, { k: 'roll', l: t('Roll'), a: 'right' }, { k: 'attPct', l: t('Attendance'), a: 'right', r: s => html`<span style=${{ color: s.attPct < 85 ? 'var(--red)' : '' }}>${s.attPct}%</span>` }, { k: 'fee', l: t('Fees'), sv: s => feeStatus(s.id), r: s => { const f = feeStatus(s.id); return html`<${Badge} k=${f === 'Paid' ? 'ok' : f === 'Overdue' ? 'bad' : 'warn'}>${t(f)}<//>`; } }, { k: 'bus', l: t('Transport'), sv: s => s.bus || 0, r: s => s.bus ? 'Bus ' + s.bus : html`<span className="muted">${t('Own')}</span>` }, { k: 'father', l: t('Parent') }]} /><//>`
    : html`<${Card}>${pend.length || S.leaves.length ? html`<div className="list">${S.leaves.map(l => { const s = SS.stu(l.stu); return html`<div className="li" key=${l.id}><${Avatar} name=${s.name} s=${32} /><div className="tx"><b>${s.name} · ${s.sec}</b><small>${SS.dateLabel(l.from, S.lang)}${l.to !== l.from ? ' – ' + SS.dateLabel(l.to, S.lang) : ''} · ${l.reason}</small></div>${l.status === 'Pending' ? html`<div className="row"><${Btn} sm kind="okb" onClick=${() => { l.status = 'Approved'; if (l.stu === SS.ANAYA || l.stu === SS.AARAV) SS.notify({ to: ['parent'], title: SS.L('Leave approved: ' + s.name.split(' ')[0], 'अवकाश स्वीकृत'), body: SS.L('Approved by the Principal', 'प्रधानाचार्य द्वारा स्वीकृत'), kind: 'info', child: l.stu }); SS.log('principal', SS.L('Principal approved leave for ' + s.name, 'प्रधानाचार्य ने अवकाश स्वीकृत किया')); SS.emit(); }}>${t('Approve')}<//><${Btn} sm onClick=${() => { l.status = 'Rejected'; SS.emit(); }}>${t('Reject')}<//></div>` : html`<${Badge} k=${l.status === 'Approved' ? 'ok' : 'bad'}>${t(l.status)}<//>`}</div>`; })}</div>` : html`<${Empty} text=${t('No leave requests.')} />`}<//>`}
    <${Modal} open=${!!O} onClose=${() => setOpen(null)} title=${O ? O.name : ''} wide>${O && html`<div className="row"><${Avatar} name=${O.name} s=${54} /><div><b style=${{ fontSize: 18 }}>${O.name}</b><div className="small muted">${t('Class')} ${O.sec} · ${t('Roll')} ${O.roll} · ${O.adm}</div></div></div>
      <div className="g3">${[[t('Attendance'), O.attPct + '%'], [t('Unit Test 2'), Math.round(SS.SUBJ(O.cls).reduce((a, x) => a + S.marks[O.id].UT2[x], 0) / (SS.SUBJ(O.cls).length * 25) * 100) + '%'], [t('Fees'), t(feeStatus(O.id))]].map(([a, b]) => html`<div className="mini" key=${a}><div className="tiny muted">${a}</div><b style=${{ fontSize: 20 }}>${b}</b></div>`)}</div>
      <div className="list small">${[[t('Father'), O.father], [t('Mother'), O.mother], [t('Phone'), O.phone + ' (' + t('demo') + ')'], [t('Transport'), O.bus ? 'Bus ' + O.bus + ' · ' + SS.D(O.bus).stops[O.stop].n : t('Own transport')], [t('Class teacher'), SS.tName(SS.classTeacher(O.sec).id)], [t('Blood group'), O.blood]].map(([a, b]) => html`<div className="li" key=${a}><span className="muted" style=${{ width: 130 }}>${a}</span><span className="tx b">${b}</span></div>`)}</div>`}<//>`;
}

function Teachers() {
  const [open, setOpen] = useState(null), O = open && SS.teachers.find(x => x.id === open);
  return html`<${H} title=${t('Teachers')} sub=${t('30 teachers · 24 class teachers')} />
    <${Card}><${Table} rows=${SS.teachers} search=${x => x.name + ' ' + x.subject} page=${15} onRow=${x => setOpen(x.id)} cols=${[{ k: 'name', l: t('Teacher'), r: x => html`<div className="row" style=${{ flexWrap: 'nowrap' }}><${Avatar} name=${x.name} s=${28} /><span className="b">${x.title} ${x.name}</span></div>` }, { k: 'subject', l: t('Subject'), r: x => t(x.subject) }, { k: 'classTeacherOf', l: t('Class teacher of'), r: x => x.classTeacherOf || html`<span className="muted">–</span>` }, { k: 'exp', l: t('Experience'), a: 'right', r: x => x.exp + ' ' + t('yrs') }, { k: 'load', l: t('Periods / week'), a: 'right' }, { k: 'rating', l: t('Parent rating'), a: 'right', r: x => html`<span>★ ${x.rating}</span>` }]} /><//>
    <${Modal} open=${!!O} onClose=${() => setOpen(null)} title=${O ? O.title + ' ' + O.name : ''}>${O && html`<div className="list small">${[[t('Subject'), t(O.subject)], [t('Class teacher of'), O.classTeacherOf || '–'], [t('Experience'), O.exp + ' ' + t('years')], [t('Joined'), O.joined], [t('Phone'), O.phone + ' (' + t('demo') + ')'], [t('Periods / week'), O.load], [t('Parent rating'), '★ ' + O.rating]].map(([a, b]) => html`<div className="li" key=${a}><span className="muted" style=${{ width: 130 }}>${a}</span><span className="tx b">${b}</span></div>`)}</div>`}<//>`;
}

function Attendance() {
  const S = SS.useS(), tr = todayRate(), byC = []; for (let c = 1; c <= 12; c++) { const r = ['A', 'B'].map(x => S.attToday[c + x]).filter(Boolean); byC.push({ l: t('Class') + ' ' + c, v: r.length ? +(r.reduce((a, x) => a + x.rate, 0) / r.length).toFixed(1) : 0 }); }
  const chronic = SS.students.filter(s => s.attPct < 85).sort((a, b) => a.attPct - b.attPct);
  return html`<${H} title=${t('Attendance analytics')} sub=${t('Marked by class teachers on SchoolSaathi each morning')} />
    <div className="kpis"><${Stat} icon="check" label=${t('Present today')} value=${tr.pct.toFixed(1) + '%'} k="ok" /><${Stat} icon="clip" label=${t('Sections marked')} value=${tr.marked + '/24'} sub=${S.att7BMarked == null ? t('7B pending') : t('All done')} /><${Stat} icon="trend" label=${t('30-day average')} value=${(S.trend.reduce((a, x) => a + x.v, 0) / S.trend.length).toFixed(1) + '%'} /><${Stat} icon="alert" label=${t('Below 85% this year')} value=${chronic.length} k="bad" sub=${t('students')} /></div>
    <div className="gB"><${Card} title=${t('Today by class')} icon="chart"><${SS.Bars} rows=${byC.map(x => ({ ...x, c: x.v && x.v < 90 ? 'var(--amber)' : 'var(--ind)' }))} fmt=${v => v ? v + '%' : '–'} max=${100} /><//>
    <${Card} title=${t('Daily trend')} icon="trend"><${SS.Line} labels=${S.trend.map(x => SS.dateLabel(x.d, S.lang))} series=${[{ n: t('Attendance'), c: 'var(--ind)', v: S.trend.map(x => x.v), area: true }]} min=${85} max=${100} h=${260} fmt=${v => v + '%'} /><//></div>
    <${Card} title=${t('Students needing follow-up')} sub=${t('Attendance below 85% this year')} icon="users"><${Table} rows=${chronic} page=${8} cols=${[{ k: 'name', l: t('Student') }, { k: 'sec', l: t('Class') }, { k: 'attPct', l: t('Attendance'), a: 'right', r: s => html`<${Badge} k="bad">${s.attPct}%<//>` }, { k: 'father', l: t('Parent') }, { k: 'x', l: '', sort: false, r: s => html`<${Btn} sm onClick=${() => SS.log('principal', SS.L('Attendance reminder sent to parent of ' + s.name, s.name + ' के अभिभावक को सूचना भेजी'))}>${t('Notify parent')}<//>` }]} /><//>`;
}

function Academics() {
  const S = SS.useS(), common = ['English', 'Hindi', 'Maths', 'Science', 'Social Science'], mid = SS.students.filter(s => s.cls >= 6 && s.cls <= 10);
  const subAvg = (ex, max) => common.map(x => ({ l: t(x), v: Math.round(mid.reduce((a, s) => a + S.marks[s.id][ex][x], 0) / (mid.length * max) * 100) }));
  const hy = subAvg('HY', 80), ut = subAvg('UT2', 25);
  const cls = []; for (let c = 1; c <= 12; c++) { const st = SS.students.filter(s => s.cls === c), sb = SS.SUBJ(c); cls.push({ l: String(c), v: Math.round(st.reduce((a, s) => a + sb.reduce((b, x) => b + S.marks[s.id].UT2[x], 0) / (sb.length * 25), 0) / st.length * 100) }); }
  const top = [...SS.SECTIONS].map(sec => { const st = SS.students.filter(s => s.sec === sec), sb = SS.SUBJ(SS.clsOf(sec)); return { sec, v: Math.round(st.reduce((a, s) => a + sb.reduce((b, x) => b + S.marks[s.id].UT2[x], 0) / (sb.length * 25), 0) / st.length * 100) }; }).sort((a, b) => b.v - a.v);
  return html`<${H} title=${t('Academic performance')} sub=${t('Unit Test 2 and Half-Yearly results, 2026–27')} />
    <div className="kpis"><${Stat} icon="chart" label=${t('School average, UT2')} value=${Math.round(cls.reduce((a, x) => a + x.v, 0) / 12) + '%'} /><${Stat} icon="star" label=${t('Top section')} value=${top[0].sec} sub=${top[0].v + '%'} k="ok" /><${Stat} icon="alert" label=${t('Section to support')} value=${top[top.length - 1].sec} sub=${top[top.length - 1].v + '%'} k="bad" /><${Stat} icon="pen" label=${t('Marks entered this week')} value=${S.ctPublished ? '21' : '0'} sub=${t('Science 7B class test')} /></div>
    <div className="gB"><${Card} title=${t('Subject averages, Classes 6–10')} sub=${t('Bar: Unit Test 2 · line: Half-Yearly')} icon="chart"><${SS.Bars} rows=${ut.map((x, i) => ({ ...x, v2: hy[i].v }))} fmt=${v => v + '%'} max=${100} /><//>
    <${Card} title=${t('Average by class, Unit Test 2')} icon="layers"><${SS.Cols} data=${cls} fmt=${v => v + '%'} max=${100} h=${200} /><//></div>
    <${Card} title=${t('Section ranking')} icon="trend"><div className="g3">${top.slice(0, 6).map((x, i) => html`<div className="mini" key=${x.sec}><div className="row sp"><b>${i + 1}. ${x.sec}</b><span className="b">${x.v}%</span></div><${Progress} v=${x.v} k="ok" /></div>`)}</div><//>`;
}

SS.FleetTable = ({ onSel, sel }) => { const S = SS.useS(); return html`<${Table} rows=${S.buses} page=${10} onRow=${onSel ? b => onSel(b.id) : null} rowKey=${b => b.id} cols=${[{ k: 'id', l: t('Bus'), r: b => html`<b style=${{ color: sel === b.id ? 'var(--ind)' : '' }}>Bus ${b.id}</b>` }, { k: 'st', l: t('Status'), sv: b => SS.proj(b), r: b => { const st = SS.status(b); return html`<${Badge} k=${st.k} dot>${tx(st.t)}<//>`; } }, { k: 'trip', l: t('Trip'), r: b => b.trip === 'am' ? t('Morning') : t('Return') }, { k: 'nx', l: t('Next stop'), sort: false, r: b => { const w = SS.wps(b), i = b.idx + 1; return b.state === 'run' && i < w.length ? (w[i].k >= 0 ? SS.D(b.id).stops[w[i].k].n : t('School')) + ' · ' + SS.fmt(SS.eta(b, i)) : '–'; } }, { k: 'sp', l: t('Speed'), a: 'right', sv: b => SS.speed(b), r: b => { const v = SS.speed(b); return html`<span style=${{ color: v > 40 ? 'var(--red)' : '', fontWeight: v > 40 ? 700 : 400 }}>${v} km/h</span>`; } }, { k: 'on', l: t('On board'), a: 'right', sv: b => 0, r: b => SS.kidsOn(b).filter(s => ['onbus', 'onbusPM', 'atStop', 'atStopPM'].includes(S.j[s.id].st)).length }, { k: 'dr', l: t('Driver'), r: b => SS.D(b.id).driver }]} />`; };

function Tickets() {
  const S = SS.useS(), T = S.tickets, by = {}; T.forEach(x => by[x.type] = (by[x.type] || 0) + 1);
  return html`<${H} title=${t('Complaint tickets')} sub=${t('Every ticket from parents, teachers and drivers. Assign, update and resolve.')} />
    <div className="gA"><div style=${{ display: 'grid', gap: 12, alignContent: 'start' }}><${SS.TicketBoard} scope="admin" me="Dr. Meenakshi Rathore" /></div>
    <div style=${{ display: 'grid', gap: 16, alignContent: 'start' }}><${Card} title=${t('By type')} icon="layers"><${SS.Bars} rows=${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l: t(l), v }))} /><//>
    <${Card} title=${t('Service level')} icon="clock"><div className="g2">${[[t('Average first response'), '3.1 h'], [t('Average resolution'), '2.4 ' + t('days')], [t('Resolved this month'), T.filter(x => x.status === 'Resolved' || x.status === 'Closed').length], [t('Urgent open'), T.filter(x => x.pri === 'Urgent' && !['Resolved', 'Closed'].includes(x.status)).length]].map(([a, b]) => html`<div key=${a} className="mini"><div className="tiny muted">${a}</div><b style=${{ fontSize: 20 }}>${b}</b></div>`)}</div><//></div></div>`;
}

function Fees() {
  const S = SS.useS(), ft = SS.feeTotals(), months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const byM = months.map((m, i) => { let v = 0; SS.students.forEach(s => S.fees[s.id].forEach(q => { if (q.paid && +q.paid.slice(5, 7) === (i + 4 > 12 ? i - 8 : i + 4) && q.paid.startsWith('2026')) v += q.amt; })); return { l: t(m), v: Math.round(v / 1e5) }; });
  const byC = []; for (let c = 1; c <= 12; c++) { let d = 0, col = 0; SS.students.filter(s => s.cls === c).forEach(s => S.fees[s.id].forEach(q => { if (q.due <= '2026-12-31') { d += q.amt; if (q.paid) col += q.amt; } })); byC.push({ l: t('Class') + ' ' + c, v: Math.round(col / d * 100) }); }
  const def = SS.students.filter(s => S.fees[s.id].some(q => !q.paid && q.due <= '2026-12-31')).map(s => ({ ...s, amt: S.fees[s.id].filter(q => !q.paid && q.due <= '2026-12-31').reduce((a, q) => a + q.amt, 0), st: feeStatus(s.id) }));
  const L = n => '₹' + (n / 1e5).toFixed(1) + ' L';
  return html`<${H} title=${t('Fee collection')} sub=${t('Tuition and transport fees, 2026–27 · updates live when parents pay')} />
    <div className="kpis"><${Stat} icon="wallet" label=${t('Due till December')} value=${L(ft.due)} /><${Stat} icon="check" label=${t('Collected')} value=${L(ft.col)} sub=${Math.round(ft.col / ft.due * 100) + '%'} k="ok" /><${Stat} icon="clock" label=${t('Pending (Q3 due 15 Dec)')} value=${L(ft.pend - ft.over)} /><${Stat} icon="alert" label=${t('Overdue')} value=${L(ft.over)} k="bad" /></div>
    <div className="gB"><${Card} title=${t('Collections by month (₹ lakh)')} icon="chart"><${SS.Cols} data=${byM} h=${200} hl=${8} /><//><${Card} title=${t('Collected by class')} icon="layers"><${SS.Bars} rows=${byC} fmt=${v => v + '%'} max=${100} /><//></div>
    <${Card} title=${t('Pending and overdue')} sub=${def.length + ' ' + t('students')} icon="users"><${Table} rows=${def} page=${8} search=${s => s.name + ' ' + s.father} cols=${[{ k: 'name', l: t('Student') }, { k: 'sec', l: t('Class') }, { k: 'father', l: t('Parent') }, { k: 'amt', l: t('Amount'), a: 'right', r: s => SS.inr(s.amt) }, { k: 'st', l: t('Status'), r: s => html`<${Badge} k=${s.st === 'Overdue' ? 'bad' : 'warn'}>${t(s.st)}<//>` }, { k: 'x', l: '', sort: false, r: s => html`<${Btn} sm onClick=${e => { e.stopPropagation(); if (s.id === SS.AARAV || s.id === SS.ANAYA) SS.notify({ to: ['parent'], title: SS.L('Fee reminder', 'फ़ीस अनुस्मारक'), body: SS.L(SS.inr(s.amt) + ' due by 15 December for ' + s.name.split(' ')[0], s.name.split(' ')[0] + ' की ' + SS.inr(s.amt) + ' फ़ीस 15 दिसंबर तक'), kind: 'fee', child: s.id }); SS.log('principal', SS.L('Fee reminder sent to parent of ' + s.name, s.name + ' के अभिभावक को फ़ीस अनुस्मारक')); }}>${t('Remind')}<//>` }]} /><//>`;
}

function Ann() {
  const S = SS.useS(), [f, setF] = useState({ title: '', hi: '', body: '', aud: 'All', pin: false });
  const post = () => { if (!f.title.trim()) return; S.announcements.unshift({ id: 'an' + S.nid++, title: SS.L(f.title.trim(), f.hi.trim() || f.title.trim()), body: SS.L(f.body.trim()), aud: f.aud, by: 'Principal', d: TODAY, pin: f.pin, reads: 0 });
    const to = f.aud === 'All' ? ['parent', 'teacher', 'student', 'transport', 'attendant'] : f.aud === 'Parents' ? ['parent'] : f.aud === 'Teachers' ? ['teacher'] : f.aud === 'Students' ? ['student'] : ['parent', 'student'];
    SS.notify({ to, title: SS.L(f.title.trim(), f.hi.trim() || f.title.trim()), body: SS.L(f.body.trim() || '—'), kind: 'info', child: null, from: 'principal' }); setF({ title: '', hi: '', body: '', aud: 'All', pin: false }); };
  return html`<${H} title=${t('Announcements')} sub=${t('Reach parents, teachers and students in English and Hindi')} />
    <div className="gB"><${Card} title=${t('New announcement')} icon="mega"><div style=${{ display: 'grid', gap: 10 }}>
      <${Field} label=${t('Title (English)')}><input className="inp" value=${f.title} onChange=${e => setF({ ...f, title: e.target.value })} placeholder=${t('For example: School closed on Friday')} /><//>
      <${Field} label=${t('Title (Hindi, optional)')}><input className="inp" lang="hi" value=${f.hi} onChange=${e => setF({ ...f, hi: e.target.value })} placeholder="उदाहरण: शुक्रवार को विद्यालय बंद" /><//>
      <${Field} label=${t('Message')}><textarea className="inp" value=${f.body} onChange=${e => setF({ ...f, body: e.target.value })}></textarea><//>
      <div className="row sp"><${Field} label=${t('Audience')}><select className="inp" value=${f.aud} onChange=${e => setF({ ...f, aud: e.target.value })}>${['All', 'Parents', 'Teachers', 'Students', 'Class 7B', 'Class 3A'].map(x => html`<option key=${x} value=${x}>${t(x)}</option>`)}</select><//><${SS.Switch} on=${f.pin} set=${v => setF({ ...f, pin: v })} label=${t('Pin to top')} /></div>
      <${Btn} kind="pri" icon="send" onClick=${post} disabled=${!f.title.trim()}>${t('Publish now')}<//></div><//>
    <${Card} title=${t('Published')} icon="inbox"><ul className="ann">${S.announcements.map(a => html`<li key=${a.id}><div className="ah">${a.pin && html`<${Badge} k="ind">${t('Pinned')}<//>`}<${Badge}>${t(a.aud)}<//><span>${tx(a.by)} · ${SS.dateLabel(a.d, S.lang)} · ${a.reads} ${t('reads')}</span></div><b>${tx(a.title)}</b></li>`)}</ul><//></div>`;
}

function Engagement() {
  const S = SS.useS(), wk = ['Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23', 'Nov 30', 'Dec 7'], act = [302, 318, 331, 340, 352, 360, 371, 380, 386, 391];
  const ptm = S.ptm.slots.filter(x => x.by).length, msgs = S.threads.reduce((a, x) => a + x.msgs.length, 0);
  return html`<${H} title=${t('Parent engagement')} sub=${t('How families use SchoolSaathi')} />
    <div className="kpis"><${Stat} icon="users" label=${t('Families on the app')} value="438/500" sub="87.6%" k="ind" delta="+12" /><${Stat} icon="trend" label=${t('Weekly active parents')} value="391" delta="+5" sub=${t('vs last week')} /><${Stat} icon="bell" label=${t('Notifications read')} value="91%" /><${Stat} icon="chat" label=${t('Teacher reply time')} value="3.2 h" sub=${msgs + ' ' + t('messages in demo')} /><${Stat} icon="users" label=${t('PTM slots booked')} value=${ptm + '/' + S.ptm.slots.length} sub=${t('7B, Saturday')} /></div>
    <div className="gA"><${Card} title=${t('Weekly active parents')} icon="trend"><${SS.Line} labels=${wk} series=${[{ n: t('Active'), c: 'var(--ind)', v: act, area: true }]} min=${280} max=${420} h=${230} /><//>
    <${Card} title=${t('App language')} icon="globe"><div className="row" style=${{ gap: 20, justifyContent: 'center' }}><${SS.Donut} v=${41} s=${140} label="41%" sub=${t('Hindi')} c="var(--ind)" /><div className="small"><div><b>59%</b> ${t('English')}</div><div><b>41%</b> ${t('Hindi')}</div><p className="muted">${t('Hindi users check bus updates 1.8× more often.')}</p></div></div><//></div>
    <${Card} title=${t('Most used features')} icon="chart"><${SS.Bars} rows=${[['Bus tracking', 92], ['Homework', 81], ['Attendance', 74], ['Fees', 64], ['Announcements', 58], ['Messages', 47], ['PTM booking', 38], ['Complaints', 12]].map(([l, v]) => ({ l: t(l), v }))} fmt=${v => v + '%'} max=${100} /><p className="tiny muted" style=${{ margin: '10px 0 0' }}>${t('Share of active families who used each feature in the last 30 days (sample data).')}</p><//>`;
}

function Perms() {
  const S = SS.useS(), roles = ['parent', 'teacher', 'driver', 'admin'];
  return html`<${H} title=${t('Roles and permissions')} sub=${t('Changes apply instantly in every app. Try turning off “Send announcements” for teachers.')} />
    <${Card} title=${t('Login accounts')} icon="key"><div className="scroll"><table className="stack"><thead><tr><th>${t('User')}</th><th>${t('Role')}</th><th>${t('Login ID')}</th><th>${t('Status')}</th></tr></thead><tbody>${SS.ROLES.map(r => html`<tr key=${r.v}><td><div className="row" style=${{ flexWrap: 'nowrap' }}><${Avatar} name=${r.who} s=${28} /><b>${r.who}</b></div></td><td>${t(r.l)}</td><td>${r.id}</td><td><${SS.Switch} on=${!S.locked || !S.locked[r.v]} set=${on => { S.locked = { ...(S.locked || {}), [r.v]: !on }; SS.log('admin', SS.L(`${r.who} login ${on ? 'enabled' : 'disabled'}`, `${r.who} लॉगिन ${on ? 'चालू' : 'बंद'}`)); SS.emit(); }} label=${(!S.locked || !S.locked[r.v]) ? t('Active') : t('Disabled')} /></td></tr>`)}</tbody></table></div><p className="tiny muted" style=${{ margin: '8px 0 0' }}>${t('Plus 500 parent, 30 teacher and 10 driver accounts in a real rollout.')}</p><//>
    <${Card} title=${t('Permissions')} icon="shield"><div className="scroll"><table><thead><tr><th>${t('Permission')}</th>${roles.map(r => html`<th key=${r} style=${{ textAlign: 'center' }}>${t(SS.ROLES.find(x => x.v === r).l)}</th>`)}</tr></thead><tbody>${Object.entries(S.perms).map(([k, v]) => html`<tr key=${k}><td className="b">${t(k)}</td>${roles.map(r => html`<td key=${r} style=${{ textAlign: 'center' }}><${SS.Switch} on=${!!v[r]} set=${on => { v[r] = on ? 1 : 0; SS.log('principal', SS.L(`Permission “${k}” ${on ? 'granted to' : 'removed from'} ${r}`, `अनुमति “${k}” ${r} के लिए ${on ? 'चालू' : 'बंद'}`)); SS.emit(); }} /></td>`)}</tr>`)}</tbody></table></div><//>`;
}

function Settings() {
  const S = SS.useS(), st = S.settings, [saved, setSaved] = useState(false);
  const set = (k, v) => { st[k] = v; setSaved(false); SS.emit(); };
  return html`<${H} title=${t('School settings')} sub="Sunrise International School, Jaipur" />
    <div className="gB"><${Card} title=${t('School profile')} icon="grad"><div style=${{ display: 'grid', gap: 10 }}>
      <${Field} label=${t('School name')}><input className="inp" value="Sunrise International School" readOnly /><//>
      <div className="g2"><${Field} label=${t('Board')}><input className="inp" value=${st.board} onChange=${e => set('board', e.target.value)} /><//><${Field} label=${t('Affiliation no.')}><input className="inp" value=${st.affil} onChange=${e => set('affil', e.target.value)} /><//></div>
      <div className="g2"><${Field} label=${t('Academic year')}><input className="inp" value=${st.year} onChange=${e => set('year', e.target.value)} /><//><${Field} label=${t('Principal')}><input className="inp" value=${st.principal} onChange=${e => set('principal', e.target.value)} /><//></div>
      <div className="g2"><${Field} label=${t('School starts')}><input className="inp" value=${st.start} onChange=${e => set('start', e.target.value)} /><//><${Field} label=${t('School ends')}><input className="inp" value=${st.end} onChange=${e => set('end', e.target.value)} /><//></div></div><//>
    <${Card} title=${t('Alerts and notifications')} icon="bell"><div style=${{ display: 'grid', gap: 14 }}>
      <${Field} label=${t('Send a bus delay alert when a bus is late by')} hint=${t('Used live by the bus simulation')}><div className="row"><input type="range" min="3" max="15" value=${st.threshold} onChange=${e => set('threshold', +e.target.value)} style=${{ flex: 1, accentColor: 'var(--ind)' }} aria-label=${t('Delay threshold')} /><b>${st.threshold} ${t('min')}</b></div><//>
      <${SS.Switch} on=${st.app} set=${v => set('app', v)} label=${t('App push notifications')} /><${SS.Switch} on=${st.sms} set=${v => set('sms', v)} label=${t('SMS for absence and bus delays')} /><${SS.Switch} on=${st.whatsapp} set=${v => set('whatsapp', v)} label=${t('WhatsApp updates')} />
      <${Field} label=${t('Default language for new parents')}><select className="inp" value=${st.defaultLang} onChange=${e => set('defaultLang', e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select><//>
      <div className="row"><${Btn} kind="pri" icon="check" onClick=${() => { setSaved(true); SS.log('principal', SS.L('School settings updated (delay alert at ' + st.threshold + ' min)', 'विद्यालय सेटिंग अपडेट')); SS.emit(); }}>${t('Save settings')}<//>${saved && html`<${Badge} k="ok">${t('Saved')}<//>`}</div></div><//></div>`;
}

SS.Admin = () => {
  const S = SS.useS(), [v, setV] = useState('overview'), oc = S.tickets.filter(c => c.status === 'Open').length, ua = S.alerts.filter(a => !a.ack).length, TV = SS.TV;
  const NAV = [['', [['overview', 'home', 'Overview']]], ['People', [['students', 'users', 'Students'], ['teachers', 'book', 'Teachers']]], ['Academics', [['attendance', 'check', 'Attendance'], ['academics', 'chart', 'Results'], ['fees', 'wallet', 'Fees']]],
    ['Transport', [['t_live', 'map', 'Live fleet'], ['t_alerts', 'alert', 'Transport alerts'], ['t_routes', 'route', 'Routes & schedules'], ['t_roster', 'clip', 'Boarding roster'], ['t_staff', 'users', 'Drivers & staff'], ['t_inc', 'siren', 'Incidents'], ['t_hist', 'clock', 'Trip history'], ['t_perf', 'trend', 'Transport performance']]],
    ['Communication', [['tickets', 'inbox', 'Complaint tickets'], ['ann', 'mega', 'Announcements'], ['engagement', 'spark', 'Parent engagement']]], ['Control', [['perms', 'shield', 'Users & permissions'], ['settings', 'gear', 'Settings']]]];
  const V = { overview: Overview, students: Students, teachers: Teachers, attendance: Attendance, academics: Academics, fees: Fees, engagement: Engagement, tickets: Tickets, ann: Ann, perms: Perms, settings: Settings, t_live: TV.Live, t_alerts: TV.Alerts, t_routes: TV.Routes, t_roster: TV.Roster, t_staff: TV.Staff, t_inc: TV.Incidents, t_hist: TV.History, t_perf: TV.Analytics }[v];
  return html`<div className="dash"><aside className="side"><nav aria-label=${t('Admin menu')}>${NAV.map(([g, items]) => html`<${React.Fragment} key=${g || 'x'}>${g && html`<div className="grp">${t(g)}</div>`}${items.map(([k, i, l]) => html`<button key=${k} className=${v === k ? 'on' : ''} onClick=${() => { setV(k); scrollTo(0, 0); }}><${Icon} n=${i} s=${17} />${t(l)}${k === 'tickets' && oc ? html`<span className="nb">${oc}</span>` : k === 't_alerts' && ua ? html`<span className="nb">${ua}</span>` : null}</button>`)}<//>`)}</nav></aside>
    <main className="main"><${V} go=${setV} /></main></div>`;
};
})();
