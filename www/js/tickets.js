/* SchoolSaathi: ticket-based complaint portal (shared by Parent, Teacher, Admin, Driver) */
(function () {
const SS = window.SS, html = SS.html, { useState } = React, t = SS.t, Icon = SS.Icon, { Btn, Badge, Card, Modal, Field, Avatar, Empty, Seg } = SS;
const TODAY = SS.TODAY;
SS.TSTAT = ['Open', 'In progress', 'On hold', 'Resolved', 'Closed'];
SS.TK = { Open: 'info', 'In progress': 'warn', 'On hold': 'vio', Resolved: 'ok', Closed: 'mute' };
SS.PRI = { Low: 'mute', Medium: 'info', High: 'warn', Urgent: 'bad' };
SS.TTYPES = ['Academic', 'Transport', 'Facilities', 'Fees', 'Safety', 'IT', 'Other'];
SS.ASSIGN = ['Ms. Kavita Rao', 'Admin office', 'Transport desk', 'Accounts', 'Academic coordinator', 'IT support', 'Principal'];
const KAV = 'Ms. Kavita Rao';
const fam = tk => tk.stu === SS.AARAV || tk.stu === SS.ANAYA;
const roleOf = name => name === KAV ? 'teacher' : 'admin';
const L = SS.L;

SS.newTicket = o => {
  const S = SS.S, n = { id: 'TKT-' + (1048 + S.tickets.filter(x => +x.id.slice(4) >= 1048).length), status: 'Open', d: TODAY, ...o, log: [{ d: TODAY, t: S.now, by: o.by.name, x: 'Ticket raised' }] };
  S.tickets.unshift(n);
  SS.notify({ to: [roleOf(n.to), 'admin'], title: L(`New ticket ${n.id}: ${n.title}`, `नया टिकट ${n.id}: ${n.title}`), body: L(`${n.type} · ${n.pri} priority · raised by ${n.by.name}`, `${n.type} · ${n.pri} · ${n.by.name}`), kind: 'alert', from: n.by.role });
  return n;
};
SS.updTicket = (tk, { status, to, note, by, role }) => {
  const S = SS.S, e = { d: TODAY, t: S.now, by, x: note || '' };
  if (to && to !== tk.to) { e.x = (e.x ? e.x + ' · ' : '') + 'Assigned to ' + to; tk.to = to; }
  if (status && status !== tk.status) { e.st = status; tk.status = status; }
  if (!e.x && !e.st) return;
  tk.log.push(e);
  const title = L(`${tk.id} ${e.st ? '→ ' + e.st : 'updated'}`, `${tk.id} ${e.st ? '→ ' + t(e.st) : 'अपडेट'}`), body = L(e.x || tk.title, e.x || tk.title);
  const to2 = [];
  if (tk.by.role === 'parent' && fam(tk) && role !== 'parent') SS.notify({ to: ['parent'], title, body, kind: e.st === 'Resolved' ? 'arrive' : 'info', child: tk.stu });
  if ((tk.by.role === 'teacher' || tk.to === KAV) && role !== 'teacher') to2.push('teacher');
  if (role !== 'admin') to2.push('admin');
  if (to2.length) SS.notify({ to: to2, title, body, kind: 'info', silent: true });
  SS.log(role, L(`${tk.id} ${e.st ? 'marked ' + e.st : 'updated'} by ${by}`, `${tk.id} ${e.st ? t(e.st) : 'अपडेट'} · ${by}`));
  SS.emit();
};
const age = tk => { const n = Math.round((new Date(TODAY) - new Date(tk.d)) / 864e5); return n === 0 ? t('today') : n === 1 ? t('yesterday') : n + ' ' + t('days ago'); };

function TicketCard({ tk, onOpen }) {
  return html`<button className="tkt" onClick=${onOpen}>
    <div className="row sp"><span className="tiny muted b">${tk.id} · ${t(tk.type)}</span><${Badge} k=${SS.TK[tk.status]} dot>${t(tk.status)}<//></div>
    <b>${tk.title}</b>
    <div className="row sp"><span className="tiny muted">${tk.by.name} · ${age(tk)}</span><span className="row" style=${{ gap: 4 }}><${Badge} k=${SS.PRI[tk.pri]}>${t(tk.pri)}<//><${Badge}>${tk.to}<//></span></div></button>`;
}

function TicketModal({ id, close, role, me }) {
  const S = SS.useS(), tk = S.tickets.find(x => x.id === id), [note, setNote] = useState(''), [st, setSt] = useState(null), [to, setTo] = useState(null);
  if (!tk) return null;
  const canResolve = role === 'admin' || (role === 'teacher' && S.perms['Resolve tickets'].teacher && (tk.to === KAV || tk.by.name === KAV));
  const owner = tk.by.name === me;
  const save = (status) => { SS.updTicket(tk, { status: status || st, to: role === 'admin' ? to : null, note: note.trim(), by: me, role }); setNote(''); setSt(null); setTo(null); };
  const s = tk.stu && SS.stu(tk.stu);
  return html`<${Modal} open=${true} onClose=${close} title=${tk.id} wide>
    <div className="row"><${Badge} k=${SS.TK[tk.status]} dot>${t(tk.status)}<//><${Badge} k=${SS.PRI[tk.pri]}>${t(tk.pri)} ${t('priority')}<//><${Badge} k="ind">${t(tk.type)}<//></div>
    <h3 style=${{ fontSize: 19 }}>${tk.title}</h3><p style=${{ margin: 0 }} className="small">${tk.desc}</p>
    <div className="g3 small">${[[t('Raised by'), tk.by.name], [t('Assigned to'), tk.to], [t('Student'), s ? s.name + ' · ' + s.sec : '–']].map(([a, b]) => html`<div key=${a} className="mini"><div className="tiny muted">${a}</div><b>${b}</b></div>`)}</div>
    <div><div className="tiny muted b" style=${{ marginBottom: 8 }}>${t('Activity')}</div><${SS.Timeline} items=${tk.log.map((l, i) => ({ title: (l.st ? t(l.st) + ' · ' : '') + (l.x || ''), sub: l.by, t: SS.dateLabel(l.d, S.lang) + ', ' + SS.fmt(l.t), k: l.st === 'Resolved' || l.st === 'Closed' ? 'done' : i === tk.log.length - 1 ? 'now' : 'done' }))} /></div>
    ${canResolve && tk.status !== 'Closed' && html`<div className="mini" style=${{ display: 'grid', gap: 10 }}>
      <div className="tiny muted b">${t('Update status')}</div>
      <div className="chips">${SS.TSTAT.map(x => html`<button key=${x} className=${'chip st-' + SS.TK[x] + ((st || tk.status) === x ? ' on' : '')} onClick=${() => setSt(x)}>${t(x)}</button>`)}</div>
      ${role === 'admin' && html`<${Field} label=${t('Assign to')}><select className="inp" value=${to || tk.to} onChange=${e => setTo(e.target.value)}>${SS.ASSIGN.map(a => html`<option key=${a}>${a}</option>`)}</select><//>`}
      <textarea className="inp" value=${note} onChange=${e => setNote(e.target.value)} placeholder=${t('Add a note for the person who raised it')} aria-label=${t('Note')}></textarea>
      <div className="row"><${Btn} kind="pri" icon="check" onClick=${() => save()} disabled=${!note.trim() && !(st && st !== tk.status) && !(to && to !== tk.to)}>${t('Save update')}<//>${tk.status !== 'Resolved' && html`<${Btn} kind="okb" onClick=${() => { if (!note.trim()) setNote(t('Issue resolved.')); SS.updTicket(tk, { status: 'Resolved', note: note.trim() || 'Issue resolved.', by: me, role }); setNote(''); }}>${t('Resolve')}<//>`}</div></div>`}
    ${!canResolve && owner && html`<div className="mini" style=${{ display: 'grid', gap: 10 }}><textarea className="inp" value=${note} onChange=${e => setNote(e.target.value)} placeholder=${t('Add a comment')} aria-label=${t('Comment')}></textarea>
      <div className="row"><${Btn} kind="pri" icon="send" disabled=${!note.trim()} onClick=${() => save(null)}>${t('Add comment')}<//>${tk.status === 'Resolved' && html`<${Btn} kind="okb" onClick=${() => SS.updTicket(tk, { status: 'Closed', note: 'Confirmed fixed. Thank you.', by: me, role })}>${t('Confirm & close')}<//><${Btn} onClick=${() => SS.updTicket(tk, { status: 'Open', note: 'Still not fixed. Reopening.', by: me, role })}>${t('Reopen')}<//>`}</div></div>`}
  <//>`;
}

function NewTicket({ close, role, me, kids }) {
  const S = SS.S, [f, setF] = useState({ type: role === 'driver' ? 'Transport' : 'Academic', pri: 'Medium', title: '', desc: '', stu: kids ? kids[0] : '', to: 'Admin office' });
  const route = () => { if (role !== 'parent') return f.to; if (f.type === 'Academic') { const s = SS.stu(f.stu); return s.sec === '7B' ? KAV : SS.tName(SS.classTeacher(s.sec).id); } return f.type === 'Transport' ? 'Transport desk' : f.type === 'Fees' ? 'Accounts' : 'Admin office'; };
  const go = () => { if (!f.title.trim()) return; SS.newTicket({ type: f.type, pri: f.pri, title: f.title.trim(), desc: f.desc.trim() || f.title.trim(), by: { role, name: me }, stu: f.stu || null, to: route() }); close(); };
  return html`<${Modal} open=${true} onClose=${close} title=${t('Raise a ticket')} foot=${html`<${Btn} onClick=${close}>${t('Cancel')}<//><${Btn} kind="pri" icon="send" onClick=${go} disabled=${!f.title.trim()}>${t('Submit ticket')}<//>`}>
    ${kids && html`<${Field} label=${t('For')}><div className="chips">${kids.map(k => html`<button key=${k} className=${'chip' + (f.stu === k ? ' on' : '')} onClick=${() => setF({ ...f, stu: k })}>${SS.stu(k).name.split(' ')[0]} · ${SS.stu(k).sec}</button>`)}</div><//>`}
    <div className="g2"><${Field} label=${t('Type')}><select className="inp" value=${f.type} onChange=${e => setF({ ...f, type: e.target.value })}>${SS.TTYPES.map(x => html`<option key=${x} value=${x}>${t(x)}</option>`)}</select><//>
    <${Field} label=${t('Priority')}><select className="inp" value=${f.pri} onChange=${e => setF({ ...f, pri: e.target.value })}>${Object.keys(SS.PRI).map(x => html`<option key=${x} value=${x}>${t(x)}</option>`)}</select><//></div>
    <${Field} label=${t('Subject')}><input className="inp" value=${f.title} onChange=${e => setF({ ...f, title: e.target.value })} placeholder=${t('For example: Bus 4 has no working fan')} /><//>
    <${Field} label=${t('Details')}><textarea className="inp" value=${f.desc} onChange=${e => setF({ ...f, desc: e.target.value })}></textarea><//>
    ${role === 'teacher' && html`<${Field} label=${t('Send to')}><select className="inp" value=${f.to} onChange=${e => setF({ ...f, to: e.target.value })}>${SS.ASSIGN.filter(a => a !== KAV).map(a => html`<option key=${a}>${a}</option>`)}</select><//>`}
    ${role === 'parent' && html`<p className="tiny muted" style=${{ margin: 0 }}>${t('Goes to')}: <b>${route()}</b>. ${t('You will be notified at every status change.')}</p>`}<//>`;
}

/* board: scope = parent | teacher | admin | driver */
SS.TicketBoard = ({ scope, me, kids, title }) => {
  const S = SS.useS(), [f, setF] = useState('Active'), [q, setQ] = useState(''), [open, setOpen] = useState(null), [nw, setNw] = useState(false);
  let all = S.tickets;
  if (scope === 'parent') all = all.filter(x => fam(x));
  if (scope === 'teacher') all = all.filter(x => x.to === KAV || x.by.name === KAV);
  if (scope === 'driver') all = all.filter(x => x.by.name === me || x.type === 'Transport' && x.to === 'Transport desk' && x.stu && SS.stu(x.stu).bus === 4);
  const cnt = s => all.filter(x => x.status === s).length;
  let list = f === 'All' ? all : f === 'Active' ? all.filter(x => x.status !== 'Resolved' && x.status !== 'Closed') : all.filter(x => x.status === f);
  if (q) list = list.filter(x => (x.id + x.title + x.by.name + x.to).toLowerCase().includes(q.toLowerCase()));
  const can = S.perms['Raise tickets'][scope];
  return html`<div className="tkhead">${['Open', 'In progress', 'On hold', 'Resolved'].map(s => html`<button key=${s} className=${'tks st-' + SS.TK[s] + (f === s ? ' on' : '')} onClick=${() => setF(f === s ? 'Active' : s)}><b>${cnt(s)}</b><span>${t(s)}</span></button>`)}</div>
    <div className="row" style=${{ flexWrap: 'nowrap' }}><div className="srch"><${Icon} n="search" s=${16} /><input value=${q} onChange=${e => setQ(e.target.value)} placeholder=${t('Search tickets')} aria-label=${t('Search tickets')} /></div>${can ? html`<${Btn} kind="pri" icon="plus" onClick=${() => setNw(true)}>${t('New')}<//>` : null}</div>
    <div className="chips">${['Active', 'All', ...SS.TSTAT].map(s => html`<button key=${s} className=${'chip' + (f === s ? ' on' : '')} onClick=${() => setF(s)}>${t(s)}</button>`)}</div>
    <div className="tkgrid">${list.length ? list.map(tk => html`<${TicketCard} key=${tk.id} tk=${tk} onOpen=${() => setOpen(tk.id)} />`) : html`<${Empty} icon="inbox" text=${t('No tickets here.')} />`}</div>
    ${open && html`<${TicketModal} id=${open} close=${() => setOpen(null)} role=${scope} me=${me} />`}
    ${nw && html`<${NewTicket} close=${() => setNw(false)} role=${scope} me=${me} kids=${kids} />`}`;
};
})();
