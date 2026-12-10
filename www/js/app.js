/* SchoolSaathi app shell: top bar, role switcher, demo clock, phone frame, live sync */
(function () {
const SS = window.SS, html = SS.html, { useState, useEffect, useRef } = React, t = SS.t, Icon = SS.Icon;

const ROLES = [
  { v: 'parent', l: 'Parent', i: 'home', who: 'Neha Sharma', sub: 'Mother of Aarav (7B) and Anaya (3A)', id: '90010 41207', pw: 'OTP 1234', c: 'par', d: 'Bus alerts, attendance, results, homework, teacher connect and fees' },
  { v: 'teacher', l: 'Teacher', i: 'book', who: 'Ms. Kavita Rao', sub: 'Science · Class teacher, 7B', id: 'kavita.rao@sunrise.edu', pw: 'demo123', c: 'tch', d: 'Attendance, homework, marks, parent messages and complaint tickets' },
  { v: 'driver', l: 'Transport Driver', i: 'bus', who: 'Mahesh Meena', sub: 'Driver, Bus 4 · RJ14 PB 4211', id: 'RJ14PB4211', pw: 'PIN 4211', c: 'drv', d: 'Today’s route, pickups and drop-offs, GPS sharing and delay reports' },
  { v: 'admin', l: 'Admin', i: 'grad', who: 'Dr. Meenakshi Rathore', sub: 'Principal · Admin', id: 'principal@sunrise.edu', pw: 'admin123', c: 'adm', d: 'Full control: students, staff, transport fleet, fees, tickets and settings' }];
SS.ROLES = ROLES;
const RI = { parent: 'home', teacher: 'book', admin: 'grad', driver: 'bus', system: 'spark' };
SS.RI = RI;

const STEPS = {
  parent: ['Press play. At 7:05 Bus 4 hits traffic near Jagatpura and you get a new pickup time.', 'Sign in as the Driver and confirm Aarav’s pickup. The confirmation lands here instantly.', 'Open Connect → Tickets and raise a complaint. Then sign in as the Teacher or Admin to resolve it.', 'Open Child to see attendance, results, homework and the exam schedule.', 'Pay the Q3 fee (demo) and see the Admin’s collection figure move.'],
  teacher: ['Mark today’s 7B attendance. Aarav is flagged if his bus is running late.', 'Open Tickets. Move a parent complaint to In progress, then Resolved. The parent is told at each step.', 'Raise your own ticket to the admin office, for example a broken projector.', 'Publish homework. It appears instantly for the parent.', 'Enter Science class-test marks and publish. The parent’s results update.'],
  driver: ['Turn on GPS sharing so parents can track the bus.', 'Tap Start morning trip, or press play and let it start on time.', 'At Malviya Nagar Sec. 7, confirm Aarav and Anaya are picked up.', 'Report a traffic delay. Parents, the teacher and the admin are informed.', 'Jump to “Afternoon drop”, start the return trip and hand each child to an authorised guardian.']
};
const INTRO = {
  parent: ['Know where your child is, all day', 'Bus alerts, attendance, results, homework, teacher connect and fees, in English or Hindi.'],
  teacher: ['Less paperwork, more teaching', 'Attendance in seconds, homework that reaches every family, and a ticket desk for parent complaints.'],
  driver: ['One screen for the whole route', 'GPS sharing, pickups, drop-offs and delay reports. Every tap updates parents and the school.']
};

function Clock() {
  const S = SS.useS(), [open, setOpen] = useState(false);
  const pre = [['Morning pickup', SS.hm(6, 55)], ['School hours', SS.hm(9, 35)], ['Afternoon drop', SS.hm(13, 58)], ['End of day', SS.hm(15, 10)]];
  return html`<div className="clock" role="group" aria-label=${t('Demo clock')}>
    <div className="tm"><small>${t('Demo time')} · ${t('Wed, 9 Dec')}</small>${SS.fmt(S.now)}</div>
    <button onClick=${() => { S.playing = !S.playing; SS.emit(); }} aria-label=${S.playing ? t('Pause') : t('Play')}><${Icon} n=${S.playing ? 'pause' : 'play'} s=${15} /></button>
    <select value=${S.speed} onChange=${e => { S.speed = +e.target.value; SS.emit(); }} aria-label=${t('Speed')}>
      ${[[.25, '1×'], [.5, '2×'], [1.5, '6×'], [4, '16×']].map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</select>
    <select value="" onChange=${e => { if (e.target.value) { SS.jump(+e.target.value); } }} aria-label=${t('Jump to')}>
      <option value="">${t('Jump to')}…</option>${pre.map(([l, v]) => html`<option key=${v} value=${v}>${t(l)} · ${SS.fmt(v)}</option>`)}</select>
  </div>`;
}

function Bell() {
  const S = SS.useS(), [open, setOpen] = useState(false), ref = useRef();
  useEffect(() => { if (!open) return; const f = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [open]);
  const n = SS.unread(S.role);
  return html`<div style=${{ position: 'relative' }} ref=${ref}><button className="ib" aria-label=${t('Notifications')} onClick=${() => { setOpen(!open); }}><${Icon} n="bell" />${n > 0 && html`<span className="dotn">${n > 9 ? '9+' : n}</span>`}</button>
    ${open && html`<div className="pop"><h4>${t('Notifications')}<button className="btn ghost sm" onClick=${() => SS.markRead(S.role)}>${t('Mark all read')}</button></h4><${SS.NotifList} role=${S.role} /></div>`}</div>`;
}

function Top() {
  const S = SS.useS(), r = ROLES.find(x => x.v === S.role), [m, setM] = useState(false);
  useEffect(() => { if (m !== 'sheet') return; const f = e => e.key === 'Escape' && setM(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [m]);
  return html`<header className="top"><div className="topin">
    <div className="brand">${SS.Logo(34)}<div><b>SchoolSaathi</b><small>Sunrise International School, Jaipur</small></div></div>
    <button className="mdemo" onClick=${() => setM('sheet')} aria-label=${t('Demo controls')}><${Icon} n=${S.playing ? 'pause' : 'play'} s=${13} />${SS.fmt(S.now)}${SS.unread(S.role) ? html`<span className="nb">${SS.unread(S.role)}</span>` : null}</button>
    <div className="tools"><${Clock} />
      <div className="lang" role="group" aria-label="Language"><button className=${S.lang === 'en' ? 'on' : ''} onClick=${() => SS.setLang('en')}>EN</button><button className=${S.lang === 'hi' ? 'on' : ''} onClick=${() => SS.setLang('hi')} lang="hi">हिं</button></div>
      <${Bell} /><button className="ib" title=${t('Restart demo')} aria-label=${t('Restart demo')} onClick=${() => SS.reset()}><${Icon} n="reset" s=${17} /></button>
      <div style=${{ position: 'relative' }} className="dsk"><button className=${'uchip ' + r.c} onClick=${() => setM(m === true ? false : true)} aria-label=${t('Account')}><${SS.Avatar} name=${r.who} s=${28} /><span><b>${r.who}</b><small>${t(r.l)}</small></span><${Icon} n="down" s=${14} /></button>
        ${m === true && html`<div className="pop" style=${{ width: 260 }}><div className="tiny muted b" style=${{ padding: '4px 8px 6px' }}>${t('Switch demo account')}</div>${ROLES.map(x => html`<button key=${x.v} className="menu-i" onClick=${() => { setM(false); location.hash = x.v; }}><span className=${'rdot ' + x.c}><${Icon} n=${x.i} s=${15} /></span>${t(x.l)}${SS.unread(x.v) && x.v !== S.role ? html`<span className="nb">${SS.unread(x.v)}</span>` : null}</button>`)}<button className="menu-i" onClick=${() => { setM(false); location.hash = ''; }}><span className="rdot"><${Icon} n="door" s=${15} /></span>${t('Log out')}</button></div>`}</div></div>
  </div>${m === 'sheet' && ReactDOM.createPortal(html`<div className="mov sheetov" onClick=${e => e.target === e.currentTarget && setM(false)}><div className="sheet" role="dialog" aria-label=${t('Demo controls')}>
    <div className="grab"></div><div className="row sp"><h3>${t('Demo controls')}</h3><button className="ib" onClick=${() => setM(false)} aria-label=${t('Close')}><${Icon} n="x" /></button></div>
    <${Clock} />
    <div className="row sp"><span className="b small">${t('Language')}</span><div className="lang" role="group" aria-label="Language"><button className=${S.lang === 'en' ? 'on' : ''} onClick=${() => SS.setLang('en')}>English</button><button className=${S.lang === 'hi' ? 'on' : ''} onClick=${() => SS.setLang('hi')} lang="hi">हिन्दी</button></div></div>
    <div className="tiny muted b">${t('Switch demo account')}</div>
    <div className="g2">${ROLES.map(x => html`<button key=${x.v} className=${'menu-i' + (x.v === S.role ? ' cur' : '')} onClick=${() => { setM(false); location.hash = x.v; }}><span className=${'rdot ' + x.c}><${Icon} n=${x.i} s=${15} /></span>${t(x.l)}${SS.unread(x.v) && x.v !== S.role ? html`<span className="nb">${SS.unread(x.v)}</span>` : null}</button>`)}</div>
    <div className="row"><${SS.Btn} icon="reset" onClick=${() => { SS.reset(); setM(false); }}>${t('Restart demo')}<//><${SS.Btn} icon="door" onClick=${() => { setM(false); location.hash = ''; }}>${t('Log out')}<//></div>
    ${S.role === 'admin' && html`<div className="tiny muted b">${t('Notifications')}</div><${SS.NotifList} role="admin" max=${8} />`}
  </div></div>`, document.body)}</header>`;
}
SS.Logo = s => html`<svg width=${s} height=${s} viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f6bff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="34" height="34" rx="10" fill="url(#lg1)"/><path d="M7 22a10 10 0 0 1 20 0" fill="none" stroke="#fde68a" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="22" r="4.2" fill="#fbbf24"/><path d="M6 26h22" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;

function Login() {
  const S = SS.useS(), [sel, setSel] = useState(null), [busy, setBusy] = useState(false), r = sel && ROLES.find(x => x.v === sel), locked = r && S.locked && S.locked[r.v];
  const go = e => { e.preventDefault(); if (locked) return; setBusy(true); setTimeout(() => { location.hash = sel; setBusy(false); }, 450); };
  return html`<div className="login"><div className="lg-hero">
      <div className="row" style=${{ gap: 12 }}>${SS.Logo(44)}<div><b style=${{ fontSize: 22, fontFamily: 'Inter Tight' }}>SchoolSaathi</b><div className="small">Sunrise International School, Jaipur</div></div></div>
      <h1>${t('Every Child. Every Journey. Every School Day. Connected.')}</h1>
      <p>${t('One app for parents, teachers, drivers and the school office. Live school bus tracking, attendance, results, fees and complaint tickets.')}</p>
      <div className="lg-art" aria-hidden="true">${SS.LoginArt()}</div>
      <div className="lang" role="group" aria-label="Language" style=${{ alignSelf: 'flex-start' }}><button className=${S.lang === 'en' ? 'on' : ''} onClick=${() => SS.setLang('en')}>English</button><button className=${S.lang === 'hi' ? 'on' : ''} onClick=${() => SS.setLang('hi')} lang="hi">हिन्दी</button></div></div>
    <div className="lg-card">${!r ? html`<h2>${t('Sign in')}</h2><p className="muted" style=${{ margin: '4px 0 18px' }}>${t('Choose who you are. Demo accounts are filled in for you.')}</p>
      <div className="lg-roles">${ROLES.map(x => html`<button key=${x.v} className=${'lg-role ' + x.c} onClick=${() => setSel(x.v)}><span className=${'ri2 ' + x.c}><${Icon} n=${x.i} s=${24} /></span><span className="tx"><b>${t(x.l)}</b><small>${t(x.d)}</small></span><${Icon} n="right" s=${18} /></button>`)}</div>`
      : html`<button className="bk" onClick=${() => setSel(null)}><${Icon} n="left" s=${16} />${t('All accounts')}</button>
      <div className="row" style=${{ gap: 12, margin: '6px 0 16px' }}><span className=${'ri2 big ' + r.c}><${Icon} n=${r.i} s=${26} /></span><div><h2>${t(r.l)}</h2><div className="small muted">${r.who} · ${t(r.sub)}</div></div></div>
      <form onSubmit=${go} style=${{ display: 'grid', gap: 12 }}>
        <${SS.Field} label=${r.v === 'parent' ? t('Mobile number') : r.v === 'driver' ? t('Bus number') : t('Email')}><input className="inp" value=${r.id} readOnly /><//>
        <${SS.Field} label=${r.v === 'parent' ? t('One-time password') : r.v === 'driver' ? t('PIN') : t('Password')}><input className="inp" type="password" value=${r.pw} readOnly /><//>
        ${locked ? html`<div className="note bad">${t('This account has been disabled by the admin.')}</div>` : null}
        <button className=${'btn big ' + r.c} type="submit" disabled=${busy || locked}>${busy ? t('Signing in…') : t('Sign in')}</button>
        <p className="tiny muted" style=${{ margin: 0, textAlign: 'center' }}>${t('Demo login with sample data. No real accounts or passwords.')}</p></form>`}</div></div>`;
}
SS.LoginArt = () => html`<svg viewBox="0 0 420 170" width="100%" role="img"><rect x="0" y="120" width="420" height="50" rx="12" fill="#eef2ff"/><path d="M0 140 H420" stroke="#c7d2fe" stroke-width="3" stroke-dasharray="18 14"/>
  <g transform="translate(40 52)"><rect width="190" height="82" rx="16" fill="#facc15"/><rect x="0" y="56" width="190" height="10" fill="#1f2937" opacity=".85"/><rect x="14" y="14" width="34" height="28" rx="6" fill="#e0f2fe"/><rect x="56" y="14" width="34" height="28" rx="6" fill="#e0f2fe"/><rect x="98" y="14" width="34" height="28" rx="6" fill="#e0f2fe"/><rect x="146" y="14" width="34" height="40" rx="6" fill="#bae6fd"/><text x="70" y="52" font-family="Inter" font-weight="800" font-size="11" fill="#1f2937">SCHOOL BUS</text><circle cx="42" cy="84" r="15" fill="#1f2937"/><circle cx="42" cy="84" r="6" fill="#e5e7eb"/><circle cx="150" cy="84" r="15" fill="#1f2937"/><circle cx="150" cy="84" r="6" fill="#e5e7eb"/></g>
  <g transform="translate(290 34)"><path d="M30 0a26 26 0 0 1 26 26c0 20-26 46-26 46S4 46 4 26A26 26 0 0 1 30 0z" fill="#4f6bff"/><circle cx="30" cy="26" r="10" fill="#fff"/></g>
  <g transform="translate(350 80)"><rect width="56" height="56" rx="14" fill="#10b981"/><path d="M16 29l9 9 16-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
  <circle cx="270" cy="22" r="6" fill="#f472b6"/><circle cx="20" cy="30" r="5" fill="#a78bfa"/><circle cx="392" cy="40" r="4" fill="#fb923c"/></svg>`;

SS.setLang = l => { SS.S.lang = l; document.documentElement.lang = l; document.body.classList.toggle('hi', l === 'hi'); try { localStorage.setItem('ss-lang', l); } catch (e) {} SS.emit(); };

/* phone frame used by Parent, Teacher, Attendant, Student */
SS.PhoneApp = ({ title, sub, right, tabs, tab, setTab, children, top, accent = '' }) => html`<div className=${'phone ' + accent}>
  <div className="ph-top"><div className="r1"><div><h2>${title}</h2>${sub && html`<p>${sub}</p>`}</div>${right}</div>${top}</div>
  <div className="ph-body" key=${tab}>${children}</div>
  ${tabs && html`<nav className="ph-nav">${tabs.map(x => html`<button key=${x.v} className=${tab === x.v ? 'on' : ''} onClick=${() => setTab(x.v)} aria-current=${tab === x.v ? 'page' : null}><${Icon} n=${x.i} s=${21} /><span>${x.l}</span>${x.b ? html`<span className="nb">${x.b}</span>` : null}</button>`)}</nav>`}
</div>`;

SS.LiveFeed = ({ max = 40 }) => { const S = SS.useS(); return S.events.length ? html`<ul className="feed">${S.events.slice(0, max).map(e => html`<li key=${e.id}><time>${SS.fmt(e.t)}</time><span className="ri" title=${e.role}><${Icon} n=${RI[e.role] || 'spark'} s=${14} /></span><span>${SS.tx(e.text)}</span></li>`)}</ul>` : html`<${SS.Empty} icon="spark" text=${t('Activity from every role shows up here. Press play or take an action.')} />`; };

function Aside({ role }) {
  const r = ROLES.find(x => x.v === role);
  return html`<div className="aside">
    <div className="intro"><${SS.Badge} k="ind">${t('Live demo')} · ${t(r.l)}<//><h1 style=${{ marginTop: 10 }}>${t(INTRO[role][0])}</h1><p>${t(INTRO[role][1])}</p></div>
    <div className="mini"><div className="who"><${SS.Avatar} name=${r.who} s=${40} /><div><b>${r.who}</b><small>${t(r.sub)}</small></div></div>
      <h4>${t('Try this')}</h4><ol className="steps">${STEPS[role].map((s, i) => html`<li key=${i}><span>${t(s)}</span></li>`)}</ol></div>
    <div className="mini"><h4><span>${t('Live across SchoolSaathi')}</span><${SS.Badge} k="ok" dot>${t('Synced')}<//></h4><p className="muted small" style=${{ margin: '0 0 8px' }}>${t('Every role shares one live state. Actions taken anywhere appear here.')}</p><${SS.LiveFeed} /></div>
  </div>`;
}

function App() {
  const S = SS.useS();
  useEffect(() => {
    const route = () => { const h = location.hash.slice(1); SS.S.role = ROLES.some(r => r.v === h) ? h : null; SS.S.toasts = []; SS.emit(); window.scrollTo(0, 0); };
    route(); addEventListener('hashchange', route); return () => removeEventListener('hashchange', route);
  }, []);
  useEffect(() => { const el = document.querySelector('.top'); if (!el) { document.documentElement.style.setProperty('--hh', '0px'); return; } const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--hh', el.offsetHeight + 'px')); ro.observe(el); return () => ro.disconnect(); }, [S.role]);
  if (!S.role || (S.locked && S.locked[S.role])) return html`<${Login} />`;
  const R = { parent: SS.Parent, teacher: SS.Teacher, admin: SS.Admin, driver: SS.Driver }[S.role];
  const phone = S.role !== 'admin';
  return html`<${Top} />${phone ? html`<div className="stage"><${R} key=${S.role} /><${Aside} role=${S.role} /></div>` : html`<${R} key=${S.role} />`}<${SS.Toasts} />`;
}

/* loop */
let last = performance.now(), acc = 0;
function loop(now) {
  const dt = Math.min(.25, (now - last) / 1000); last = now;
  const S = SS.S;
  if (S.playing && S.role) { let m = dt * S.speed; while (m > 0) { const d = Math.min(.25, m); SS.step(d); m -= d; } acc += dt; if (acc > .2) { acc = 0; SS.emit(); } }
  requestAnimationFrame(loop);
}
document.documentElement.lang = SS.S.lang; document.body.classList.toggle('hi', SS.S.lang === 'hi');
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
requestAnimationFrame(loop);
})();
