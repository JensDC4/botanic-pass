// Botanic check-in prototype: shared demo data and logic.
// All names are fictional. Nothing is sent to a server; everything stays in this browser (localStorage).
(function () {
  const DAY = 864e5;
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const daysAgo = n => new Date(today0().getTime() - n * DAY);
  const birthdayToday = year => { const d = new Date(); return new Date(year, d.getMonth(), d.getDate()); };

  // Ledenbestand zoals het Excel-bestand het zou aanleveren (voorbeelden)
  const MEMBERS = [
    { code: 'BHC-TEST01', first: 'Jens', member: 'De Clerck Jens', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(120), birthday: new Date(1990, 2, 14), visits: 41, last: 2, story: 'Founding member: gold badge and a quote', founding: true },
    { code: 'BHC-DEMO02', first: 'Sofie', member: 'Peeters Sofie', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(200), birthday: birthdayToday(1984), visits: 63, last: 4, story: 'Birthday today' },
    { code: 'BHC-DEMO03', first: 'Tom', member: 'Janssens Tom', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(300), birthday: new Date(1979, 7, 2), visits: 99, last: 1, story: 'Reaches visit 100' },
    { code: 'SPA-DEMO04', first: 'Lotte', member: 'Willems Lotte', type: 'Spa', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(3), birthday: new Date(1995, 10, 20), visits: 0, last: null, story: 'First visit ever' },
    { code: 'BHC-DEMO05', first: 'Pieter', member: 'Maes Pieter', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(400), birthday: new Date(1969, 4, 9), visits: 152, last: 34, story: 'Back after 34 days' },
    { code: 'BHC-DEMO06', first: 'Elke', member: 'Claes Elke', type: 'BHC', signed: 'yes', season: 'yes', paid: 'no', signedDate: daysAgo(6), birthday: new Date(1988, 0, 27), visits: 2, last: 3, story: 'Signed, not paid yet, within grace period' },
    { code: 'SPA-DEMO07', first: 'Bart', member: 'Wouters Bart', type: 'Spa', signed: 'yes', season: 'yes', paid: 'no', signedDate: daysAgo(22), birthday: new Date(1975, 8, 30), visits: 11, last: 9, story: '15-day grace period expired' },
    { code: 'BHC-DEMO08', first: 'An', member: 'Goossens An', type: 'BHC', signed: 'yes', season: 'no', paid: 'no', signedDate: daysAgo(380), birthday: new Date(1981, 11, 1), visits: 87, last: 40, story: 'Season contract not signed' }
  ];

  const QUOTES = [
    'Every workout is a vote for who you want to become.',
    'You do not need to be perfect, just consistent.',
    'Getting stronger is a form of self-care too.',
    'The hardest part is done: you showed up.',
    'Small steps, every week. That is how you build something that lasts.',
    'Train today, thank yourself tomorrow.',
    'Movement is the best medicine you can prescribe yourself.',
    'No rush. Just direction.',
    'Showing up today is already a win.',
    'Your body remembers every time you showed up.',
    'Focus on how you feel, not only on how you look.',
    'Consistency beats motivation. Every time.',
    'Recovery is training too. The sauna is ready when you are.',
    'Train hard, rest even better. A massage does the rest.',
    'How fit are you really? Ask about a Technogym Check-up.',
    'Goals come faster with a plan. Our personal trainers are happy to help.',
    'A long, healthy life starts with measuring. Discover our longevity programme.',
    'Need a moment to yourself? The spa is just a few steps away.'
  ];

  const MILESTONES = { 1: null, 10: 'Ten visits! The habit is taking hold.', 25: 'Twenty-five visits. You are on a roll.', 50: 'Fifty visits. That is no coincidence any more.', 75: 'Seventy-five visits. Impressive.', 100: 'One hundred visits. That is dedication.', 150: 'One hundred and fifty. You are part of the furniture.', 200: 'Two hundred visits. Hats off.', 250: 'Two hundred and fifty. An example to many.', 300: 'Three hundred visits. What a run.', 365: 'Three hundred and sixty-five: a full year of visits.', 400: 'Four hundred visits. Legendary.', 500: 'Five hundred visits. Botanic is your second home.', 750: 'Seven hundred and fifty. Unheard of.', 1000: 'One thousand visits. Words fall short.' };

  const KEY = 'botanic-kiosk-demo-v2';
  const GRACE_DAYS = 15;
  const RETURN_DAYS = 21;
  const DUP_MINUTES = 120;

  const fresh = () => {
    const stats = {};
    for (const m of MEMBERS) {
      stats[m.code] = { visits: m.visits, last: m.last == null ? null : daysAgo(m.last).getTime() + 18 * 3600e3, first: m.visits ? daysAgo(500).getTime() : null };
    }
    return { stats, checkins: history(), dupBlock: true, daypasses: seedDayPasses() };
  };

  // Sample history of the last 28 days (fictional), so the reports have something to show
  const history = () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const valid = MEMBERS.filter(m => m.paid === 'yes' && m.season === 'yes' && m.visits > 0);
    const out = [];
    for (let d = 28; d >= 1; d--) {
      const day = daysAgo(d), weekend = [0, 6].includes(day.getDay());
      const n = 2 + Math.floor(rnd() * (weekend ? 4 : 7));
      for (let i = 0; i < n; i++) {
        const m = valid[Math.floor(rnd() * valid.length)];
        const slots = weekend ? [9, 10, 10, 11, 11, 12] : [7, 7, 8, 8, 9, 12, 12, 13, 17, 18, 18, 19, 19, 20];
        const h = slots[Math.floor(rnd() * slots.length)], min = Math.floor(rnd() * 60);
        const ts = day.getTime() + h * 3600e3 + min * 60e3;
        out.push({ id: 'h' + ts + i, ts, code: m.code, mid: m.code, name: m.member, type: m.type, founding: !!m.founding, status: 'OK', note: '', handled: true, sample: true });
      }
      if (rnd() < 0.25) { const ts = day.getTime() + 18 * 3600e3 + 10 * 60e3; out.push({ id: 'h' + ts + 'r', ts, code: 'SPA-DEMO07', mid: 'SPA-DEMO07', name: 'Wouters Bart', type: 'Spa', status: 'Grace period expired', note: '', handled: true, sample: true }); }
      if (rnd() < 0.3) { const ts = day.getTime() + 11 * 3600e3; out.push({ id: 'h' + ts + 'd', ts, code: 'DAY-OLD' + d, mid: null, name: 'Day pass guest', type: 'Day pass', partner: 'OPUS House', status: 'OK', note: 'OPUS House', handled: true, sample: true }); }
    }
    return out.sort((a, b) => b.ts - a.ts);
  };
  const isoDay = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const seedDayPasses = () => [
    { code: 'DAY-OPUS01', name: 'Emma Verhoeven', partner: 'OPUS House', date: isoDay(new Date()), created: Date.now(), used: null },
    { code: 'DAY-OPUS02', name: 'Lucas Dubois', partner: 'OPUS House', date: isoDay(daysAgo(1)), created: daysAgo(3).getTime(), used: daysAgo(1).getTime() + 10.5 * 3600e3 },
    { code: 'DAY-OPUS03', name: 'Nora Smets', partner: 'OPUS House', date: isoDay(daysAgo(-1)), created: Date.now(), used: null }
  ];
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.stats) return s; } catch (e) {}
    const s = fresh(); save(s); return s;
  };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const reset = () => { const s = fresh(); save(s); return s; };

  const isBirthday = m => { const t = new Date(); return m.birthday && m.birthday.getMonth() === t.getMonth() && m.birthday.getDate() === t.getDate(); };
  const fmt = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  // De regel uit het bouwplan
  const evaluate = m => {
    if (!m) return { ok: false, status: 'Unknown code' };
    if (m.signed !== 'yes' || m.season !== 'yes') return { ok: false, status: 'Contract not signed' };
    if (m.paid === 'yes') return { ok: true, status: 'OK' };
    const until = new Date(m.signedDate.getTime() + GRACE_DAYS * DAY);
    if (today0() <= until) return { ok: true, status: 'OK', note: 'Grace period until ' + fmt(until) + ', not paid yet' };
    return { ok: false, status: 'Grace period expired', note: 'Signed on ' + fmt(m.signedDate) + ', not paid' };
  };

  // Current code per member (after "New QR") and replaced codes
  const currentCode = (s, m) => (s.codes && s.codes[m.code]) || m.code;
  const findMember = (s, code) => MEMBERS.find(m => currentCode(s, m) === code) || null;
  const randomCode = prefix => {
    const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let out = '';
    const r = new Uint32Array(6); crypto.getRandomValues(r);
    for (const n of r) out += a[n % a.length];
    return prefix + '-' + out;
  };
  const newQR = id => {
    const s = load(); const m = MEMBERS.find(x => x.code === id); if (!m) return null;
    s.codes = s.codes || {}; s.retired = s.retired || {};
    const old = currentCode(s, m);
    const fresh = randomCode(m.type === 'Spa' ? 'SPA' : 'BHC');
    s.codes[m.code] = fresh;
    s.retired[old] = { id: m.code, name: m.member, ts: Date.now() };
    save(s);
    return { member: m, old, code: fresh, link: 'https://pass.dc-coaching.be/#' + [fresh, m.first, m.type === 'Spa' ? 'spa' : 'bhc'].concat(m.founding ? ['f'] : []).join('~') };
  };
  const time = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const checkIn = code => {
    const s = load();
    const clean = String(code || '').trim().toUpperCase();
    const now = Date.now();
    if (clean.startsWith('DAY-')) return dayPassCheckIn(s, clean, now);
    const m = findMember(s, clean);
    let ev = evaluate(m);
    const retired = !m && s.retired && s.retired[clean];
    if (retired) ev = { ok: false, status: 'Unknown code', note: 'Replaced code of ' + retired.name + ' (since ' + fmt(retired.ts) + ' ' + time(retired.ts) + ')' };

    // Fraud signal: this member already checked in within 2 hours
    const earlier = m && ev.ok && s.checkins.find(c => c.mid === m.code && c.status === 'OK' && now - c.ts < DUP_MINUTES * 60e3);
    if (earlier && s.dupBlock !== false) ev = { ok: false, status: 'Code used twice', note: 'Already checked in at ' + time(earlier.ts) + ' · possibly shared code' };

    const st = m ? s.stats[m.code] : null;
    const daysAway = st && st.last ? Math.floor((today0() - new Date(new Date(st.last).setHours(0, 0, 0, 0))) / DAY) : null;
    let visits = st ? st.visits : 0;
    if (m && ev.ok) {
      visits += 1;
      s.stats[m.code] = { visits, last: now, first: (st && st.first) || now };
    }
    s.checkins.unshift({ id: now + '-' + Math.random().toString(36).slice(2, 6), ts: now, code: clean || '?', mid: m ? m.code : null, name: m ? m.member : 'Unknown code', type: m ? m.type : '', founding: !!(m && m.founding), status: ev.status, note: ev.note || (daysAway >= RETURN_DAYS && ev.ok ? 'Back after ' + daysAway + ' days' : ''), handled: ev.ok, birthday: m ? isBirthday(m) : false });
    s.checkins = s.checkins.slice(0, 3000);
    save(s);

    // Message priority: birthday, milestone, first visit, return, quote
    let kind = 'quote', title = 'Welcome, ' + (m ? m.first : ''), text = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    if (m && ev.ok) {
      if (isBirthday(m)) { kind = 'birthday'; title = 'Happy birthday, ' + m.first + '!'; text = 'The whole Botanic team wishes you a wonderful day.'; }
      else if (visits === 1) { kind = 'first'; title = 'Welcome to Botanic, ' + m.first; text = 'So glad you are here. This is the start of something good.'; }
      else if (visits in MILESTONES) { kind = 'milestone'; title = 'Visit number ' + visits + '!'; text = MILESTONES[visits] + ' Congratulations, ' + m.first + '.'; }
      else if (daysAway != null && daysAway >= RETURN_DAYS) { kind = 'return'; title = 'Great to see you again, ' + m.first; text = 'Every restart counts. Welcome back.'; }
    }
    return { ok: ev.ok, status: ev.status, code: clean, founding: !!(m && m.founding), member: m, visits, kind, title, text };
  };

  const dayLink = p => 'https://pass.dc-coaching.be/#' + [p.code, encodeURIComponent(p.name || 'Guest'), 'day', p.date].join('~');
  const createDayPass = ({ name, partner, date }) => {
    const s = load(); s.daypasses = s.daypasses || [];
    const p = { code: randomCode('DAY'), name: (name || '').trim() || 'Guest', partner: partner || 'OPUS House', date: date || isoDay(new Date()), created: Date.now(), used: null };
    s.daypasses.unshift(p); save(s);
    return Object.assign({ link: dayLink(p) }, p);
  };
  const dayPassCheckIn = (s, code, now) => {
    const p = (s.daypasses || []).find(x => x.code === code);
    let ok = false, status, note = '';
    if (!p) status = 'Unknown code';
    else if (p.used) { status = 'Day pass already used'; note = 'Used on ' + fmt(p.used) + ' at ' + time(p.used) + ' · ' + p.partner; }
    else if (p.date !== isoDay(now)) { status = 'Day pass not valid today'; note = 'Valid on ' + fmt(p.date + 'T12:00') + ' · ' + p.partner; }
    else { ok = true; status = 'OK'; note = p.partner; p.used = now; }
    s.checkins.unshift({ id: now + '-' + Math.random().toString(36).slice(2, 6), ts: now, code, mid: null, name: p ? p.name + ' (day pass)' : 'Unknown code', type: p ? 'Day pass' : '', partner: p ? p.partner : '', status, note, handled: ok });
    save(s);
    return { ok, status, code, founding: false, member: null, visits: null, kind: 'daypass', title: p ? 'Welcome, ' + p.name.split(' ')[0] : '', text: 'Enjoy your day at Botanic.' };
  };

  const handle = id => { const s = load(); const c = s.checkins.find(x => x.id === id); if (c) { c.handled = true; save(s); } };
  const setDup = v => { const s = load(); s.dupBlock = v; save(s); };

  window.BotanicDemo = { MEMBERS, QUOTES, load, save, reset, checkIn, handle, setDup, evaluate, isBirthday, fmt, KEY, newQR, currentCode, createDayPass, dayLink, isoDay };
})();
