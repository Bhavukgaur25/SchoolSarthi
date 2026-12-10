/* SchoolSaathi: Parent app */
(function () {
const SS = window.SS, html = SS.html, { useState } = React, t = SS.t, tx = SS.tx, Icon = SS.Icon, { Btn, Badge, Card, Modal, Field, Avatar, Empty, Seg, Timeline, Progress } = SS;
const TODAY = SS.TODAY;

/* ---------- shared journey helpers ---------- */
SS.journey = id => {
  const S = SS.S, s = SS.stu(id), j = S.j[id], b = SS.B(s.bus), d = SS.D(s.bus), stop = d.stops[s.stop];
  const pick = SS.stopEta(b, s.stop, 'am'), sch = b.trip === 'am' ? SS.eta(b, 5) : null, drop = SS.stopEta(b, s.stop, 'pm');
  const lateAm = Math.round(b.trip === 'am' ? SS.proj(b) : b.delay), st = SS.status(b);
  let head, big, sub, k = st.k;
  if (j.st === 'home') { head = t('Bus 4 reaches') + ' ' + stop.n; big = SS.fmt(pick); sub = b.state === 'idle' ? t('Bus has not left yet. First pickup at') + ' ' + SS.fmt(d.amStart) : (s.stop - b.idx === 1 ? t('Next stop is yours') : (s.stop - b.idx) + ' ' + t('stops away')); }
  else if (j.st === 'atStop') { head = t('Bus is at your stop'); big = t('Boarding now'); sub = t('The attendant is confirming each child'); k = 'ok'; }
  else if (j.st === 'onbus') { head = t('On Bus 4 · arriving at school'); big = SS.fmt(sch); sub = t('Boarded at') + ' ' + SS.fmt(j.amBoard); }
  else if (j.st === 'school') { const a = SS.attStatus(id, TODAY); head = t('At school since') + ' ' + SS.fmt(j.amSchool); big = t('In school'); sub = a ? t('Class attendance') + ': ' + SS.attLabel(a) : t('Class attendance not marked yet'); k = 'ok'; }
  else if (j.st === 'onbusPM') { head = t('On the way home · drop-off at') + ' ' + stop.n; big = SS.fmt(drop); sub = t('Left school at') + ' ' + SS.fmt(j.pmBoard); }
  else if (j.st === 'atStopPM') { head = t('Bus is at your stop'); big = t('Please receive') + ' ' + s.name.split(' ')[0]; sub = t('Only authorised guardians can receive the child'); k = 'warn'; }
  else if (j.st === 'home2') { const G = SS.GUARD[j.dropTo || 0]; head = t('Dropped off safely'); big = SS.fmt(j.drop); sub = t('Handed to') + ' ' + G.n + ' (' + tx(G.r) + ')'; k = 'ok'; }
  else if (j.st === 'held') { head = t('Kept safely on the bus'); big = t('Call transport desk'); sub = t('No authorised guardian was at the stop'); k = 'bad'; }
  else { head = t('Not travelling today'); big = SS.onLeave(id) ? t('On leave') : t('Absent'); sub = ''; k = 'mute'; }
  return { s, j, b, d, stop, head, big, sub, k, st, lateAm, pick, drop };
};
SS.journeyItems = id => {
  const S = SS.S, J = SS.journey(id), { j, b, d, s } = J, now = S.now, done = x => x != null;
  const att = SS.attStatus(id, TODAY);
  return [
    { title: t('Bus 4 leaves first stop'), sub: d.stops[0].n, t: b.started || b.trip === 'pm' ? SS.fmt(d.amStart + (b.trip === 'am' ? Math.min(b.delay, 3) : 0)) : SS.fmt(d.amStart), k: b.state !== 'idle' || b.trip === 'pm' ? 'done' : '' },
    { title: t('Boarded at') + ' ' + d.stops[s.stop].n, sub: j.amBoard != null ? (j.by === 'Sunita Devi' ? t('Confirmed by attendant Sunita Devi') : t('Confirmed by attendant')) : t('Expected') + ' ' + SS.fmt(SS.stopEta(b, s.stop, 'am')), t: j.amBoard != null ? SS.fmt(j.amBoard) : '', k: j.amBoard != null ? 'done' : j.st === 'atStop' || (j.st === 'home' && b.state === 'run') ? 'now' : j.st === 'absent' ? 'bad' : '' },
    { title: t('Reached school'), sub: j.amSchool != null ? t('Arrival confirmed') : '', t: j.amSchool != null ? SS.fmt(j.amSchool) : '', k: j.amSchool != null ? 'done' : j.st === 'onbus' ? 'now' : '' },
    { title: t('Class attendance'), sub: att ? SS.attLabel(att) : t('Marked by class teacher after 8:00 AM'), t: '', k: att === 'P' || att === 'L' ? 'done' : att === 'A' ? 'bad' : j.st === 'school' ? 'now' : '' },
    { title: t('Boarded for home'), sub: j.pmBoard != null ? '' : t('Expected') + ' ' + SS.fmt(d.pmStart), t: j.pmBoard != null ? SS.fmt(j.pmBoard) : '', k: j.pmBoard != null ? 'done' : '' },
    { title: t('Dropped off'), sub: j.drop != null ? t('Handed to') + ' ' + SS.GUARD[j.dropTo || 0].n : t('Expected') + ' ' + SS.fmt(SS.stopEta(b, s.stop, 'pm')), t: j.drop != null ? SS.fmt(j.drop) : '', k: j.drop != null ? 'done' : j.st === 'onbusPM' || j.st === 'atStopPM' ? 'now' : '' }];
};

function Hero({ id, onTrack }) {
  SS.useS(); const J = SS.journey(id);
  return html`<div className="hero"><div className="row sp"><span className="lbl">${J.head}</span><${Badge} k=${J.st.k === 'bad' ? 'bad' : J.k === 'ok' ? 'ok' : ''}>${tx(J.st.t)}<//></div>
    <div className="big">${J.big}</div><div className="row sp"><span className="lbl">${J.sub}</span>${onTrack && html`<button className="btn sm tl" onClick=${onTrack}><${Icon} n="map" s=${15} />${t('Track live')}</button>`}</div>
    ${J.lateAm >= SS.S.settings.threshold && J.j.st === 'home' && html`<p className="lbl" style=${{ margin: '8px 0 0' }}>${t('Scheduled')} ${SS.fmt(J.d.stops[J.s.stop].am)} · ${t('running')} ${J.lateAm} ${t('min late')}</p>`}</div>`;
}

/* ---------- views ---------- */
function Home({ id, go }) {
  const S = SS.useS(), s = SS.stu(id), hw = S.homework.filter(h => h.sec === s.sec && !h.subs[id] && h.due >= TODAY), fee = S.fees[id].filter(q => !q.paid && q.due <= '2026-12-31'), th = S.threads.filter(x => x.stu === id), un = th.reduce((a, x) => a + x.uP, 0);
  const ex = SS.examSchedule(s.cls)[0];
  const tiles = [
    ['attendance', 'cal', t('Attendance'), s.attPct + '% ' + t('this year')], ['homework', 'book', t('Homework'), hw.length + ' ' + t('pending')],
    ['fees', 'wallet', t('Fees'), fee.length ? SS.inr(fee.reduce((a, q) => a + q.amt, 0)) + ' ' + t('due 15 Dec') : t('All paid')], ['messages', 'chat', t('Messages'), un ? un + ' ' + t('unread') : t('Teachers')],
    ['exams', 'clip', t('Exams'), t('Unit Test 3 from') + ' ' + SS.dateLabel(ex.d, S.lang)], ['report', 'chart', t('Report card'), t('Unit Test 2 results')],
    ['timetable', 'clock', t('Timetable'), t('Today’s classes')], ['ptm', 'users', t('PTM booking'), t('Sat, 12 Dec')]];
  return html`<${Hero} id=${id} onTrack=${() => go('bus')} />
    <div className="g2">${tiles.map(([v, i, l, sub]) => html`<button key=${v} className="tile" onClick=${() => go(v)}><span className="ti"><${Icon} n=${i} s=${18} /></span><span><b>${l}</b><small>${sub}</small></span></button>`)}</div>
    <${Card} title=${t('Today’s journey')} icon="route" action=${html`<button className="btn ghost sm" onClick=${() => go('bus')}>${t('Details')}</button>`}><${Timeline} items=${SS.journeyItems(id).slice(0, 4)} /><//>
    <${Card} title=${t('Announcements')} icon="mega" action=${html`<button className="btn ghost sm" onClick=${() => go('ann')}>${t('All')}</button>`}><${SS.AnnList} aud=${['Parents']} sec=${s.sec} max=${2} /><//>`;
}

function Bus({ id }) {
  const S = SS.useS(), J = SS.journey(id), d = J.d, b = J.b, [call, setCall] = useState(null);
  return html`<${Hero} id=${id} />
    <div className="mini" style=${{ padding: 0, overflow: 'hidden' }}><${SS.FleetMap} focus=${4} zoom=${4} home=${d.stops[J.s.stop]} labels="focus" hide=${S.gps ? null : 4} /></div>
    <${Card} title=${t('Today’s journey')} icon="route"><${Timeline} items=${SS.journeyItems(id)} /><//>
    <${Card} title=${t('Bus 4 stops')} icon="pin" sub=${b.trip === 'am' ? t('Morning route') : t('Return route')}>
      <div className="list">${(b.trip === 'am' ? d.stops.map((x, k) => [x, k]) : d.stops.map((x, k) => [x, k]).reverse()).map(([x, k]) => { const e = SS.stopEta(b, k, b.trip), sch = b.trip === 'am' ? x.am : x.pm, late = e - sch >= 2; return html`<div className="li" key=${k}><${Icon} n="pin" s=${16} c=${k === J.s.stop ? 'var(--ind)' : 'var(--mute-2)'} /><div className="tx"><b>${x.n}${k === J.s.stop ? html` <${Badge} k="ind">${t('Your stop')}<//>` : ''}</b></div><span className="small" style=${{ textAlign: 'right' }}>${late && html`<s className="muted">${SS.fmt(sch)}</s> `}<b style=${{ color: late ? 'var(--red)' : '' }}>${SS.fmt(e)}</b></span></div>`; })}</div><//>
    <${Card} title=${t('Bus and staff')} icon="bus"><div className="list">
      <div className="li"><${Avatar} name=${d.driver} /><div className="tx"><b>${d.driver}</b><small>${t('Driver')} · ${d.reg}</small></div><button className="ib" aria-label=${t('Call')} onClick=${() => setCall(d.dPhone)}><${Icon} n="phone" s=${16} /></button></div>
      <div className="li"><${Avatar} name=${d.attendant} /><div className="tx"><b>${d.attendant}</b><small>${t('Attendant')}</small></div><button className="ib" aria-label=${t('Call')} onClick=${() => setCall(d.aPhone)}><${Icon} n="phone" s=${16} /></button></div>
      <div className="li"><${Avatar} name="Rakesh Choudhary" /><div className="tx"><b>Rakesh Choudhary</b><small>${t('Transport desk')}</small></div><button className="ib" aria-label=${t('Call')} onClick=${() => setCall('+91 141 400 2210')}><${Icon} n="phone" s=${16} /></button></div></div>
      ${call && html`<p className="small b" style=${{ margin: '8px 0 0' }}>${t('Call')}: ${call} <span className="muted">(${t('demo number')})</span></p>`}<//>`;
}

function Attendance({ id, go }) {
  const S = SS.useS(), [m, setM] = useState(11), y = 2026, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
  const cells = []; for (let i = 0; i < off; i++) cells.push(null); for (let d = 1; d <= days; d++) cells.push(y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'));
  const cnt = { P: 0, A: 0, L: 0, LV: 0 }; cells.forEach(d => { if (!d) return; const st = SS.attStatus(id, d); if (cnt[st] != null) cnt[st]++; });
  const tot = cnt.P + cnt.A + cnt.L + cnt.LV, pct = tot ? Math.round((cnt.P + cnt.L) / tot * 100) : 0, today = SS.attStatus(id, TODAY);
  const mn = first.toLocaleDateString(S.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' });
  return html`<${Card}><div className="row sp"><div><div className="muted small">${t('Today')}</div><b style=${{ fontSize: 18 }}>${today ? SS.attLabel(today) : t('Not marked yet')}</b>${today && html`<div className="tiny muted">${t('Marked by')} ${SS.tName(SS.classTeacher(SS.stu(id).sec).id)}</div>`}</div><${SS.Donut} v=${pct} s=${84} label=${pct + '%'} sub=${t('month')} c="var(--ok)" /></div><//>
    <${Card}><div className="row sp" style=${{ marginBottom: 10 }}><button className="ib" onClick=${() => setM(Math.max(9, m - 1))} disabled=${m <= 9} aria-label=${t('Previous')}><${Icon} n="left" /></button><b>${mn}</b><button className="ib" onClick=${() => setM(Math.min(11, m + 1))} disabled=${m >= 11} aria-label=${t('Next')}><${Icon} n="right" /></button></div>
      <div className="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => html`<div className="dh" key=${'h' + i}>${d}</div>`)}${cells.map((d, i) => { if (!d) return html`<div key=${i} className="dd x"></div>`; const st = SS.attStatus(id, d); return html`<div key=${i} className=${'dd ' + (st || '') + (d === TODAY ? ' td' : '')} title=${SS.attLabel(st)}>${+d.slice(8)}</div>`; })}</div>
      <div className="row" style=${{ marginTop: 12, gap: 6 }}>${[['P', cnt.P], ['A', cnt.A], ['L', cnt.L], ['LV', cnt.LV]].map(([k, v]) => html`<${Badge} key=${k} k=${SS.kOf(k)}>${SS.attLabel(k)} ${v}<//>`)}</div><//>
    ${go && html`<${Btn} kind="sec" icon="cal" onClick=${() => go('leave')}>${t('Apply for leave')}<//>`}`;
}

function Homework({ id }) {
  const S = SS.useS(), s = SS.stu(id), [f, setF] = useState('pending'), [open, setOpen] = useState(null);
  let list = S.homework.filter(h => h.sec === s.sec).sort((a, b) => a.due.localeCompare(b.due));
  if (f === 'pending') list = list.filter(h => !h.subs[id]); if (f === 'done') list = list.filter(h => h.subs[id]);
  const H = open && S.homework.find(h => h.id === open);
  return html`<${Seg} opts=${[{ v: 'pending', l: t('Pending') }, { v: 'done', l: t('Submitted') }, { v: 'all', l: t('All') }]} v=${f} on=${setF} />
    ${list.length ? list.map(h => { const sub = h.subs[id], over = !sub && h.due < TODAY; return html`<button key=${h.id} className="tile" onClick=${() => setOpen(h.id)}><span className="ti"><${Icon} n=${h.type === 'asg' ? 'clip' : 'book'} s=${18} /></span><span style=${{ flex: 1 }}><b>${h.title}</b><small>${t(h.s)} · ${t('Due')} ${SS.dateLabel(h.due, S.lang)}${h.type === 'asg' ? ' · ' + t('Assignment') + ', ' + h.max + ' ' + t('marks') : ''}</small></span>${sub ? html`<${Badge} k="ok">${sub.g != null ? sub.g + '/' + h.max : t('Done')}<//>` : html`<${Badge} k=${over ? 'bad' : h.due === TODAY || h.due === SS.addDays(TODAY, 1) ? 'warn' : ''}>${over ? t('Overdue') : t('Pending')}<//>`}</button>`; }) : html`<${Empty} icon="book" text=${t('No homework here.')} />`}
    <${Modal} open=${!!H} onClose=${() => setOpen(null)} title=${H ? H.title : ''}>${H && html`<div className="row"><${Badge} k="ind">${t(H.s)}<//><${Badge}>${t('Due')} ${SS.dateLabel(H.due, S.lang)}<//>${H.type === 'asg' && html`<${Badge}>${H.max} ${t('marks')}<//>`}</div><p style=${{ margin: 0 }}>${H.desc}</p><p className="small muted" style=${{ margin: 0 }}>${t('Set by')} ${SS.tName(H.by)} · ${t('published')} ${SS.dateLabel(H.pub, S.lang)}</p><p className="small" style=${{ margin: 0 }}><b>${t('Status')}:</b> ${H.subs[id] ? t('Submitted by') + ' ' + s.name.split(' ')[0] + (H.subs[id].g != null ? ' · ' + t('graded') + ' ' + H.subs[id].g + '/' + H.max : '') : t('Not submitted yet')}</p>`}<//>`;
}

SS.TimetableView = ({ sec, who }) => {
  const S = SS.useS(), [wd, setWd] = useState(3), list = SS.timetable(sec, wd), now = S.now, toMin = x => { const [h, m] = x.split(':').map(Number); return (h < 8 ? h + 12 : h) * 60 + m; };
  return html`<div className="chips">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => html`<button key=${d} className=${'chip' + (wd === i + 1 ? ' on' : '')} onClick=${() => setWd(i + 1)}>${t(d)}${i === 2 ? ' · ' + t('today') : ''}</button>`)}</div>
    <${Card} pad=${false}><div className="list" style=${{ padding: '4px 14px' }}>${list.map(p => { const cur = wd === 3 && now >= toMin(p.from) && now < toMin(p.to); return html`<div className="li" key=${p.p} style=${cur ? { background: 'var(--ind-s)', margin: '0 -14px', padding: '10px 14px' } : null}><div style=${{ width: 56 }} className="small b">${p.from}<div className="tiny muted">${p.to}</div></div><div className="tx"><b>${t(p.s)}</b><small>${p.t ? SS.tName(p.t) : t('Activity period')}</small></div>${cur && html`<${Badge} k="ind" dot>${t('Now')}<//>`}</div>`; })}</div><//>
    <p className="tiny muted" style=${{ margin: 0 }}>${t('Assembly 8:00–8:20 · Break 10:20–10:40 · Lunch 12:40–1:10')}</p>`;
};
SS.ExamsView = ({ cls }) => { const S = SS.useS(); return html`<${Card} title=${t('Unit Test 3')} sub=${t('14 – 21 December · Reporting time 8:15 AM')} icon="clip"><div className="list">${SS.examSchedule(cls).map(e => { const n = Math.round((new Date(e.d) - new Date(TODAY)) / 864e5); return html`<div className="li" key=${e.s}><div style=${{ width: 50, textAlign: 'center' }}><b style=${{ fontSize: 20, display: 'block', lineHeight: 1 }}>${+e.d.slice(8)}</b><span className="tiny muted">${SS.dayName(e.d, S.lang)}</span></div><div className="tx"><b>${t(e.s)}</b><small>${e.time} · ${e.syl} · ${e.max} ${t('marks')}</small></div><${Badge} k=${n <= 5 ? 'warn' : ''}>${t('in')} ${n} ${t('days')}<//></div>`; })}</div><//>
  <${Card} title=${t('Annual examination')} icon="cal"><p className="small muted" style=${{ margin: 0 }}>${t('2 – 18 March 2027. Detailed schedule will be shared in February.')}</p><//>`; };

SS.ReportView = ({ id }) => {
  const S = SS.useS(), s = SS.stu(id), subs = SS.SUBJ(s.cls), [ex, setEx] = useState('UT2'), M = S.marks[id];
  const exams = SS.EXAMS.concat(S.ctPublished && s.sec === '7B' ? [{ id: 'CT', n: SS.L('Science class test (Dec)', 'विज्ञान कक्षा परीक्षा (दिसं.)'), max: 20 }] : []);
  const E = exams.find(e => e.id === ex) || exams[2];
  const pct = (eid, mx) => { const v = subs.map(x => M[eid] && M[eid][x]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / (v.length * mx) * 100) : null; };
  const rows = E.id === 'CT' ? [{ sub: 'Science', m: S.ctMarks[id], avg: (() => { const v = Object.values(S.ctMarks).filter(x => x !== '' && x != null).map(Number); return v.reduce((a, b) => a + b, 0) / (v.length || 1); })() }] : subs.map(x => ({ sub: x, m: M[E.id][x], avg: SS.classAvg(s.sec, E.id, x) }));
  const tot = rows.reduce((a, r) => a + (+r.m || 0), 0), mx = rows.length * E.max, p = Math.round(tot / mx * 100), grade = p >= 91 ? 'A1' : p >= 81 ? 'A2' : p >= 71 ? 'B1' : p >= 61 ? 'B2' : p >= 51 ? 'C1' : 'C2';
  return html`<div className="chips">${exams.map(e => html`<button key=${e.id} className=${'chip' + (ex === e.id ? ' on' : '')} onClick=${() => setEx(e.id)}>${tx(e.n)}</button>`)}</div>
    <${Card}><div className="row sp"><div><div className="muted small">${tx(E.n)} · ${t('Overall')}</div><b style=${{ fontSize: 30, fontFamily: 'Inter Tight' }}>${p}%</b><div className="small">${t('Grade')} <b>${grade}</b> · ${tot}/${mx}</div></div><${SS.Donut} v=${p} s=${88} label=${grade} c="var(--ind)" /></div><//>
    <${Card} title=${t('Subject-wise')} sub=${t('Bar: your child · line: class average')} icon="chart"><${SS.Bars} rows=${rows.map(r => ({ l: t(r.sub), v: Math.round((+r.m || 0) / E.max * 100), v2: Math.round(r.avg / E.max * 100), c: (+r.m || 0) / E.max >= .8 ? 'var(--ok)' : (+r.m || 0) / E.max < .5 ? 'var(--red)' : 'var(--ind)' }))} fmt=${v => v + '%'} max=${100} /><//>
    <${Card} title=${t('Progress across tests')} icon="trend"><${SS.Line} labels=${SS.EXAMS.map(e => tx(e.n))} series=${[{ n: s.name.split(' ')[0], c: 'var(--ind)', v: SS.EXAMS.map(e => pct(e.id, e.max)), area: true }, { n: t('Class average'), c: 'var(--mute-2)', dash: true, v: SS.EXAMS.map(e => Math.round(subs.reduce((a, x) => a + SS.classAvg(s.sec, e.id, x), 0) / (subs.length * e.max) * 100)) }]} h=${170} min=${40} max=${100} fmt=${v => v + '%'} /><//>
    <${Card} title=${t('Teacher’s remark')} icon="pen"><p className="small" style=${{ margin: 0 }}>${p >= 80 ? t('Consistent and attentive. Keep reading beyond the textbook.') : t('Good effort. Needs regular revision in weaker subjects.')}</p><p className="tiny muted" style=${{ margin: '6px 0 0' }}>${SS.tName(SS.classTeacher(s.sec).id)}</p><//>`;
};

function Messages({ id }) {
  const S = SS.useS(), [open, setOpen] = useState(null), [txt, setTxt] = useState(''), allowed = S.perms['Message teachers'].parent;
  const th = S.threads.filter(x => x.stu === id), T = open != null && S.threads.find(x => x.id === open);
  const send = () => { if (!txt.trim()) return; T.msgs.push({ f: 'p', x: txt.trim(), at: t('Today') + ', ' + SS.fmt(S.now) }); T.uT++; if (T.t === 't0') SS.notify({ to: ['teacher'], title: SS.L('Message from ' + SS.stu(T.stu).mother, SS.stu(T.stu).mother + ' का संदेश'), body: txt.trim(), kind: 'msg', from: 'parent' }); else SS.log('parent', SS.L('Parent messaged ' + SS.tName(T.t), 'अभिभावक ने ' + SS.tName(T.t) + ' को संदेश भेजा')); setTxt(''); SS.emit(); };
  if (T) { T.uP = 0; return html`<button className="bk" onClick=${() => setOpen(null)}><${Icon} n="left" s=${16} />${t('All messages')}</button>
    <div className="row"><${Avatar} name=${SS.tName(T.t)} /><div><b>${SS.tName(T.t)}</b><div className="tiny muted">${t(SS.teachers.find(x => x.id === T.t).subject)}${SS.classTeacher(SS.stu(id).sec).id === T.t ? ' · ' + t('Class teacher') : ''}</div></div></div>
    <div style=${{ display: 'grid', gap: 8 }}>${T.msgs.map((m, i) => html`<div key=${i} className=${'bub ' + (m.f === 'p' ? 'me' : 'them')}>${m.x}<time>${m.at}</time></div>`)}</div>
    ${allowed ? html`<div className="chatin"><input className="inp" value=${txt} onChange=${e => setTxt(e.target.value)} onKeyDown=${e => e.key === 'Enter' && send()} placeholder=${t('Write a message')} aria-label=${t('Write a message')} /><button className="btn pri" onClick=${send} aria-label=${t('Send')}><${Icon} n="send" s=${16} /></button></div>` : html`<p className="small muted">${t('The school has turned off parent messaging for now.')}</p>`}`; }
  const others = SS.SUBJ(SS.stu(id).cls).map(x => SS.subjTeacher(SS.stu(id).sec, x)).filter((x, i, a) => x && a.findIndex(y => y.id === x.id) === i && !th.some(z => z.t === x.id)).slice(0, 4);
  return html`<${Card} pad=${false}><div className="list" style=${{ padding: '0 14px' }}>${th.map(x => { const l = x.msgs[x.msgs.length - 1]; return html`<button key=${x.id} className="li" style=${{ border: 0, borderBottom: '1px solid var(--line)', background: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }} onClick=${() => setOpen(x.id)}><${Avatar} name=${SS.tName(x.t)} /><div className="tx"><b>${SS.tName(x.t)}</b><small style=${{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>${l.f === 'p' ? t('You') + ': ' : ''}${l.x}</small></div>${x.uP ? html`<span className="nb">${x.uP}</span>` : html`<span className="tiny muted">${l.at.split(',')[0]}</span>`}</button>`; })}</div><//>
    ${allowed && others.length > 0 && html`<${Card} title=${t('Start a conversation')}><div className="list">${others.map(o => html`<div className="li" key=${o.id}><${Avatar} name=${o.name} s=${30} /><div className="tx"><b>${o.title} ${o.name}</b><small>${t(o.subject)}</small></div><${Btn} sm onClick=${() => { S.threads.push({ id: 'th' + S.threads.length, stu: id, t: o.id, msgs: [], uP: 0, uT: 0 }); setOpen('th' + (S.threads.length - 1)); }}>${t('Message')}<//></div>`)}</div><//>`}`;
}

function PTM({ id }) {
  const S = SS.useS(), s = SS.stu(id), mine = S.ptm.slots.find(x => x.by === id), [sel, setSel] = useState(null);
  if (s.sec !== '7B') return html`<${Card}><${Empty} icon="users" text=${SS.tName(SS.classTeacher(s.sec).id) + ' ' + t('has not opened PTM slots yet. You will be notified when booking opens.')} /><//>`;
  const book = () => { const sl = S.ptm.slots.find(x => x.tm === sel); if (!sl || sl.by) return; if (mine) mine.by = null; sl.by = id; SS.notify({ to: ['teacher'], title: SS.L('PTM booked: ' + s.name, 'PTM बुक: ' + s.name), body: SS.L('Neha Sharma booked ' + sel + ' on Sat, 12 Dec', 'नेहा शर्मा ने शनि, 12 दिसं. ' + sel + ' बुक किया'), kind: 'info', from: 'parent' }); setSel(null); };
  return html`<${Card} title=${t('Parent-teacher meeting')} sub=${t('Saturday, 12 December · Room 7B · 10 minutes each')} icon="users">
    <div className="row" style=${{ marginBottom: 12 }}><${Avatar} name="Kavita Rao" /><div><b>Ms. Kavita Rao</b><div className="tiny muted">${t('Class teacher')} · ${t('Science')}</div></div></div>
    ${mine && html`<div className="mini" style=${{ background: 'var(--ind-s)', borderColor: 'transparent', marginBottom: 12 }}><b>${t('Your slot')}: ${mine.tm} AM</b><div className="row sp"><span className="small muted">${t('Confirmed. Reminder 1 day before.')}</span><${Btn} sm kind="ghost" onClick=${() => { mine.by = null; SS.log('parent', SS.L('Parent cancelled PTM slot ' + mine.tm, 'अभिभावक ने PTM रद्द किया')); SS.emit(); }}>${t('Cancel')}<//></div></div>`}
    <div className="g3">${S.ptm.slots.filter(x => x.open).map(x => html`<button key=${x.tm} className=${'slot' + (x.by === id ? ' mine' : x.by ? ' bk1' : sel === x.tm ? ' sel' : '')} disabled=${x.by && x.by !== id} onClick=${() => !x.by && setSel(x.tm)} aria-label=${x.tm + (x.by ? ' ' + t('booked') : '')}>${x.tm}</button>`)}</div>
    <div style=${{ marginTop: 12 }}><${Btn} kind="pri" icon="check" disabled=${!sel} onClick=${book} style=${{ width: '100%' }}>${sel ? t('Book') + ' ' + sel + ' AM' : t('Choose a slot')}<//></div><//>`;
}

function Leave({ id }) {
  const S = SS.useS(), [f, setF] = useState({ from: '2026-12-11', to: '2026-12-11', reason: '' }), s = SS.stu(id), mine = S.leaves.filter(l => l.stu === id);
  const apply = () => { if (!f.reason.trim() || f.to < f.from) return; const n = { id: 'LV-' + (240 + S.leaves.length), stu: id, ...f, reason: f.reason.trim(), status: 'Pending', by: 'Neha Sharma', d: TODAY }; S.leaves.unshift(n); SS.notify({ to: s.sec === '7B' ? ['teacher'] : ['principal'], title: SS.L('Leave request: ' + s.name, 'अवकाश आवेदन: ' + s.name), body: SS.L(SS.dateLabel(f.from, 'en') + ' to ' + SS.dateLabel(f.to, 'en') + ': ' + n.reason, n.reason), kind: 'info', from: 'parent' }); setF({ ...f, reason: '' }); };
  return html`<${Card} title=${t('Apply for leave')} sub=${s.name + ' · ' + t('Class') + ' ' + s.sec} icon="cal"><div style=${{ display: 'grid', gap: 10 }}>
    <div className="g2"><${Field} label=${t('From')}><input type="date" className="inp" value=${f.from} min=${TODAY} onChange=${e => setF({ ...f, from: e.target.value, to: e.target.value > f.to ? e.target.value : f.to })} /><//><${Field} label=${t('To')}><input type="date" className="inp" value=${f.to} min=${f.from} onChange=${e => setF({ ...f, to: e.target.value })} /><//></div>
    <${Field} label=${t('Reason')}><textarea className="inp" value=${f.reason} onChange=${e => setF({ ...f, reason: e.target.value })} placeholder=${t('For example: family function in Ajmer')}></textarea><//>
    <${Btn} kind="pri" onClick=${apply} disabled=${!f.reason.trim()}>${t('Send to class teacher')}<//></div><//>
    <${Card} title=${t('Requests')}>${mine.length ? html`<div className="list">${mine.map(l => html`<div className="li" key=${l.id}><div className="tx"><b>${SS.dateLabel(l.from, S.lang)}${l.to !== l.from ? ' – ' + SS.dateLabel(l.to, S.lang) : ''}</b><small>${l.reason}</small></div><${Badge} k=${l.status === 'Approved' ? 'ok' : l.status === 'Rejected' ? 'bad' : 'warn'}>${t(l.status)}<//></div>`)}</div>` : html`<${Empty} text=${t('No leave requests yet.')} />`}<//>`;
}

function Fees({ id }) {
  const S = SS.useS(), s = SS.stu(id), F = S.fees[id], [pay, setPay] = useState(null), [rc, setRc] = useState(null);
  const tot = F.reduce((a, q) => a + q.amt, 0), paid = F.filter(q => q.paid).reduce((a, q) => a + q.amt, 0), due = F.find(q => !q.paid);
  const doPay = () => { const q = F.find(x => x.n === pay); q.paid = TODAY; q.rc = 'SIS-R-' + (90000 + S.nid); setRc(q); setPay(null); SS.notify({ to: ['parent'], title: SS.L('Payment received', 'भुगतान प्राप्त'), body: SS.L(SS.inr(q.amt) + ' for ' + q.n + ' · receipt ' + q.rc, SS.inr(q.amt) + ' · रसीद ' + q.rc), kind: 'fee', child: id, silent: true }); SS.log('parent', SS.L('Fee ' + SS.inr(q.amt) + ' paid for ' + s.name + ' (' + q.n + ')', s.name + ' की फ़ीस ' + SS.inr(q.amt) + ' जमा')); SS.emit(); };
  return html`<div className="hero"><div className="lbl">${t('Annual fee 2026–27')} · ${t('tuition + transport')}</div><div className="big">${SS.inr(tot)}</div><${Progress} v=${paid / tot * 100} k="ok" /><div className="row sp" style=${{ marginTop: 8 }}><span className="lbl">${t('Paid')} ${SS.inr(paid)}</span><span className="lbl">${t('Balance')} ${SS.inr(tot - paid)}</span></div></div>
    ${due && html`<${Card}><div className="row sp"><div><div className="muted small">${t('Next due')} · ${due.n}</div><b style=${{ fontSize: 22 }}>${SS.inr(due.amt)}</b><div className="small">${t('Due by')} ${SS.dateLabel(due.due, S.lang)}</div></div><${Btn} kind="pri" icon="wallet" onClick=${() => setPay(due.n)}>${t('Pay now')}<//></div><//>`}
    <${Card} title=${t('Instalments')} icon="wallet"><div className="list">${F.map(q => html`<div className="li" key=${q.n}><div className="tx"><b>${q.n} · ${SS.inr(q.amt)}</b><small>${t('Due')} ${SS.dateLabel(q.due, S.lang)}${q.paid ? ' · ' + t('paid') + ' ' + SS.dateLabel(q.paid, S.lang) + ' · ' + q.rc : ''}</small></div><${Badge} k=${q.paid ? 'ok' : q.due < TODAY ? 'bad' : q.due <= '2026-12-31' ? 'warn' : ''}>${q.paid ? t('Paid') : q.due <= '2026-12-31' ? t('Due') : t('Upcoming')}<//></div>`)}</div><//>
    <${Modal} open=${!!pay} onClose=${() => setPay(null)} title=${t('Pay school fee')} foot=${html`<${Btn} onClick=${() => setPay(null)}>${t('Cancel')}<//><${Btn} kind="pri" onClick=${doPay}>${t('Simulate UPI payment')}<//>`}>
      <p style=${{ margin: 0 }}>${s.name} · ${pay} · <b>${pay && SS.inr(F.find(q => q.n === pay).amt)}</b></p><div className="mini" style=${{ background: 'var(--amber-s)', borderColor: 'transparent' }}><b>${t('Demo only')}</b><p className="small" style=${{ margin: '4px 0 0' }}>${t('No money moves and no payment details are collected. In the real product this opens your UPI app.')}</p></div><//>
    <${Modal} open=${!!rc} onClose=${() => setRc(null)} title=${t('Payment recorded')}>${rc && html`<div style=${{ textAlign: 'center', display: 'grid', gap: 6, justifyItems: 'center' }}><span className="ti" style=${{ width: 54, height: 54, borderRadius: 99, background: 'var(--ok-s)', color: 'var(--ok)', display: 'grid', placeItems: 'center' }}><${Icon} n="check" s=${28} /></span><b style=${{ fontSize: 22 }}>${SS.inr(rc.amt)}</b><span className="small muted">${rc.n} · ${t('Demo receipt')} ${rc.rc}</span><span className="small">${t('The principal’s fee dashboard has been updated.')}</span></div>`}<//>`;
}

function Children({ set }) {
  const S = SS.useS();
  return [SS.AARAV, SS.ANAYA].map(id => { const s = SS.stu(id), ct = SS.classTeacher(s.sec); return html`<${Card} key=${id}><div className="row" style=${{ marginBottom: 10 }}><${Avatar} name=${s.name} s=${48} /><div style=${{ flex: 1 }}><b style=${{ fontSize: 17 }}>${s.name}</b><div className="small muted">${t('Class')} ${s.sec} · ${t('Roll no.')} ${s.roll}</div></div>${S.child === id ? html`<${Badge} k="ind">${t('Viewing')}<//>` : html`<${Btn} sm onClick=${() => set(id)}>${t('Switch')}<//>`}</div>
    <div className="list small">${[[t('Admission no.'), s.adm], [t('Date of birth'), SS.dateLabel(s.dob, S.lang) + ' ' + s.dob.slice(0, 4)], [t('Blood group'), s.blood], [t('Class teacher'), ct.title + ' ' + ct.name], [t('Transport'), 'Bus 4 · ' + SS.D(4).stops[s.stop].n], [t('Authorised pickup'), SS.GUARD.map(g => g.n.split(' ')[0] + ' (' + tx(g.r) + ')').join(', ')]].map(([a, b]) => html`<div className="li" key=${a}><span className="muted" style=${{ width: 120 }}>${a}</span><span className="tx b">${b}</span></div>`)}</div><//>`; });
}

/* ---------- shell ---------- */
const TRK = ['delay', 'near', 'board', 'arrive'];
function BusTab({ id }) {
  const S = SS.useS(), [v, setV] = useState('live');
  const alerts = S.notifs.filter(n => n.to.includes('parent') && TRK.includes(n.kind) && (!n.child || n.child === id || n.child === SS.AARAV || n.child === SS.ANAYA));
  return html`${!S.gps && SS.B(4).state !== 'idle' && SS.B(4).state !== 'done' && html`<div className="note warn"><b>${t('Live location paused')}</b> · ${t('The driver has turned off GPS. Arrival times are still estimated.')}</div>`}
    <${Seg} opts=${[{ v: 'live', l: t('Live bus') }, { v: 'alerts', l: t('Transport alerts'), b: alerts.filter(n => !n.read).length || null }]} v=${v} on=${setV} />
    ${v === 'live' ? html`<${Bus} id=${id} />` : alerts.length ? html`<ul className="nlist">${alerts.map(n => html`<li key=${n.id} className=${n.kind + (n.read ? '' : ' unread')} onClick=${() => { n.read = true; SS.emit(); }}><span className="ni"><${Icon} n=${n.kind === 'delay' ? 'alert' : n.kind === 'near' ? 'bus' : 'check'} s=${16} /></span><div><b>${tx(n.title)}</b><p>${tx(n.body)}</p><time>${SS.fmt(n.t)}</time></div></li>`)}</ul>` : html`<${Empty} icon="bus" text=${t('Bus alerts appear here: departures, delays, pickup and drop-off.')} />`}`;
}
function Study({ id }) {
  const [v, setV] = useState('att'), s = SS.stu(id);
  return html`<${Seg} opts=${[{ v: 'att', l: t('Attendance') }, { v: 'res', l: t('Results') }, { v: 'hw', l: t('Homework') }, { v: 'sch', l: t('Schedule') }]} v=${v} on=${setV} />
    ${v === 'att' && html`<${Attendance} id=${id} go=${null} />`}${v === 'res' && html`<${SS.ReportView} id=${id} />`}${v === 'hw' && html`<${Homework} id=${id} />`}
    ${v === 'sch' && html`<${SS.TimetableView} sec=${s.sec} /><${SS.ExamsView} cls=${s.cls} />`}`;
}
function Connect({ id }) {
  const S = SS.useS(), [v, setV] = useState('chat'), un = S.threads.filter(x => x.stu === id).reduce((a, x) => a + x.uP, 0);
  return html`<${Seg} opts=${[{ v: 'chat', l: t('Teachers'), b: un || null }, { v: 'tkt', l: t('Tickets') }, { v: 'ptm', l: t('PTM') }, { v: 'leave', l: t('Leave') }, { v: 'ann', l: t('Notices') }]} v=${v} on=${setV} />
    ${v === 'chat' && html`<${Messages} id=${id} key=${id} />`}${v === 'tkt' && html`<${SS.TicketBoard} scope="parent" me="Neha Sharma" kids=${[SS.AARAV, SS.ANAYA]} />`}
    ${v === 'ptm' && html`<${PTM} id=${id} />`}${v === 'leave' && html`<${Leave} id=${id} />`}${v === 'ann' && html`<${SS.AnnList} aud=${['Parents']} sec=${SS.stu(id).sec} />`}`;
}
function Home2({ id, go }) {
  const S = SS.useS(), s = SS.stu(id), hw = S.homework.filter(h => h.sec === s.sec && !h.subs[id] && h.due >= TODAY), fee = S.fees[id].filter(q => !q.paid && q.due <= '2026-12-31'), un = S.threads.filter(x => x.stu === id).reduce((a, x) => a + x.uP, 0), att = SS.attStatus(id, TODAY);
  const ut2 = Math.round(SS.SUBJ(s.cls).reduce((a, x) => a + S.marks[id].UT2[x], 0) / (SS.SUBJ(s.cls).length * 25) * 100);
  const tiles = [
    ['study', 'cal', t('Attendance'), att ? t('Today') + ': ' + SS.attLabel(att) : s.attPct + '% ' + t('this year')], ['study', 'chart', t('Results'), t('Unit Test 2') + ': ' + ut2 + '%'],
    ['study', 'book', t('Homework'), hw.length + ' ' + t('pending')], ['study', 'clock', t('Schedule'), t('Unit Test 3 from') + ' 14 Dec'],
    ['connect', 'chat', t('Teacher connect'), un ? un + ' ' + t('unread') : t('Message teachers')], ['fees', 'wallet', t('Fees'), fee.length ? SS.inr(fee.reduce((a, q) => a + q.amt, 0)) + ' ' + t('due 15 Dec') : t('All paid')]];
  const feeDue = fee.reduce((a, q) => a + q.amt, 0);
  return html`<${Hero} id=${id} onTrack=${() => go('bus')} />
    <div className="sumrow">
      <button className="sum c2" onClick=${() => go('study')}><small>${t('Attendance')}</small><b>${s.attPct}%</b><span>${att ? t('Today') + ': ' + SS.attLabel(att) : t('this year')}</span></button>
      <button className="sum c1" onClick=${() => go('study')}><small>${t('Results')}</small><b>${ut2}%</b><span>${t('Unit Test 2')}</span></button>
      <button className="sum c3" onClick=${() => go('fees')}><small>${t('Fees due')}</small><b>${feeDue ? '₹' + Math.round(feeDue / 1000) + 'k' : '✓'}</b><span>${feeDue ? t('by 15 Dec') : t('All paid')}</span></button></div>
    <${Card} title=${t('Quick actions')}><${SS.QGrid} items=${[{ i: 'cal', l: t('Attendance'), on: () => go('study') }, { i: 'chart', l: t('Results'), on: () => go('study') }, { i: 'book', l: t('Homework'), on: () => go('study'), b: hw.length || null }, { i: 'clock', l: t('Timetable'), on: () => go('study') }, { i: 'chat', l: t('Teachers'), on: () => go('connect'), b: un || null }, { i: 'inbox', l: t('Tickets'), on: () => go('connect') }, { i: 'users', l: 'PTM', on: () => go('connect') }, { i: 'wallet', l: t('Fees'), on: () => go('fees') }]} /><//>
    <${Card} title=${t('Today’s journey')} icon="route" action=${html`<button className="btn ghost sm" onClick=${() => go('bus')}>${t('Details')}</button>`}><${Timeline} items=${SS.journeyItems(id).slice(0, 4)} /><//>
    <${Card} title=${t('Announcements')} icon="mega"><${SS.AnnList} aud=${['Parents']} sec=${s.sec} max=${2} /><//>`;
}
SS.Parent = () => {
  const S = SS.useS(), id = S.child, [view, setView] = useState('home'), un = SS.unread('parent', id), msgs = S.threads.filter(x => x.stu === id).reduce((a, x) => a + x.uP, 0);
  const bun = S.notifs.filter(n => !n.read && n.to.includes('parent') && TRK.includes(n.kind)).length;
  const titles = { home: t('Good morning, Neha'), bus: t('Transport'), study: t('Child dashboard'), connect: t('Teacher connect'), fees: t('Fees'), notifs: t('Notifications'), kids: t('My children') };
  const V = { home: html`<${Home2} id=${id} go=${setView} />`, bus: html`<${BusTab} id=${id} />`, study: html`<${Study} id=${id} key=${id} />`, connect: html`<${Connect} id=${id} key=${id} />`, fees: html`<${Fees} id=${id} key=${id} />`, notifs: html`<${SS.NotifList} role="parent" child=${id} />`, kids: html`<${Children} set=${c => { S.child = c; SS.emit(); }} />` };
  const switcher = html`<div className="chips" style=${{ marginTop: 10 }}>${[SS.AARAV, SS.ANAYA].map(c => { const x = SS.stu(c); return html`<button key=${c} className=${'chip' + (id === c ? ' on' : '')} onClick=${() => { S.child = c; SS.emit(); }}><${Avatar} name=${x.name} s=${20} />${x.name.split(' ')[0]} · ${x.sec}</button>`; })}<button className="chip" onClick=${() => setView('kids')}><${Icon} n="user" s=${14} />${t('Profiles')}</button></div>`;
  const tab = ['notifs', 'kids'].includes(view) ? 'home' : view;
  return html`<${SS.PhoneApp} accent="par" title=${titles[view]} sub=${view === 'home' ? t('Wednesday, 9 December') : null} right=${html`<button className="ib" aria-label=${t('Notifications')} onClick=${() => setView('notifs')}><${Icon} n="bell" s=${17} />${un > 0 && html`<span className="dotn">${un}</span>`}</button>`} top=${switcher}
    tabs=${[{ v: 'home', i: 'home', l: t('Home') }, { v: 'bus', i: 'bus', l: t('Bus'), b: bun }, { v: 'study', i: 'book', l: t('Child') }, { v: 'connect', i: 'chat', l: t('Connect'), b: msgs }, { v: 'fees', i: 'wallet', l: t('Fees') }]} tab=${tab} setTab=${setView}>
    ${['notifs', 'kids'].includes(view) && html`<button className="bk" onClick=${() => setView('home')}><${Icon} n="left" s=${16} />${t('Back')}</button>`}${V[view]}<//>`;
};
})();
