/* SchoolSaathi core: seeded demo data, shared store, transport simulation */
(function () {
const SS = window.SS = window.SS || {};

/* ---------- seeded random ---------- */
let seed = 20261209;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
SS.rnd = rnd; SS.pick = pick; SS.ri = ri; SS.clamp = clamp;

/* ---------- helpers ---------- */
const hm = (h, m) => h * 60 + m; SS.hm = hm;
SS.fmt = m => { m = Math.round(m); let h = Math.floor(m / 60), mm = ((m % 60) + 60) % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + String(mm).padStart(2, '0') + ' ' + ap; };
SS.inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const TODAY = '2026-12-09'; SS.TODAY = TODAY;
SS.dateLabel = (d, lang) => { const x = new Date(d + 'T00:00:00'); return x.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }); };
SS.dayName = (d, lang) => new Date(d + 'T00:00:00').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short' });
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
SS.addDays = addDays;
const L = (en, hi) => ({ en, hi: hi || en }); SS.L = L;

/* ---------- names ---------- */
const BOYS = ['Vivaan','Aditya','Arjun','Reyansh','Kabir','Ishaan','Krish','Dhruv','Ayaan','Vihaan','Rudra','Shaurya','Atharv','Yash','Parth','Harsh','Laksh','Pranav','Rohan','Kunal','Dev','Nikhil','Tanmay','Aryan','Manan','Rehan','Zaid','Sahil','Veer','Anirudh','Om','Hardik','Jai','Mohit','Aarush'];
const GIRLS = ['Diya','Saanvi','Aadhya','Myra','Kiara','Ira','Pari','Riya','Navya','Avni','Ishita','Tanvi','Khushi','Siya','Prisha','Meera','Aarohi','Kavya','Nidhi','Pooja','Simran','Ananya','Sneha','Trisha','Zoya','Mahira','Bhavya','Jiya','Radhika','Vanshika','Muskan','Lavanya','Charvi','Tara','Aditi'];
const SUR = ['Sharma','Agarwal','Jain','Meena','Choudhary','Rathore','Shekhawat','Gupta','Khandelwal','Saini','Verma','Singh','Joshi','Mathur','Bhatt','Kumawat','Gurjar','Khan','Mehta','Sethi','Bansal','Goyal','Mittal','Purohit','Rajawat','Soni','Yadav','Ansari','Kanwar','Tak'];
const FM = ['Rajesh','Sunil','Manoj','Vikram','Anil','Sanjay','Rakesh','Deepak','Amit','Ashok','Mahendra','Naveen','Pankaj','Rahul','Imran','Gaurav','Hemant','Lalit'];
const FF = ['Neha','Priya','Sunita','Kavita','Anjali','Pooja','Rekha','Seema','Shalini','Ritu','Nazia','Swati','Monika','Deepika','Kiran','Usha'];
const phone = () => '+91 90010 ' + String(ri(10000, 99999));

/* ---------- classes & subjects ---------- */
const SUBJ = c => c <= 5 ? ['English','Hindi','Maths','EVS','Computer','Art']
  : c <= 8 ? ['English','Hindi','Maths','Science','Social Science','Sanskrit','Computer']
  : c <= 10 ? ['English','Hindi','Maths','Science','Social Science','Computer']
  : ['English','Physics','Chemistry','Maths','Biology','Computer Science'];
SS.SUBJ = SUBJ;
const SECTIONS = []; for (let c = 1; c <= 12; c++) for (const s of ['A', 'B']) SECTIONS.push(c + s);
SS.SECTIONS = SECTIONS;
const clsOf = sec => parseInt(sec, 10);
SS.clsOf = clsOf;

/* ---------- teachers ---------- */
const TN = ['Kavita Rao','Pooja Saxena','Anil Mathur','Ritu Bhatnagar','Suresh Kumawat','Neelam Joshi','Imran Qureshi','Shalini Gupta','Vivek Sharma','Deepa Rathore','Harish Meena','Anjali Verma','Manoj Saini','Rekha Agarwal','Farah Khan','Gopal Sharma','Sunita Chauhan','Ramesh Jangid','Priyanka Sethi','Ajay Singh','Meenu Kanwar','Lokesh Purohit','Swati Bansal','Naresh Yadav','Jyoti Mehta','Arvind Tak','Sarita Choudhary','Hemant Soni','Bhavna Khandelwal','Dinesh Gurjar'];
const TS = ['Science','EVS','Maths','English','Hindi','Social Science','Maths','English','Physics','Chemistry','Hindi','Computer','Sanskrit','Biology','Maths','English','Science','Art','Social Science','Hindi','EVS','Physical Education','English','Maths','Computer Science','Science','Music','Hindi','Maths','Physics'];
const female = n => /a$|i$|Farah|Rekha|Sunita|Jyoti|Meenu|Neelam|Ritu/.test(n.split(' ')[0]);
const teachers = TN.map((n, i) => ({ id: 't' + i, name: n, title: female(n) ? 'Ms.' : 'Mr.', subject: TS[i], exp: ri(3, 24), phone: phone(), classTeacherOf: null, load: ri(22, 32), rating: +(3.8 + rnd() * 1.1).toFixed(1), joined: 2026 - ri(1, 18) }));
const ctOrder = SECTIONS.filter(s => s !== '7B' && s !== '3A');
teachers[0].classTeacherOf = '7B'; teachers[1].classTeacherOf = '3A';
ctOrder.forEach((s, i) => teachers[i + 2].classTeacherOf = s);
SS.teachers = teachers;
SS.tName = id => { const t = teachers.find(x => x.id === id); return t ? t.title + ' ' + t.name : ''; };
SS.classTeacher = sec => teachers.find(t => t.classTeacherOf === sec);
SS.subjTeacher = (sec, subj) => {
  if (sec === '7B' && subj === 'Science') return teachers[0];
  const c = teachers.filter(t => t.subject === subj); if (!c.length) return SS.classTeacher(sec);
  return c[(clsOf(sec) + sec.charCodeAt(sec.length - 1)) % c.length];
};

/* ---------- buses & routes ---------- */
const STOPS = [
  ['Vidhyadhar Nagar','Shastri Nagar','Bani Park','Chandpole','MI Road'],
  ['Amer Road','Jal Mahal','Brahmpuri','Ramganj','Badi Chaupar'],
  ['Galta Gate','Transport Nagar','Adarsh Nagar','Raja Park','Bapu Nagar'],
  ['Jagatpura Phatak','Malviya Nagar Sec. 7','Durgapura','Tonk Phatak','Gandhi Nagar'],
  ['Sitapura','Pratap Nagar','Sanganer Circle','Shyopur Road','Gopalpura Bypass'],
  ['Mansarovar Metro','Shipra Path','Madhyam Marg','Rajat Path','Triveni Nagar'],
  ['Ajmer Road','Heerapura','Sodala','Shyam Nagar','Nirman Nagar'],
  ['Vaishali Nagar','Queens Road','Khatipura','Chitrakoot','Gandhi Path'],
  ['Murlipura','Sikar Road','Jhotwara','Vidyadhar Enclave','Kanti Nagar'],
  ['Lal Kothi','Tilak Nagar','Ashok Nagar','Civil Lines','C-Scheme']];
const DRV = ['Ramesh Gurjar','Sohan Lal','Bhanwar Singh','Mahesh Meena','Kailash Yadav','Gopal Saini','Mukesh Kumawat','Jagdish Choudhary','Shankar Lal','Prakash Jat'];
const ATT = ['Kamla Devi','Geeta Sharma','Santosh Kanwar','Sunita Devi','Lalita Meena','Saroj Devi','Pushpa Yadav','Manju Saini','Rameshwari Bai','Babita Jangid'];
SS.SCHOOL = { x: 520, y: 330, name: 'Sunrise International School' };
const busDefs = STOPS.map((names, i) => {
  const id = i + 1, ang = (-90 + i * 36) * Math.PI / 180, R = [292, 236, 182, 128, 76];
  const amStart = hm(7, 0) + (i % 3) * 3, pmStart = hm(14, 5) + (i % 3) * 2;
  const stops = names.map((n, k) => {
    const a = ang + (k % 2 ? 0.1 : -0.07) * (i % 2 ? 1 : -1);
    return { n, x: Math.round(SS.SCHOOL.x + Math.cos(a) * R[k] * 1.36), y: Math.round(SS.SCHOOL.y + Math.sin(a) * R[k] * 0.93), am: amStart + k * 7, pm: pmStart + 8 + (4 - k) * 7 };
  });
  stops.forEach(s => s.am0 = s.am);
  return { amStart0: amStart, id, reg: 'RJ14 PB ' + (4100 + i * 37), driver: DRV[i], attendant: ATT[i], dPhone: phone(), aPhone: phone(), cap: 40, model: i % 3 ? 'Tata Starbus 40' : 'Eicher Skyline 40', stops, amStart, amSchool: amStart + 39, pmStart, km: 14 + ri(0, 9), year: 2018 + ri(0, 6) };
});
SS.busDefs = busDefs;

/* ---------- students ---------- */
const students = [], busN = {};
let sid = 0;
SECTIONS.forEach((sec, si) => {
  const n = si < 20 ? 21 : 20, list = [];
  for (let k = 0; k < n; k++) {
    const g = rnd() < .5 ? 'M' : 'F', sur = pick(SUR);
    list.push({ name: (g === 'M' ? pick(BOYS) : pick(GIRLS)) + ' ' + sur, g, sur });
  }
  if (sec === '7B') list[0] = { name: 'Aarav Sharma', g: 'M', sur: 'Sharma' };
  if (sec === '3A') list[0] = { name: 'Anaya Sharma', g: 'F', sur: 'Sharma' };
  list.sort((a, b) => a.name.localeCompare(b.name));
  list.forEach((s, k) => {
    const c = clsOf(sec), ab = .42 + rnd() * .55, onBus = rnd() < .7;
    let bus = null; if (onBus) { do { bus = ri(1, 10); } while ((busN[bus] || 0) >= 36); busN[bus] = (busN[bus] || 0) + 1; }
    students.push({ id: 's' + (sid++), name: s.name, g: s.g, sec, cls: c, roll: k + 1, ab,
      father: pick(FM) + ' ' + s.sur, mother: pick(FF) + ' ' + s.sur, phone: phone(),
      bus, stop: bus ? ri(0, 4) : null, attPct: Math.round(78 + ab * 20 - rnd() * 5), adm: 'SIS/' + (2026 - ri(0, c - 1)) + '/' + String(1000 + sid).slice(-4),
      blood: pick(['A+','B+','O+','AB+','B-','O-']), dob: (2026 - 5 - c) + '-' + String(ri(1, 12)).padStart(2, '0') + '-' + String(ri(1, 28)).padStart(2, '0') });
  });
});
const AARAV = students.find(s => s.name === 'Aarav Sharma'), ANAYA = students.find(s => s.name === 'Anaya Sharma');
Object.assign(AARAV, { bus: 4, stop: 1, father: 'Rajesh Sharma', mother: 'Neha Sharma', ab: .78, attPct: 94, phone: '+91 90010 41207', blood: 'B+', dob: '2014-03-18' });
Object.assign(ANAYA, { bus: 4, stop: 1, father: 'Rajesh Sharma', mother: 'Neha Sharma', ab: .86, attPct: 96, phone: '+91 90010 41207', blood: 'O+', dob: '2018-07-02' });
SS.students = students; SS.AARAV = AARAV.id; SS.ANAYA = ANAYA.id;
SS.stu = id => students.find(s => s.id === id);
SS.GUARD = [{ n: 'Neha Sharma', r: L('Mother', 'माँ') }, { n: 'Rajesh Sharma', r: L('Father', 'पिता') }, { n: 'Ramprasad Sharma', r: L('Grandfather', 'दादाजी') }];

/* ---------- marks ---------- */
const EXAMS = [{ id: 'UT1', n: L('Unit Test 1', 'यूनिट टेस्ट 1'), max: 25, when: 'Jul' }, { id: 'HY', n: L('Half-Yearly', 'अर्धवार्षिक'), max: 80, when: 'Sep' }, { id: 'UT2', n: L('Unit Test 2', 'यूनिट टेस्ट 2'), max: 25, when: 'Nov' }];
SS.EXAMS = EXAMS;
const marks = {};
students.forEach(s => { marks[s.id] = {}; EXAMS.forEach((e, ei) => { marks[s.id][e.id] = {}; SUBJ(s.cls).forEach(sub => { const p = clamp(s.ab + (rnd() - .5) * .22 + (ei - 1) * .02 * (s.ab > .7 ? 1 : -1), .25, 1); marks[s.id][e.id][sub] = Math.round(p * e.max); }); }); });

/* ---------- fees ---------- */
const FEE = c => c <= 5 ? 54000 : c <= 8 ? 62000 : c <= 10 ? 70000 : 78000;
SS.FEE = FEE;
const INST = [['Q1', '2026-04-10'], ['Q2', '2026-07-10'], ['Q3', '2026-12-15'], ['Q4', '2027-03-10']];
const fees = {};
students.forEach(s => {
  const tot = FEE(s.cls) + (s.bus ? 18000 : 0), q = tot / 4, r = rnd();
  const paidN = s.id === AARAV.id || s.id === ANAYA.id ? 2 : r < .52 ? 3 : r < .9 ? 2 : 1;
  fees[s.id] = INST.map(([n, due], k) => ({ n, due, amt: q, paid: k < paidN ? (x => x > '2026-12-08' ? '2026-12-0' + ri(1, 8) : x)(addDays(due, -ri(0, 12))) : null, rc: k < paidN ? 'SIS-R-' + ri(20000, 89999) : null }));
});

/* ---------- attendance history for demo children ---------- */
const attHist = {};
[AARAV.id, ANAYA.id].forEach((id, j) => {
  attHist[id] = {};
  for (let d = addDays(TODAY, -70); d < TODAY; d = addDays(d, 1)) {
    const x = new Date(d + 'T00:00:00'), wd = x.getDay(), dom = x.getDate();
    if (wd === 0 || (wd === 6 && dom > 7 && dom <= 14)) continue;
    if (['2026-10-20', '2026-10-21', '2026-10-22', '2026-11-08', '2026-11-09'].includes(d)) { attHist[id][d] = 'H'; continue; }
    const r = rnd(); attHist[id][d] = r < .035 + j * .01 ? 'A' : r < .07 ? 'L' : 'P';
  }
  attHist[id]['2026-11-20'] = 'LV'; attHist[id]['2026-11-21'] = 'LV';
});
const trend = []; for (let i = 29; i >= 1; i--) { const d = addDays(TODAY, -i), wd = new Date(d + 'T00:00:00').getDay(); if (wd) trend.push({ d, v: +(90 + rnd() * 6 - (wd === 6 ? 2 : 0)).toFixed(1) }); }
const secRate = {}; SECTIONS.forEach(s => secRate[s] = +(88 + rnd() * 10).toFixed(1));

/* ---------- timetable ---------- */
const PERIODS = [['8:20', '9:00'], ['9:00', '9:40'], ['9:40', '10:20'], ['10:40', '11:20'], ['11:20', '12:00'], ['12:00', '12:40'], ['13:10', '13:50']];
SS.PERIODS = PERIODS;
SS.timetable = (sec, wd) => {
  const subs = SUBJ(clsOf(sec)), extra = clsOf(sec) <= 5 ? ['Games', 'Library'] : ['Physical Education', 'Library'];
  const pool = [...subs, ...extra];
  return PERIODS.map((p, k) => {
    let s = pool[(k * 3 + wd * 2 + clsOf(sec)) % pool.length];
    if (sec === '7B') s = [['Science', 'Maths', 'English', 'Hindi', 'Social Science', 'Sanskrit', 'Computer'], ['Maths', 'English', 'Science', 'Social Science', 'Hindi', 'Physical Education', 'Sanskrit'], ['English', 'Science', 'Maths', 'Hindi', 'Social Science', 'Computer', 'Library'], ['Maths', 'Hindi', 'English', 'Science', 'Sanskrit', 'Social Science', 'Physical Education'], ['Science', 'Maths', 'Social Science', 'English', 'Hindi', 'Computer', 'Sanskrit'], ['Maths', 'Science', 'English', 'Hindi', 'Library', 'Physical Education', 'Social Science']][(wd + 5) % 6][k];
    const t = subs.includes(s) ? SS.subjTeacher(sec, s) : null;
    return { p: k + 1, from: p[0], to: p[1], s, t: t ? t.id : null };
  });
};
SS.KAVITA_DAY = [
  { p: 1, sec: '6A', topic: 'Ch 8: Winds, Storms and Cyclones' }, { p: 2, sec: '7B', topic: 'Ch 7: Weather and Climate' },
  { p: 3, sec: null, topic: 'Planning period' }, { p: 4, sec: '8A', topic: 'Ch 9: Reproduction in Animals' },
  { p: 5, sec: '7A', topic: 'Ch 7: Weather and Climate' }, { p: 6, sec: null, topic: 'Lab preparation' }, { p: 7, sec: '8B', topic: 'Ch 9: Reproduction in Animals' }];

/* ---------- exams ---------- */
SS.examSchedule = c => {
  const s = SUBJ(c).filter(x => x !== 'Computer' && x !== 'Art'), d0 = '2026-12-14';
  return s.map((x, k) => ({ s: x, d: addDays(d0, k + (k >= 6 ? 1 : 0)), time: c <= 5 ? '8:30 – 9:30 AM' : '8:30 – 10:00 AM', syl: x === 'Science' ? 'Ch 5–7' : x === 'Maths' ? 'Ch 8–10' : 'Lessons 6–9', max: c <= 5 ? 25 : 40 }));
};

/* ---------- study materials ---------- */
SS.materials = [
  { s: 'Science', t: 'Weather and Climate: chapter notes', k: 'Notes', pg: 6, body: 'Weather is the day-to-day state of the atmosphere: temperature, humidity, rainfall and wind. Climate is the average weather pattern of a place over 25 years or more. Rajasthan has a hot, dry climate; Kerala is hot and humid. Animals such as camels and polar bears are adapted to their climates.' },
  { s: 'Science', t: 'Diagram practice: the water cycle', k: 'Worksheet', pg: 2, body: 'Label evaporation, condensation, precipitation and collection on the diagram. Then explain in three sentences why it rains more in Kerala than in Jaipur.' },
  { s: 'Maths', t: 'Rational numbers: solved examples', k: 'Notes', pg: 9, body: 'A rational number can be written as p/q where q ≠ 0. Worked examples cover comparing, adding and multiplying rational numbers, and finding rational numbers between two given numbers.' },
  { s: 'English', t: 'Essay writing: structure and tips', k: 'Guide', pg: 4, body: 'Introduce your idea in the first paragraph, give one point with an example in each body paragraph, and end by connecting back to the title. Aim for 250 words.' },
  { s: 'Hindi', t: 'व्याकरण: संधि के प्रकार', k: 'Notes', pg: 5, body: 'संधि के तीन मुख्य प्रकार हैं: स्वर संधि, व्यंजन संधि और विसर्ग संधि। प्रत्येक के उदाहरण और अभ्यास प्रश्न दिए गए हैं।' },
  { s: 'Social Science', t: 'Mughal Empire: timeline', k: 'Chart', pg: 1, body: 'From Babur (1526) to Aurangzeb (1707): key rulers, battles and administrative reforms such as the mansabdari system.' },
  { s: 'Computer', t: 'Intro to Scratch: practice project', k: 'Project', pg: 3, body: 'Build a simple game where a sprite collects stars. Use events, loops and a score variable.' }];

/* ---------- store ---------- */
const listeners = new Set();
SS.sub = f => (listeners.add(f), () => listeners.delete(f));
let pend = false;
SS.emit = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; listeners.forEach(f => f()); }); };

function freshState() {
  seed = 777;
  busDefs.forEach(d => { d.stops.forEach(s => s.am = s.am0); d.amStart = d.amStart0; d.amSchool = d.amStart0 + 39; });
  const S = {
    lang: 'en', role: 'parent', now: hm(6, 55), playing: true, speed: .5, dayOver: false,
    child: AARAV.id, marks: JSON.parse(JSON.stringify(marks)), fees: JSON.parse(JSON.stringify(fees)), attHist: JSON.parse(JSON.stringify(attHist)),
    trend, secRate, attToday: {}, att7BMarked: null, notifs: [], events: [], toasts: [], alerts: [], incidents: [], nid: 1,
    ctMarks: {}, ctPublished: false, attToday7B: null,
    settings: { threshold: 5, sms: true, whatsapp: true, app: true, defaultLang: 'en', year: '2026–27', start: '8:00 AM', end: '1:50 PM', principal: 'Dr. Meenakshi Rathore', board: 'CBSE', affil: '1730421' },
    perms: {
      'View attendance': { parent: 1, teacher: 1, driver: 0, admin: 1 },
      'Mark attendance': { parent: 0, teacher: 1, driver: 0, admin: 1 },
      'Publish homework': { parent: 0, teacher: 1, driver: 0, admin: 1 },
      'Send announcements': { parent: 0, teacher: 1, driver: 0, admin: 1 },
      'Message teachers': { parent: 1, teacher: 0, driver: 0, admin: 1 },
      'Raise tickets': { parent: 1, teacher: 1, driver: 1, admin: 1 },
      'Resolve tickets': { parent: 0, teacher: 1, driver: 0, admin: 1 },
      'View live bus location': { parent: 1, teacher: 1, driver: 1, admin: 1 },
      'Manage fees': { parent: 0, teacher: 0, driver: 0, admin: 1 },
      'Report transport incidents': { parent: 0, teacher: 0, driver: 1, admin: 1 },
      'Edit school settings': { parent: 0, teacher: 0, driver: 0, admin: 1 }},
    homework: [
      { id: 'h1', sec: '7B', s: 'Science', title: 'Weather and Climate: textbook Q1–Q6', desc: 'Answer questions 1 to 6 at the end of Chapter 7 in your notebook. Draw the diagram for Q4.', due: '2026-12-10', type: 'hw', by: 't0', pub: '2026-12-08', subs: {} },
      { id: 'h2', sec: '7B', s: 'Maths', title: 'Exercise 9.2: rational numbers', desc: 'Solve all questions of Exercise 9.2. Show your working.', due: '2026-12-11', type: 'hw', by: SS.subjTeacher('7B', 'Maths').id, pub: '2026-12-08', subs: {} },
      { id: 'h3', sec: '7B', s: 'English', title: 'Essay: A day without electricity', desc: '250-word essay. Introduction, two body paragraphs, conclusion. Marks for structure, vocabulary and grammar.', due: '2026-12-15', type: 'asg', max: 20, by: SS.subjTeacher('7B', 'English').id, pub: '2026-12-07', subs: {} },
      { id: 'h4', sec: '7B', s: 'Science', title: 'Project: weather diary', desc: 'Record temperature, sky and wind at 7 AM for 7 days. Present it as a chart.', due: '2026-12-18', type: 'asg', max: 25, by: 't0', pub: '2026-12-05', subs: {} },
      { id: 'h5', sec: '3A', s: 'EVS', title: 'Draw and colour the water cycle', desc: 'Use an A4 sheet. Label the sun, clouds, rain and river.', due: '2026-12-10', type: 'hw', by: 't1', pub: '2026-12-08', subs: {} },
      { id: 'h6', sec: '3A', s: 'Maths', title: 'Tables of 7 and 8', desc: 'Write each table twice and learn them for Friday.', due: '2026-12-11', type: 'hw', by: SS.subjTeacher('3A', 'Maths').id, pub: '2026-12-09', subs: {} }],
    threads: [], ptm: { date: '2026-12-12', t: 't0', slots: [] },
    gps: false, leaves: [], announcements: [], tripHistory: [], lessonPlans: []
  };
  // homework submissions by other students
  S.homework.forEach(h => students.filter(s => s.sec === h.sec && s.id !== AARAV.id && s.id !== ANAYA.id).forEach(s => { if (rnd() < (h.pub < '2026-12-08' ? .7 : .35)) S.homework.find(x => x === h).subs[s.id] = { at: '2026-12-0' + ri(6, 8), g: h.type === 'asg' && rnd() < .5 ? ri(Math.round(h.max * .5), h.max) : null }; }));
  // threads
  const p7 = students.filter(s => s.sec === '7B' && s.id !== AARAV.id);
  const th = (stu, tid, msgs) => S.threads.push({ id: 'th' + S.threads.length, stu, t: tid, msgs, uP: 0, uT: 0 });
  th(AARAV.id, 't0', [{ f: 'p', x: 'Good evening ma’am, Aarav was unwell on 20 Nov. Could you share what was covered in Science?', at: 'Nov 22, 6:10 PM' }, { f: 't', x: 'Hello Mrs. Sharma. We covered Chapter 6. I have shared notes in Study Materials. Hope Aarav is better now.', at: 'Nov 22, 7:45 PM' }]);
  th(AARAV.id, SS.subjTeacher('7B', 'Maths').id, [{ f: 't', x: 'Aarav did very well in the Maths quiz today. Please encourage him to practise Exercise 9.2.', at: 'Dec 4, 3:20 PM' }]);
  th(ANAYA.id, 't1', [{ f: 'p', x: 'Ma’am, Anaya will be picked up by her grandfather on Friday.', at: 'Dec 2, 8:05 AM' }, { f: 't', x: 'Noted, thank you. I have informed the transport desk.', at: 'Dec 2, 9:12 AM' }]);
  th(p7[3].id, 't0', [{ f: 'p', x: 'Ma’am, is the weather diary project to be done individually or in pairs?', at: 'Dec 8, 8:40 PM' }]); S.threads[3].uT = 1;
  th(p7[8].id, 't0', [{ f: 'p', x: 'My daughter has a dentist appointment tomorrow at 11. She will leave after the third period.', at: 'Dec 8, 9:15 PM' }]); S.threads[4].uT = 1;
  th(p7[12].id, 't0', [{ f: 't', x: 'Please sign and return the Science exhibition consent form by Friday.', at: 'Dec 7, 2:00 PM' }, { f: 'p', x: 'Signed and sent with him today. Thank you.', at: 'Dec 8, 7:30 AM' }]);
  // PTM
  ['10:00', '10:10', '10:20', '10:30', '10:40', '10:50', '11:00', '11:10', '11:20', '11:30', '11:40', '11:50'].forEach((tm, k) => S.ptm.slots.push({ tm, by: [1, 2, 5, 8, 9].includes(k) ? p7[k * 2].id : null, open: true }));
  // tickets (complaint portal)
  const TK = [['Transport', 'Bus 6 arrived 20 minutes late twice this week', 'High'], ['Facilities', 'Drinking water cooler on 2nd floor not working', 'Medium'], ['Academic', 'Need extra Maths practice material for Class 10', 'Low'], ['Fees', 'Q2 payment receipt not received by email', 'Medium'], ['Transport', 'Bus 2 driver uses phone while driving', 'Urgent'], ['Safety', 'Gate near playground left open after school', 'High'], ['Facilities', 'Washroom near Class 4 needs cleaning', 'Medium'], ['Other', 'Lost and found: blue water bottle', 'Low'], ['Transport', 'Request stop change from Sodala to Shyam Nagar', 'Low'], ['Fees', 'Sibling discount not applied', 'Medium'], ['Facilities', 'Library AC too cold', 'Low'], ['Safety', 'Broken railing on staircase B', 'Urgent']];
  const AS = c => c === 'Transport' ? 'Transport desk' : c === 'Fees' ? 'Accounts' : c === 'Academic' ? 'Academic coordinator' : 'Admin office';
  const ST = ['Open', 'Open', 'In progress', 'Open', 'In progress', 'In progress', 'On hold', 'Resolved', 'Closed', 'Resolved', 'Closed', 'Open'];
  S.tickets = [];
  const mk = (id, o) => { const lg = [{ d: o.d, t: hm(ri(7, 20), ri(0, 59)), by: o.by.name, x: 'Ticket raised' }]; if (o.status !== 'Open') lg.push({ d: addDays(o.d, 1), t: hm(10, ri(0, 59)), by: 'Admin office', x: 'Assigned to ' + o.to, st: 'In progress' }); if (o.status === 'On hold') lg.push({ d: addDays(o.d, 2), t: hm(12, 10), by: o.to, x: 'Waiting for vendor visit', st: 'On hold' }); if (o.status === 'Resolved' || o.status === 'Closed') lg.push({ d: addDays(o.d, 2), t: hm(15, 5), by: o.to, x: 'Issue fixed and family informed', st: 'Resolved' }); if (o.status === 'Closed') lg.push({ d: addDays(o.d, 3), t: hm(9, 0), by: o.by.name, x: 'Confirmed fixed. Closing.', st: 'Closed' }); S.tickets.push({ id: 'TKT-' + id, ...o, log: lg }); };
  TK.forEach((c, k) => { const st = students[ri(0, 499)]; mk(1031 + k, { type: c[0], title: c[1], desc: c[1] + '. Please look into this.', pri: c[2], status: ST[k], by: { role: 'parent', name: st.mother }, stu: st.id, to: AS(c[0]), d: addDays(TODAY, -ri(0, 14)) }); });
  mk(1043, { type: 'Academic', title: 'Homework load is too high on Mondays', desc: 'My son has four subjects of homework every Monday. Could it be spread across the week?', pri: 'Medium', status: 'Open', by: { role: 'parent', name: p7[6] ? SS.stu(p7[6].id).mother : 'Parent' }, stu: p7[6].id, to: 'Ms. Kavita Rao', d: '2026-12-08' });
  mk(1044, { type: 'Academic', title: 'Request: extra Science practice before Unit Test 3', desc: 'Could you share a few more practice questions for Chapter 7?', pri: 'Low', status: 'In progress', by: { role: 'parent', name: SS.stu(p7[9].id).mother }, stu: p7[9].id, to: 'Ms. Kavita Rao', d: '2026-12-07' });
  mk(1045, { type: 'Facilities', title: 'Class 7B fans make loud noise during lessons', desc: 'Two ceiling fans in 7B rattle loudly.', pri: 'Medium', status: 'Closed', by: { role: 'parent', name: 'Neha Sharma' }, stu: AARAV.id, to: 'Admin office', d: '2026-11-18' });
  mk(1046, { type: 'IT', title: 'Projector in 7B flickers during slides', desc: 'The projector cable seems loose. Please send IT support before Friday.', pri: 'High', status: 'In progress', by: { role: 'teacher', name: 'Ms. Kavita Rao' }, stu: null, to: 'IT support', d: '2026-12-07' });
  mk(1047, { type: 'Facilities', title: 'Lab chemicals needed for Class 8 practical', desc: 'Need dilute HCl and litmus paper for the 15 Dec practical.', pri: 'Medium', status: 'Open', by: { role: 'teacher', name: 'Ms. Kavita Rao' }, stu: null, to: 'Admin office', d: '2026-12-09' });
  S.tickets.sort((a, b) => b.d.localeCompare(a.d));
  // leaves
  S.leaves.push({ id: 'LV-208', stu: AARAV.id, from: '2026-11-20', to: '2026-11-21', reason: 'Fever, doctor advised rest', status: 'Approved', by: 'Neha Sharma', d: '2026-11-19' });
  S.leaves.push({ id: 'LV-231', stu: p7[5].id, from: '2026-12-10', to: '2026-12-11', reason: 'Family wedding in Udaipur', status: 'Pending', by: SS.stu(p7[5].id).mother, d: '2026-12-08' });
  S.leaves.push({ id: 'LV-233', stu: p7[10].id, from: '2026-12-09', to: '2026-12-09', reason: 'Medical appointment', status: 'Pending', by: SS.stu(p7[10].id).father, d: '2026-12-08' });
  // announcements
  const an = (title, body, aud, by, d, pin) => S.announcements.push({ id: 'an' + S.announcements.length, title, body, aud, by, d, pin: !!pin, reads: ri(180, 420) });
  an(L('Annual Day: Saturday, 19 December', 'वार्षिक उत्सव: शनिवार, 19 दिसंबर'), L('Parents are invited to the Annual Day celebration at 4:00 PM in the school auditorium. Students must report by 2:30 PM in costume.', 'अभिभावकों को शाम 4:00 बजे विद्यालय सभागार में वार्षिक उत्सव में आमंत्रित किया जाता है। विद्यार्थी पोशाक में 2:30 बजे तक पहुँचें।'), 'All', 'Principal', '2026-12-07', 1);
  an(L('Unit Test 3 from 14 December', 'यूनिट टेस्ट 3: 14 दिसंबर से'), L('Unit Test 3 for Classes 1–10 begins on 14 December. The schedule is available in the Exams section.', 'कक्षा 1–10 के लिए यूनिट टेस्ट 3, 14 दिसंबर से शुरू होगा। समय-सारणी परीक्षा अनुभाग में उपलब्ध है।'), 'All', 'Principal', '2026-12-05');
  an(L('Winter uniform from Monday', 'सोमवार से शीतकालीन वर्दी'), L('Navy blazer and grey trousers or skirt with school sweater are compulsory from 14 December.', '14 दिसंबर से नेवी ब्लेज़र और स्कूल स्वेटर अनिवार्य है।'), 'Parents', 'Principal', '2026-12-04');
  an(L('Bus 6 route change', 'बस 6 के मार्ग में बदलाव'), L('Due to metro work, Bus 6 will use Shipra Path instead of New Sanganer Road until 31 December.', 'मेट्रो कार्य के कारण, 31 दिसंबर तक बस 6 शिप्रा पथ से चलेगी।'), 'Parents', 'Transport', '2026-12-03');
  an(L('Science exhibition: entries open', 'विज्ञान प्रदर्शनी: प्रविष्टियाँ शुरू'), L('Classes 6–9 can submit project ideas to their Science teacher by 12 December.', 'कक्षा 6–9 के विद्यार्थी 12 दिसंबर तक अपने विज्ञान शिक्षक को परियोजना विचार दें।'), 'Students', 'Ms. Kavita Rao', '2026-12-02');
  an(L('Staff meeting: Friday 3 PM', 'स्टाफ मीटिंग: शुक्रवार 3 बजे'), L('All teachers to attend the review meeting on Unit Test 3 preparation in the conference room.', 'सभी शिक्षक सम्मेलन कक्ष में समीक्षा बैठक में उपस्थित हों।'), 'Teachers', 'Principal', '2026-12-08');
  // trip history
  for (let i = 1; i <= 6; i++) { const d = addDays(TODAY, -i); if (new Date(d + 'T00:00:00').getDay() === 0) continue; busDefs.forEach(b => ['AM', 'PM'].forEach(tr => { const dl = rnd() < .78 ? ri(0, 3) : ri(5, 16); S.tripHistory.push({ d, bus: b.id, tr, dl, km: b.km + ri(-1, 2), stu: ri(28, 38), maxKmh: rnd() < .03 ? ri(52, 61) : ri(32, 39), alerts: dl >= 5 ? 1 : 0 }); })); }
  // buses runtime
  S.buses = busDefs.map(b => ({ id: b.id, trip: 'am', state: 'idle', started: false, delay: 0, haltUntil: 0, reason: '', lvl: 0, idx: -1, pend: null, dev: null, over: null, stopsOff: [] }));
  // student journey (bus users)
  S.j = {}; students.forEach(s => { if (s.bus) S.j[s.id] = { st: 'home', amBoard: null, amSchool: null, pmBoard: null, drop: null, dropTo: null, by: null }; });
  S.script = [
    { at: hm(7, 5), bus: 4, k: 'delay', m: 8, r: L('Heavy traffic at Jagatpura Phatak', 'जगतपुरा फाटक पर भारी ट्रैफ़िक') },
    { at: hm(7, 8), bus: 7, k: 'over', kmh: 58 },
    { at: hm(7, 11), bus: 2, k: 'delay', m: 9, r: L('Traffic jam at Badi Chaupar', 'बड़ी चौपड़ पर जाम') },
    { at: hm(7, 19), bus: 9, k: 'dev' },
    { at: hm(7, 26), bus: 6, k: 'delay', m: 3, r: L('Metro construction on Shipra Path', 'शिप्रा पथ पर मेट्रो निर्माण') },
    { at: hm(14, 22), bus: 3, k: 'delay', m: 6, r: L('Road closed near Raja Park', 'राजा पार्क के पास सड़क बंद') }].map(x => ({ ...x, done: false }));
  // other sections already marked today
  SECTIONS.forEach(sec => { if (sec !== '7B') S.attToday[sec] = { rate: secRate[sec], at: hm(8, 5 + ri(0, 14)) }; });
  return S;
}
SS.fresh = freshState;
SS.S = freshState();
try { const l = localStorage.getItem('ss-lang'); if (l) SS.S.lang = l; } catch (e) {}

/* ---------- notifications ---------- */
const ALIAS = { principal: 'admin', transport: 'admin', attendant: 'driver', student: null };
const al = r => r in ALIAS ? ALIAS[r] : r;
SS.notify = ({ to, title, body, kind = 'info', child = null, from = null, silent = false }) => {
  to = [...new Set(to.map(al).filter(Boolean))]; if (!to.length) return; from = from && al(from);
  const S = SS.S, n = { id: S.nid++, t: S.now, to, title, body, kind, child, read: false };
  S.notifs.unshift(n);
  if (!silent && to.includes(S.role)) { S.toasts.push({ id: n.id, title, body, kind }); setTimeout(() => { S.toasts = S.toasts.filter(x => x.id !== n.id); SS.emit(); }, 5200); }
  if (from) SS.log(from, title);
  SS.emit();
};
SS.log = (role, text) => { role = al(role) || 'system'; SS.S.events.unshift({ id: SS.S.nid++, t: SS.S.now, role, text }); if (SS.S.events.length > 80) SS.S.events.pop(); };
SS.alert = (bus, type, text) => { const S = SS.S; S.alerts.unshift({ id: S.nid++, t: S.now, bus, type, text, ack: false }); };

/* ---------- simulation ---------- */
const B = id => SS.S.buses.find(b => b.id === id); SS.B = B;
const D = id => busDefs[id - 1]; SS.D = D;
const wps = b => { const d = D(b.id), sc = SS.SCHOOL; return b.trip === 'am' ? d.stops.map((s, k) => ({ x: s.x, y: s.y, t: s.am, k })).concat([{ x: sc.x, y: sc.y, t: d.amSchool, k: -1 }]) : [{ x: sc.x, y: sc.y, t: d.pmStart, k: -1 }].concat(d.stops.map((s, k) => ({ x: s.x, y: s.y, t: s.pm, k })).reverse()); };
SS.wps = wps;
SS.proj = b => b.delay + Math.max(0, b.haltUntil - SS.S.now);
SS.eta = (b, i) => { const w = wps(b); return w[i].t + SS.proj(b); };
SS.stopEta = (b, k, trip) => { const d = D(b.id); return (trip === 'pm' ? d.stops[k].pm : d.stops[k].am) + (b.trip === trip ? SS.proj(b) : 0); };
SS.pos = b => {
  const w = wps(b); let p;
  if (b.state === 'idle') p = b.trip === 'am' ? w[0] : w[0];
  else if (b.state !== 'run') p = b.trip === 'am' && b.state === 'atSchool' ? w[w.length - 1] : b.state === 'done' ? w[w.length - 1] : w[0];
  else { const a = w[Math.max(0, b.idx)], c = w[Math.min(w.length - 1, b.idx + 1)]; const f = b.idx < 0 ? 0 : clamp((SS.S.now - b.delay - a.t) / Math.max(1, c.t - a.t), 0, 1); p = { x: a.x + (c.x - a.x) * f, y: a.y + (c.y - a.y) * f }; }
  if (b.dev && SS.S.now < b.dev.until) p = { x: p.x + b.dev.dx, y: p.y + b.dev.dy };
  return p;
};
SS.speed = b => { if (b.state !== 'run') return 0; if (SS.S.now < b.haltUntil) return 0; if (b.over && SS.S.now < b.over.until) return b.over.kmh; return 24 + ((b.id * 7 + Math.max(0, b.idx) * 5 + Math.floor(SS.S.now)) % 13); };
SS.status = b => {
  const S = SS.S, p = Math.round(SS.proj(b));
  if (b.state === 'done') return { k: 'mute', t: L('Trip complete', 'यात्रा पूरी') };
  if (b.state === 'atSchool') return S.now >= D(b.id).pmStart - 15 && b.trip === 'am' ? { k: 'mute', t: L('Waiting at school', 'स्कूल में प्रतीक्षा') } : { k: 'ok', t: L('At school', 'स्कूल पहुँची') };
  if (b.state === 'idle') return { k: 'mute', t: L('Not started', 'शुरू नहीं') };
  if (S.now < b.haltUntil) return { k: 'bad', t: L('Stopped · ' + p + ' min late', 'रुकी · ' + p + ' मिनट देर') };
  if (b.over && S.now < b.over.until) return { k: 'bad', t: L('Overspeeding', 'तेज़ गति') };
  if (b.dev && S.now < b.dev.until) return { k: 'warn', t: L('Off route', 'मार्ग से हटी') };
  if (p >= S.settings.threshold) return { k: 'bad', t: L(p + ' min late', p + ' मिनट देर') };
  if (p >= 2) return { k: 'warn', t: L(p + ' min behind', p + ' मिनट पीछे') };
  return { k: 'ok', t: L('On time', 'समय पर') };
};
const kidsOn = (b, k) => students.filter(s => s.bus === b.id && (k === undefined || s.stop === k));
const onLeave = id => { const S = SS.S; return S.leaves.some(l => l.stu === id && l.status === 'Approved' && l.from <= TODAY && l.to >= TODAY); };
SS.onLeave = onLeave;
const absentToday = id => { const S = SS.S, s = SS.stu(id); return onLeave(id) || (s.sec === '7B' && S.att7BMarked != null && S.attToday7B && S.attToday7B[id] === 'A'); };
const DEMO = [AARAV.id, ANAYA.id];
const first = n => n.split(' ')[0];
const kidNames = ids => ids.map(id => first(SS.stu(id).name)).join(' & ');

function parentNote(ids, title, body, kind) { if (!ids.length) return; SS.notify({ to: ['parent'], title, body, kind, child: ids[0] }); SS.log('system', L('Parent app: ' + title.en, 'अभिभावक ऐप: ' + title.hi)); }
function demoKids(b, k) { return b.id === 4 ? DEMO.filter(id => k === undefined || SS.stu(id).stop === k) : []; }

function startTrip(b, manual) {
  const S = SS.S, d = D(b.id);
  b.state = 'run'; b.started = true; b.idx = -1;
  if (b.id === 4 && !S.gps) { S.gps = true; SS.log('driver', L('Bus 4 GPS location sharing switched on', 'बस 4 GPS लोकेशन साझा चालू')); }
  const sched = b.trip === 'am' ? d.amStart : d.pmStart;
  if (S.now > sched + .5) b.delay += S.now - sched;
  if (b.trip === 'pm') {
    const on = kidsOn(b).filter(s => S.j[s.id].st === 'school');
    on.forEach(s => { S.j[s.id].st = 'onbusPM'; S.j[s.id].pmBoard = S.now; });
    const dk = demoKids(b).filter(id => S.j[id].st === 'onbusPM');
    if (dk.length) parentNote(dk, L(`${kidNames(dk)} boarded Bus 4 for home`, `${kidNames(dk)} घर के लिए बस 4 में बैठे`), L(`Left school at ${SS.fmt(S.now)}. Expected at your stop ${SS.fmt(SS.stopEta(b, 1, 'pm'))}.`, `${SS.fmt(S.now)} पर स्कूल से निकले। आपके स्टॉप पर ${SS.fmt(SS.stopEta(b, 1, 'pm'))} तक।`), 'board');
  }
  if (b.id === 4) SS.log(manual ? 'attendant' : 'system', L(`Bus 4 ${b.trip === 'am' ? 'morning' : 'return'} trip started${manual ? ' by Mahesh Meena' : ' (auto-started in demo)'}`, `बस 4 की ${b.trip === 'am' ? 'सुबह की' : 'वापसी'} यात्रा शुरू`));
}
SS.startTrip = startTrip;

function arrive(b, i) {
  const S = SS.S, w = wps(b), wp = w[i], d = D(b.id);
  if (b.trip === 'am') {
    if (wp.k >= 0) {
      const here = kidsOn(b, wp.k);
      here.forEach(s => { if (absentToday(s.id)) { S.j[s.id].st = 'absent'; return; } if (b.id === 4) { S.j[s.id].st = 'atStop'; } else { S.j[s.id].st = 'onbus'; S.j[s.id].amBoard = S.now; } });
      if (b.id === 4 && here.some(s => S.j[s.id].st === 'atStop')) b.pend = { k: 'board', stop: wp.k, until: S.now + 2.5 };
      const tgt = wp.k + 2; if (tgt <= 4) { const dk = demoKids(b, tgt).filter(id => S.j[id].st === 'home'); if (dk.length) parentNote(dk, L('Bus 4 is 2 stops away', 'बस 4 दो स्टॉप दूर है'), L(`Expected at ${d.stops[tgt].n} at ${SS.fmt(SS.stopEta(b, tgt, 'am'))}. Please be at the stop 5 minutes early.`, `${d.stops[tgt].n} पर ${SS.fmt(SS.stopEta(b, tgt, 'am'))} तक। कृपया 5 मिनट पहले स्टॉप पर पहुँचें।`), 'near'); }
    } else {
      b.state = 'atSchool';
      if (b.id === 4) b.pend = { k: 'school', until: S.now + 3 }; else schoolIn(b, false);
    }
  } else {
    if (wp.k >= 0) {
      const here = kidsOn(b, wp.k).filter(s => S.j[s.id].st === 'onbusPM');
      here.forEach(s => { if (b.id === 4) S.j[s.id].st = 'atStopPM'; else { S.j[s.id].st = 'home2'; S.j[s.id].drop = S.now; } });
      if (b.id === 4 && here.length) b.pend = { k: 'drop', stop: wp.k, until: S.now + 3 };
      const tgt = wp.k - 2; if (tgt >= 0) { const dk = demoKids(b, tgt).filter(id => S.j[id].st === 'onbusPM'); if (dk.length) parentNote(dk, L('Bus 4 is 2 stops away', 'बस 4 दो स्टॉप दूर है'), L(`Drop-off at ${d.stops[tgt].n} expected at ${SS.fmt(SS.stopEta(b, tgt, 'pm'))}. Please be there to receive ${kidNames(dk)}.`, `${d.stops[tgt].n} पर ${SS.fmt(SS.stopEta(b, tgt, 'pm'))} तक उतरेंगे। कृपया ${kidNames(dk)} को लेने पहुँचें।`), 'near'); }
      if (i === w.length - 1) { b.state = 'done'; SS.log('system', L(`Bus ${b.id} completed its return trip`, `बस ${b.id} की वापसी यात्रा पूरी`)); }
    }
  }
}
SS.confirmBoard = (ids, manual) => {
  const S = SS.S, b = B(4);
  ids.forEach(id => { const j = S.j[id]; if (j.st !== 'atStop') return; j.st = 'onbus'; j.amBoard = S.now; j.by = manual ? 'Mahesh Meena' : 'auto'; });
  const dk = DEMO.filter(id => ids.includes(id) && S.j[id].st === 'onbus');
  if (dk.length) parentNote(dk, L(`${kidNames(dk)} boarded Bus 4`, `${kidNames(dk)} बस 4 में बैठे`), L(`Boarded at ${D(4).stops[SS.stu(dk[0]).stop].n}, ${SS.fmt(S.now)}. Confirmed by driver Mahesh Meena.`, `${D(4).stops[SS.stu(dk[0]).stop].n} पर ${SS.fmt(S.now)} बजे बैठे। चालक महेश मीणा ने पुष्टि की।`), 'board');
  if (manual) SS.log('attendant', L(`Bus 4: ${ids.length} boarding confirmed by driver`, `बस 4: ${ids.length} बच्चों का चढ़ना पुष्ट`));
  if (!students.some(s => s.bus === 4 && S.j[s.id].st === 'atStop')) b.pend = null;
  SS.emit();
};
SS.markNoShow = id => { const S = SS.S; S.j[id].st = 'absent'; SS.log('attendant', L(`Bus 4: ${SS.stu(id).name} not at stop`, `बस 4: ${SS.stu(id).name} स्टॉप पर नहीं`)); if (DEMO.includes(id)) parentNote([id], L(`${first(SS.stu(id).name)} was not at the stop`, `${first(SS.stu(id).name)} स्टॉप पर नहीं थे`), L('The bus has left. Please contact the school if this is unexpected.', 'बस निकल गई है। यदि यह अपेक्षित नहीं था तो स्कूल से संपर्क करें।'), 'delay'); if (!students.some(s => s.bus === 4 && S.j[s.id].st === 'atStop')) B(4).pend = null; SS.emit(); };
function schoolIn(b, manual) {
  const S = SS.S; const on = kidsOn(b).filter(s => S.j[s.id].st === 'onbus');
  on.forEach(s => { S.j[s.id].st = 'school'; S.j[s.id].amSchool = S.now; });
  b.pend = null;
  const late = Math.round(b.delay);
  SS.log(manual ? 'attendant' : 'system', L(`Bus ${b.id} reached school with ${on.length} students${late >= 2 ? ` (${late} min late)` : ''}`, `बस ${b.id} ${on.length} विद्यार्थियों के साथ स्कूल पहुँची`));
  const dk = demoKids(b).filter(id => S.j[id].st === 'school');
  if (dk.length) parentNote(dk, L(`${kidNames(dk)} reached school safely`, `${kidNames(dk)} सुरक्षित स्कूल पहुँचे`), L(`Bus 4 arrived at ${SS.fmt(S.now)}${late >= 2 ? `, ${late} min late` : ''}. Arrival confirmed by driver.`, `बस 4 ${SS.fmt(S.now)} बजे पहुँची। चालक ने पुष्टि की।`), 'arrive');
}
SS.confirmSchool = () => { schoolIn(B(4), true); SS.emit(); };
SS.confirmDrop = (id, g, manual) => {
  const S = SS.S, j = S.j[id]; if (j.st !== 'atStopPM') return;
  if (g === null) { j.st = 'held'; SS.log('attendant', L(`Bus 4: no authorised guardian for ${SS.stu(id).name}, child kept on bus`, `बस 4: अधिकृत अभिभावक नहीं, बच्चा बस में`)); SS.alert(4, 'incident', L(`No authorised guardian at stop for ${SS.stu(id).name}. Child kept on bus, returning to school.`, `अधिकृत अभिभावक नहीं मिले। बच्चा बस में है।`)); if (DEMO.includes(id)) parentNote([id], L(`Nobody authorised was at the stop for ${first(SS.stu(id).name)}`, `स्टॉप पर कोई अधिकृत व्यक्ति नहीं था`), L(`${first(SS.stu(id).name)} is safe on Bus 4 and will be brought back to school. Call the transport desk.`, 'बच्चा बस 4 में सुरक्षित है और स्कूल लौटाया जाएगा।'), 'delay'); }
  else { j.st = 'home2'; j.drop = S.now; j.dropTo = g; j.by = manual ? 'Mahesh Meena' : 'auto';
    if (DEMO.includes(id)) { const G = SS.GUARD[g]; parentNote([id], L(`${first(SS.stu(id).name)} dropped off safely`, `${first(SS.stu(id).name)} सुरक्षित उतरे`), L(`Handed to ${G.n} (${G.r.en}) at ${D(4).stops[SS.stu(id).stop].n}, ${SS.fmt(S.now)}. Verified by driver.`, `${SS.fmt(S.now)} बजे ${G.n} (${G.r.hi}) को सौंपा गया। चालक ने सत्यापित किया।`), 'arrive'); }
    if (manual) SS.log('attendant', L(`Bus 4: ${SS.stu(id).name} handed to authorised guardian`, `बस 4: ${SS.stu(id).name} अधिकृत अभिभावक को सौंपे गए`)); }
  if (!students.some(s => s.bus === 4 && S.j[s.id].st === 'atStopPM')) B(4).pend = null;
  SS.emit();
};

function delayNotice(b) {
  const S = SS.S, p = Math.round(SS.proj(b)), why = b.reason || L('traffic', 'ट्रैफ़िक');
  SS.alert(b.id, 'delay', L(`Bus ${b.id} running ~${p} min late: ${why.en}`, `बस ${b.id} लगभग ${p} मिनट देर से: ${why.hi}`));
  const fam = kidsOn(b).filter(s => ['home', 'onbus', 'onbusPM', 'atStop'].includes(S.j[s.id].st)).length;
  SS.notify({ to: ['transport'], title: L(`Bus ${b.id} is ${p} min late`, `बस ${b.id} ${p} मिनट देर से`), body: L(`${why.en}. ${fam} families notified automatically.`, `${why.hi}। ${fam} परिवारों को स्वतः सूचना भेजी गई।`), kind: 'delay' });
  if (p >= 10) SS.notify({ to: ['principal'], title: L(`Bus ${b.id} is ${p} min late`, `बस ${b.id} ${p} मिनट देर से`), body: why, kind: 'delay', silent: S.role !== 'principal' });
  const dk = demoKids(b).filter(id => ['home', 'onbus', 'onbusPM', 'atStop'].includes(S.j[id].st));
  if (dk.length) {
    const home = dk.filter(id => S.j[id].st === 'home');
    parentNote(dk, L(`Bus 4 is running ${p} min late`, `बस 4 ${p} मिनट देर से चल रही है`), home.length ? L(`${why.en}. New pickup time at ${D(4).stops[1].n}: ${SS.fmt(SS.stopEta(b, 1, 'am'))}.`, `${why.hi}। ${D(4).stops[1].n} पर नया समय: ${SS.fmt(SS.stopEta(b, 1, 'am'))}।`) : b.trip === 'am' ? L(`${why.en}. ${kidNames(dk)} on board. New school arrival: ${SS.fmt(SS.eta(b, wps(b).length - 1))}.`, `${why.hi}। स्कूल पहुँचने का नया समय: ${SS.fmt(SS.eta(b, wps(b).length - 1))}।`) : L(`${why.en}. New drop-off time: ${SS.fmt(SS.stopEta(b, 1, 'pm'))}.`, `${why.hi}। उतरने का नया समय: ${SS.fmt(SS.stopEta(b, 1, 'pm'))}।`), 'delay');
  }
  if (b.trip === 'am' && b.id === 4 && dk.includes(AARAV.id)) SS.notify({ to: ['teacher'], title: L(`Aarav Sharma (7B) is on a late bus`, `आरव शर्मा (7B) देर वाली बस में`), body: L(`Bus 4 is ${p} min late. Mark him Late, not Absent, when he arrives.`, `बस 4 ${p} मिनट देर से है। उन्हें अनुपस्थित नहीं, देर से आए दर्ज करें।`), kind: 'delay', silent: S.role !== 'teacher' });
}
SS.reportDelay = (id, m, reason, by) => {
  const S = SS.S, b = B(id); if (b.state === 'done') return;
  b.haltUntil = Math.max(S.now, b.haltUntil) + m; b.reason = reason;
  SS.log(by || 'system', L(`Bus ${id}: ${reason.en} (+${m} min)${by === 'driver' ? ', reported by driver' : by === 'transport' ? ', simulated by transport desk' : ', detected by GPS'}`, `बस ${id}: ${reason.hi} (+${m} मिनट)`));
};
SS.attStart = () => { const S = SS.S, b = B(4), d = D(4); if (b.state !== 'idle') return; b.started = true; if (S.now >= d.amStart) startTrip(b, true); else SS.log('attendant', L(`Bus 4 checked in by driver Mahesh Meena, departing ${SS.fmt(d.amStart)}`, `बस 4: चालक महेश मीणा ने चेक-इन किया`)); SS.emit(); };
SS.attReturn = () => { const b = B(4); b.pmGo = true; if (b.pend && b.pend.k === 'school') schoolIn(b, true); SS.emit(); };
SS.setGps = on => { const S = SS.S; S.gps = on; SS.log('driver', L('Bus 4 GPS location sharing ' + (on ? 'on' : 'paused by driver'), 'बस 4 GPS ' + (on ? 'चालू' : 'रोका गया'))); if (!on) { SS.alert(4, 'dev', L('Bus 4 driver paused GPS sharing', 'बस 4 चालक ने GPS रोका')); SS.notify({ to: ['admin'], title: L('Bus 4 GPS paused', 'बस 4 GPS बंद'), body: L('Parents can no longer see the bus location.', 'अभिभावक बस की स्थिति नहीं देख पाएँगे।'), kind: 'alert' }); } SS.emit(); };
SS.clearDelay = id => { const b = B(id); if (SS.S.now < b.haltUntil) b.haltUntil = SS.S.now; SS.log('attendant', L(`Bus ${id} moving again`, `बस ${id} फिर चल पड़ी`)); SS.emit(); };
SS.overspeed = (id, kmh) => { const S = SS.S, b = B(id); b.over = { until: S.now + 2, kmh }; SS.alert(id, 'over', L(`Bus ${id} at ${kmh} km/h in a 40 km/h zone near ${D(id).stops[Math.max(0, Math.min(4, b.idx))].n}`, `बस ${id}: 40 किमी/घं क्षेत्र में ${kmh} किमी/घं`)); SS.notify({ to: ['transport'], title: L(`Overspeeding: Bus ${id}`, `तेज़ गति: बस ${id}`), body: L(`${kmh} km/h in a 40 km/h zone. Driver ${D(id).driver} alerted on the dashboard buzzer.`, `${kmh} किमी/घं। चालक ${D(id).driver} को सचेत किया गया।`), kind: 'alert', from: 'system' }); };
SS.deviate = id => { const S = SS.S, b = B(id); b.dev = { until: S.now + 5, dx: 26, dy: -20 }; SS.alert(id, 'dev', L(`Bus ${id} is about 700 m off its approved route near ${D(id).stops[Math.max(0, Math.min(4, b.idx + 1))].n}`, `बस ${id} स्वीकृत मार्ग से लगभग 700 मी. दूर`)); SS.notify({ to: ['transport'], title: L(`Route deviation: Bus ${id}`, `मार्ग विचलन: बस ${id}`), body: L(`Off the approved route for over 2 minutes. Call driver ${D(id).driver}: ${D(id).dPhone}.`, `2 मिनट से अधिक समय से मार्ग से बाहर।`), kind: 'alert', from: 'system' }); };

SS.step = dt => {
  const S = SS.S, prev = S.now; S.now += dt;
  for (const sc of S.script) if (!sc.done && S.now >= sc.at) { sc.done = true; const b = B(sc.bus); if (b.state !== 'run') continue; if (sc.k === 'delay') SS.reportDelay(sc.bus, sc.m, sc.r); else if (sc.k === 'over') SS.overspeed(sc.bus, sc.kmh); else SS.deviate(sc.bus); }
  for (const b of S.buses) {
    const d = D(b.id);
    if (b.state === 'idle' && b.trip === 'am' && S.now >= d.amStart) { if (b.id !== 4) startTrip(b, false); else if (b.started) startTrip(b, true); else if (S.now >= d.amStart + 2) startTrip(b, false); }
    if (b.pend && S.now >= b.pend.until) { const k = b.pend.k; if (k === 'school') schoolIn(b, false); else if (k === 'board') SS.confirmBoard(students.filter(s => s.bus === 4 && S.j[s.id].st === 'atStop').map(s => s.id), false); else students.filter(s => s.bus === 4 && S.j[s.id].st === 'atStopPM').forEach(s => SS.confirmDrop(s.id, 0, false)); b.pend = null; }
    if (b.state === 'atSchool' && !b.pend && S.now >= d.pmStart && (b.id !== 4 || S.now >= d.pmStart + 3 || b.pmGo)) { b.trip = 'pm'; b.lvl = 0; b.delay = 0; b.haltUntil = 0; startTrip(b, !!b.pmGo); }
    if (b.state !== 'run') continue;
    b.delay += Math.max(0, Math.min(S.now, b.haltUntil) - prev);
    const w = wps(b);
    while (b.state === 'run' && b.idx < w.length - 1 && S.now - b.delay >= w[b.idx + 1].t) { b.idx++; arrive(b, b.idx); }
    if (b.state === 'run') { const l = Math.floor(SS.proj(b) / S.settings.threshold); if (l > b.lvl) { b.lvl = l; delayNotice(b); } }
  }
  if (S.now >= hm(15, 30)) { S.playing = false; }
};
SS.jump = t => { const S = SS.S; const keep = { lang: S.lang, role: S.role, speed: S.speed }; if (t < S.now) { SS.S = freshState(); Object.assign(SS.S, keep); } while (SS.S.now < t) SS.step(Math.min(.25, t - SS.S.now)); SS.S.toasts = []; SS.emit(); };
SS.reset = () => { const S = SS.S; const keep = { lang: S.lang, role: S.role }; SS.S = freshState(); Object.assign(SS.S, keep); SS.emit(); };

/* ---------- derived helpers ---------- */
SS.attStatus = (id, d) => { const S = SS.S, s = SS.stu(id); if (d === TODAY) { if (onLeave(id)) return 'LV'; if (s.sec === '7B' && S.attToday7B && S.att7BMarked != null) return S.attToday7B[id]; return null; } if (S.leaves.some(l => l.stu === id && l.status === 'Approved' && l.from <= d && l.to >= d)) return 'LV'; return (S.attHist[id] || {})[d] || null; };
SS.marksOf = id => SS.S.marks[id];
SS.classAvg = (sec, ex, sub) => { const ids = students.filter(s => s.sec === sec).map(s => s.id); const v = ids.map(i => SS.S.marks[i][ex][sub]).filter(x => x != null); return v.reduce((a, b) => a + b, 0) / v.length; };
SS.feeTotals = () => { const S = SS.S; let due = 0, col = 0, pend = 0, over = 0; students.forEach(s => S.fees[s.id].forEach(q => { if (q.due <= '2026-12-31') { due += q.amt; if (q.paid) col += q.amt; else { pend += q.amt; if (q.due < TODAY) over += q.amt; } } })); return { due, col, pend, over }; };
SS.kidsOn = kidsOn;
})();
