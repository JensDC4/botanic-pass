// Botanic check-in prototype: gedeelde demogegevens en logica.
// Alle namen zijn verzonnen voorbeelden. Er wordt niets naar een server gestuurd;
// alles blijft in de browser van dit toestel (localStorage).
(function () {
  const DAY = 864e5;
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const daysAgo = n => new Date(today0().getTime() - n * DAY);
  const birthdayToday = year => { const d = new Date(); return new Date(year, d.getMonth(), d.getDate()); };

  // Ledenbestand zoals het Excel-bestand het zou aanleveren (voorbeelden)
  const MEMBERS = [
    { code: 'BHC-TEST01', first: 'Jens', member: 'De Clerck Jens', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(120), birthday: new Date(1990, 2, 14), visits: 41, last: 2, story: 'Gewoon lid: krijgt een quote' },
    { code: 'BHC-DEMO02', first: 'Sofie', member: 'Peeters Sofie', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(200), birthday: birthdayToday(1984), visits: 63, last: 4, story: 'Jarig vandaag' },
    { code: 'BHC-DEMO03', first: 'Tom', member: 'Janssens Tom', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(300), birthday: new Date(1979, 7, 2), visits: 99, last: 1, story: 'Bereikt bezoek 100' },
    { code: 'SPA-DEMO04', first: 'Lotte', member: 'Willems Lotte', type: 'Spa', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(3), birthday: new Date(1995, 10, 20), visits: 0, last: null, story: 'Eerste bezoek ooit' },
    { code: 'BHC-DEMO05', first: 'Pieter', member: 'Maes Pieter', type: 'BHC', signed: 'yes', season: 'yes', paid: 'yes', signedDate: daysAgo(400), birthday: new Date(1969, 4, 9), visits: 152, last: 34, story: 'Terug na 34 dagen' },
    { code: 'BHC-DEMO06', first: 'Elke', member: 'Claes Elke', type: 'BHC', signed: 'yes', season: 'yes', paid: 'no', signedDate: daysAgo(6), birthday: new Date(1988, 0, 27), visits: 2, last: 3, story: 'Getekend, nog niet betaald, binnen respijt' },
    { code: 'SPA-DEMO07', first: 'Bart', member: 'Wouters Bart', type: 'Spa', signed: 'yes', season: 'yes', paid: 'no', signedDate: daysAgo(22), birthday: new Date(1975, 8, 30), visits: 11, last: 9, story: 'Respijt van 15 dagen verlopen' },
    { code: 'BHC-DEMO08', first: 'An', member: 'Goossens An', type: 'BHC', signed: 'yes', season: 'no', paid: 'no', signedDate: daysAgo(380), birthday: new Date(1981, 11, 1), visits: 87, last: 40, story: 'Contract seizoen niet getekend' }
  ];

  const QUOTES = [
    'Elke training is een stem voor wie je wil worden.',
    'Je hoeft niet perfect te zijn, alleen consequent.',
    'Sterk worden is ook een vorm van zelfzorg.',
    'Het moeilijkste deel is gedaan: je bent er.',
    'Kleine stappen, elke week. Zo bouw je iets dat blijft.',
    'Vandaag trainen is morgen dankbaar zijn.',
    'Beweging is het beste medicijn dat je zelf voorschrijft.',
    'Geen haast. Wel richting.',
    'Wie vandaag komt, wint al.',
    'Je lichaam onthoudt elke keer dat je verscheen.',
    'Focus op hoe je je voelt, niet alleen op hoe je eruitziet.',
    'Consistentie verslaat motivatie. Elke keer.',
    'Herstel is ook training. De sauna staat klaar wanneer jij klaar bent.',
    'Train hard, rust nog beter. Een massage doet de rest.',
    'Weet jij hoe fit je echt bent? Vraag naar een Technogym Check-up.',
    'Doelen gaan sneller met een plan. Onze personal trainers helpen je graag.',
    'Lang gezond leven begint met meten. Ontdek ons longevity-aanbod.',
    'Even niets moeten? De spa is maar een paar stappen verder.'
  ];

  const MILESTONES = { 1: null, 10: 'Tien keer! De gewoonte zit erin.', 25: 'Vijfentwintig bezoeken. Je bent op dreef.', 50: 'Vijftig keer. Dat is geen toeval meer.', 75: 'Vijfenzeventig bezoeken. Indrukwekkend.', 100: 'Honderd bezoeken. Dat is toewijding.', 150: 'Honderdvijftig keer. Je bent een vaste waarde.', 200: 'Tweehonderd bezoeken. Chapeau.', 250: 'Tweehonderdvijftig. Een voorbeeld voor velen.', 300: 'Driehonderd bezoeken. Wat een reeks.', 365: 'Driehonderdvijfenzestig: een vol jaar aan bezoeken.', 400: 'Vierhonderd keer. Legendarisch.', 500: 'Vijfhonderd bezoeken. Botanic is je tweede thuis.', 750: 'Zevenhonderdvijftig. Ongezien.', 1000: 'Duizend bezoeken. Daar zijn geen woorden voor.' };

  const KEY = 'botanic-kiosk-demo-v1';
  const GRACE_DAYS = 15;
  const RETURN_DAYS = 21;
  const DUP_MINUTES = 120;

  const fresh = () => {
    const stats = {};
    for (const m of MEMBERS) {
      stats[m.code] = { visits: m.visits, last: m.last == null ? null : daysAgo(m.last).getTime() + 18 * 3600e3, first: m.visits ? daysAgo(500).getTime() : null };
    }
    return { stats, checkins: [], dupBlock: true };
  };
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.stats) return s; } catch (e) {}
    const s = fresh(); save(s); return s;
  };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const reset = () => { const s = fresh(); save(s); return s; };

  const isBirthday = m => { const t = new Date(); return m.birthday && m.birthday.getMonth() === t.getMonth() && m.birthday.getDate() === t.getDate(); };
  const fmt = d => new Date(d).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' });

  // De regel uit het bouwplan
  const evaluate = m => {
    if (!m) return { ok: false, status: 'Onbekende code' };
    if (m.signed !== 'yes' || m.season !== 'yes') return { ok: false, status: 'Contract niet getekend' };
    if (m.paid === 'yes') return { ok: true, status: 'OK' };
    const until = new Date(m.signedDate.getTime() + GRACE_DAYS * DAY);
    if (today0() <= until) return { ok: true, status: 'OK', note: 'Respijt tot ' + fmt(until) + ', nog niet betaald' };
    return { ok: false, status: 'Respijt verlopen', note: 'Getekend op ' + fmt(m.signedDate) + ', niet betaald' };
  };

  const checkIn = code => {
    const s = load();
    const clean = String(code || '').trim().toUpperCase();
    const m = MEMBERS.find(x => x.code === clean) || null;
    const ev = evaluate(m);
    const now = Date.now();
    const st = m ? s.stats[m.code] : null;
    const recent = m && s.checkins.find(c => c.code === m.code && now - c.ts < DUP_MINUTES * 60e3);
    const isNew = !(s.dupBlock && recent);
    const daysAway = st && st.last ? Math.floor((today0() - new Date(new Date(st.last).setHours(0, 0, 0, 0))) / DAY) : null;

    let visits = st ? st.visits : 0;
    if (m && ev.ok && isNew) {
      visits += 1;
      s.stats[m.code] = { visits, last: now, first: st.first || now };
    }
    if (!m || isNew) {
      s.checkins.unshift({ id: now + '-' + Math.random().toString(36).slice(2, 6), ts: now, code: clean || '?', name: m ? m.member : 'Onbekende code', type: m ? m.type : '', status: ev.status, note: ev.note || (daysAway >= RETURN_DAYS && ev.ok ? 'Terug na ' + daysAway + ' dagen' : ''), handled: ev.ok, birthday: m ? isBirthday(m) : false });
      s.checkins = s.checkins.slice(0, 200);
    }
    save(s);

    // Boodschap met voorrang: verjaardag, mijlpaal, eerste bezoek, terugkeer, quote
    let kind = 'quote', title = 'Welkom, ' + (m ? m.first : ''), text = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    if (m && ev.ok) {
      if (!isNew) { kind = 'again'; title = 'Welkom terug, ' + m.first; text = 'Je was vandaag al ingecheckt. Fijne training!'; }
      else if (isBirthday(m)) { kind = 'birthday'; title = 'Gelukkige verjaardag, ' + m.first + '!'; text = 'Het hele Botanic-team wenst je een prachtige dag.'; }
      else if (visits === 1) { kind = 'first'; title = 'Welkom bij Botanic, ' + m.first; text = 'Fijn dat je er bent. Dit is het begin van iets moois.'; }
      else if (visits in MILESTONES) { kind = 'milestone'; title = 'Bezoek nummer ' + visits + '!'; text = MILESTONES[visits] + ' Proficiat, ' + m.first + '.'; }
      else if (daysAway != null && daysAway >= RETURN_DAYS) { kind = 'return'; title = 'Fijn je terug te zien, ' + m.first; text = 'Elke start telt. Welkom terug.'; }
    }
    return { ok: ev.ok, status: ev.status, code: clean, member: m, visits, kind, title, text, isNew };
  };

  const handle = id => { const s = load(); const c = s.checkins.find(x => x.id === id); if (c) { c.handled = true; save(s); } };
  const setDup = v => { const s = load(); s.dupBlock = v; save(s); };

  window.BotanicDemo = { MEMBERS, QUOTES, load, save, reset, checkIn, handle, setDup, evaluate, isBirthday, fmt, KEY };
})();
