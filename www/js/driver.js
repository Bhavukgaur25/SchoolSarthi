/* SchoolSaathi: Transport Driver app (Mahesh Meena, Bus 4) — one screen */
(function () {
const SS = window.SS, html = SS.html, { useState } = React, t = SS.t, tx = SS.tx, Icon = SS.Icon, { Btn, Badge, Card, Avatar, Seg } = SS;
const BUS = 4;

function Action() {
  const S = SS.useS(), b = SS.B(BUS), d = SS.D(BUS), w = SS.wps(b), kids = SS.kidsOn(b), j = S.j, st = SS.status(b);
  const atStop = kids.filter(s => j[s.id].st === 'atStop'), atDrop = kids.filter(s => j[s.id].st === 'atStopPM');
  const onb = kids.filter(s => ['onbus', 'onbusPM'].includes(j[s.id].st)).length, next = b.idx + 1 < w.length ? w[b.idx + 1] : null;
  if (b.state === 'idle') return html`<div className="hero dv"><div className="lbl">${t('Morning trip')} · ${kids.length} ${t('students')}</div><div className="big">${t('Departs')} ${SS.fmt(d.amStart)}</div><div className="lbl">${t('First stop')}: ${d.stops[0].n}</div></div>
    ${b.started ? html`<div className="note ok">${t('Checked in. The trip begins at the scheduled time.')}</div>` : html`<${Btn} kind="drv" className="btn drv big" icon="play" onClick=${() => SS.attStart()}>${t('Start morning trip')}<//>`}`;
  if (atStop.length) return html`<div className="hero dv"><div className="lbl">${t('Pickup at')}</div><div className="big" style=${{ fontSize: 28 }}>${d.stops[SS.stu(atStop[0].id).stop].n}</div><div className="lbl">${atStop.length} ${t('students to board')}</div></div>
    <${Card} title=${t('Confirm pickup')} icon="check"><div className="list">${atStop.map(s => html`<div className="li" key=${s.id}><${Avatar} name=${s.name} s=${36} /><div className="tx"><b>${s.name}</b><small>${t('Class')} ${s.sec}</small></div><button className="btn sm okb" onClick=${() => SS.confirmBoard([s.id], true)}><${Icon} n="check" s=${15} />${t('Picked up')}</button><button className="btn sm" onClick=${() => SS.markNoShow(s.id)}>${t('Not here')}</button></div>`)}</div>
    <div style=${{ marginTop: 10 }}><${Btn} className="btn okb big" icon="check" onClick=${() => SS.confirmBoard(atStop.map(s => s.id), true)}>${t('All picked up')} (${atStop.length})<//></div><//>`;
  if (atDrop.length) return html`<div className="hero dv"><div className="lbl">${t('Drop-off stop')}</div><div className="big" style=${{ fontSize: 28 }}>${d.stops[SS.stu(atDrop[0].id).stop].n}</div><div className="lbl">${t('Hand each child only to an authorised guardian')}</div></div>
    ${atDrop.map(s => { const demo = s.id === SS.AARAV || s.id === SS.ANAYA; return html`<${Card} key=${s.id}><div className="row" style=${{ marginBottom: 10 }}><${Avatar} name=${s.name} s=${36} /><div><b>${s.name}</b><div className="tiny muted">${t('Class')} ${s.sec}</div></div></div>
      <div className="tiny muted" style=${{ marginBottom: 6 }}>${t('Who is receiving the child?')}</div>
      <div style=${{ display: 'grid', gap: 6 }}>${(demo ? SS.GUARD : [{ n: s.mother, r: SS.L('Mother', 'माँ') }, { n: s.father, r: SS.L('Father', 'पिता') }]).map((g, i) => html`<button key=${i} className="btn okb" style=${{ justifyContent: 'flex-start' }} onClick=${() => SS.confirmDrop(s.id, i, true)}><${Icon} n="shield" s=${16} />${g.n} · ${tx(g.r)}</button>`)}
        <button className="btn danger" onClick=${() => SS.confirmDrop(s.id, null, true)}><${Icon} n="alert" s=${16} />${t('No authorised person. Keep child on bus')}</button></div><//>`; })}`;
  if (b.state === 'atSchool' && b.pend && b.pend.k === 'school') return html`<div className="hero dv"><div className="lbl">${t('Arrived at school')}</div><div className="big">${onb} ${t('students')}</div><div className="lbl">${t('Count the children as they get off')}</div></div><${Btn} className="btn drv big" icon="check" onClick=${() => SS.confirmSchool()}>${t('Confirm school arrival')}<//>`;
  if (b.state === 'atSchool') return html`<div className="hero dv"><div className="lbl">${t('Morning trip complete')}</div><div className="big">${t('Return at')} ${SS.fmt(d.pmStart)}</div><div className="lbl">${kids.filter(s => j[s.id].st === 'school').length} ${t('students at school')}</div></div>
    <${Btn} className="btn drv big" icon="play" disabled=${S.now < SS.hm(13, 50)} onClick=${() => SS.attReturn()}>${t('Start return journey')}<//>${S.now < SS.hm(13, 50) && html`<p className="tiny muted" style=${{ margin: 0, textAlign: 'center' }}>${t('Available from 1:50 PM. Use “Jump to: Afternoon drop” in the demo clock.')}</p>`}`;
  if (b.state === 'done') return html`<div className="hero dv"><div className="lbl">${t('All trips done for today')}</div><div className="big">${t('Thank you, Mahesh')}</div><div className="lbl">${kids.filter(s => j[s.id].st === 'home2').length} ${t('children handed over safely')}</div></div>`;
  return html`<div className="hero dv"><div className="row sp"><span className="lbl">${b.trip === 'am' ? t('Next pickup') : t('Next drop-off')}</span><${Badge} k=${st.k === 'bad' ? 'bad' : st.k === 'ok' ? 'ok' : ''}>${tx(st.t)}<//></div><div className="big" style=${{ fontSize: 28 }}>${next ? (next.k >= 0 ? d.stops[next.k].n : t('School')) : ''}</div><div className="lbl">${t('ETA')} ${next ? SS.fmt(SS.eta(b, b.idx + 1)) : ''} · ${onb} ${t('on board')} · ${SS.speed(b)} km/h</div></div>`;
}

function Gps() {
  const S = SS.useS();
  return html`<div className=${'gps' + (S.gps ? ' on' : '')}><span className="gi"><${Icon} n="pin" s=${20} /></span><div className="tx"><b>${S.gps ? t('GPS sharing on') : t('GPS sharing off')}</b><small>${S.gps ? t('Parents and the school can see Bus 4 live') : t('Turn on so parents can track the bus')}</small></div><${SS.Switch} on=${S.gps} set=${SS.setGps} /></div>`;
}

function Stops() {
  const S = SS.useS(), b = SS.B(BUS), d = SS.D(BUS), w = SS.wps(b), [open, setOpen] = useState(null);
  return html`<${Card} title=${b.trip === 'am' ? t('Pickup route') : t('Drop-off route')} sub=${SS.kidsOn(b).length + ' ' + t('students') + ' · ' + d.km + ' km'} icon="route" pad=${false}><div style=${{ padding: '4px 16px 12px' }}>
    ${w.map((p, i) => { const done = i <= b.idx, cur = i === b.idx + 1 && b.state === 'run', ks = p.k >= 0 ? SS.kidsOn(b, p.k) : []; return html`<div key=${i} className=${'stp' + (done ? ' done' : '') + (cur ? ' cur' : '')}>
      <button className="stph" onClick=${() => setOpen(open === i ? null : i)} disabled=${!ks.length}><i></i><span className="tx"><b>${p.k >= 0 ? d.stops[p.k].n : t('School')}</b><small>${ks.length ? ks.length + ' ' + t('students') : ''}</small></span><time>${SS.fmt(done ? p.t + b.delay : SS.eta(b, i))}</time>${ks.length ? html`<${Icon} n=${open === i ? 'down' : 'right'} s=${15} />` : null}</button>
      ${open === i && html`<div className="stpk">${ks.map(s => { const st = S.j[s.id].st; return html`<div key=${s.id} className="row sp small"><span>${s.name} · ${s.sec}</span><${Badge} k=${st === 'absent' ? 'mute' : st === 'home2' || st === 'school' ? 'ok' : st.startsWith('onbus') ? 'ind' : ''}>${t(SS.JL[st])}<//></div>`; })}</div>`}</div>`; })}</div><//>`;
}

function Report() {
  const S = SS.useS(), b = SS.B(BUS), [msg, setMsg] = useState('');
  const delay = (m, en, hi) => { SS.reportDelay(BUS, m, SS.L(en, hi), 'driver'); SS.notify({ to: ['admin'], title: SS.L('Bus 4 driver reported: ' + en, 'बस 4 चालक: ' + hi), body: SS.L('Estimated +' + m + ' min', 'लगभग +' + m + ' मिनट'), kind: 'delay' }); setMsg(t('Sent. Parents, the class teacher and the school will see the new times.')); SS.emit(); };
  return html`<${Card} title=${t('Report a delay')} sub=${t('One tap. Parents get the new time automatically.')} icon="clock"><div className="g2">
      ${[[8, 'Heavy traffic', 'भारी ट्रैफ़िक'], [12, 'Road closed, detour', 'सड़क बंद, दूसरा रास्ता'], [20, 'Bus breakdown', 'बस ख़राब'], [5, 'Waiting for a child', 'बच्चे का इंतज़ार']].map(([m, en, hi], i) => html`<button key=${en} className=${'tile c' + i} disabled=${b.state === 'done' || b.state === 'idle'} onClick=${() => delay(m, en, hi)}><span className="ti"><${Icon} n="clock" s=${18} /></span><span><b>${t(en)}</b><small>+${m} min</small></span></button>`)}</div>
      <div className="row" style=${{ marginTop: 8, flexWrap: 'nowrap' }}><${Btn} icon="play" onClick=${() => { SS.clearDelay(BUS); setMsg(t('Marked as moving again.')); }} style=${{ flex: 1 }}>${t('Moving again')}<//><${Btn} kind="danger" icon="siren" onClick=${() => { SS.reportIncident(BUS, 'Emergency', 'High', 'SOS from driver', 'Mahesh Meena'); setMsg(t('SOS sent. The school is calling you now.')); }} style=${{ flex: 1 }}>SOS<//></div>
      ${msg && html`<p className="small b" style=${{ color: 'var(--ok)', margin: '8px 0 0' }}>${msg}</p>`}<//>`;
}

SS.Driver = () => {
  const S = SS.useS();
  return html`<${SS.PhoneApp} title=${t('Bus 4 · Mahesh Meena')} sub=${'RJ14 PB 4211 · ' + t('Route') + ': Jagatpura → ' + t('School')} right=${html`<${SS.Seg} small opts=${[{ v: 'en', l: 'EN' }, { v: 'hi', l: 'हिं' }]} v=${S.lang} on=${SS.setLang} />`} accent="drv">
    <${Gps} /><${Action} />
    <div className="mini" style=${{ padding: 0, overflow: 'hidden' }}><${SS.FleetMap} focus=${BUS} zoom=${BUS} labels="focus" /></div>
    <${Stops} /><${Report} />
    <${Card} title=${t('Contacts')} icon="phone"><div className="list small">${[['Rakesh Choudhary', t('Transport desk'), '+91 141 400 2210'], [t('School office'), '', '+91 141 400 2200']].map(([n, r, p]) => html`<div className="li" key=${n}><div className="tx"><b>${n}</b><small>${r}</small></div><span className="b">${p}</span></div>`)}</div><p className="tiny muted" style=${{ margin: '6px 0 0' }}>${t('Demo numbers')}</p><//><//>`;
};
})();
