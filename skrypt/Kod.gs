/**
 * Obiady: logowanie Google oraz wymiana danych między aplikacją a arkuszem.
 * Wklej w arkuszu „Agent obiadowy – baza”: Rozszerzenia > Apps Script.
 *
 * Ustawienia projektu > Właściwości skryptu:
 *   KLIENT_ID  identyfikator klienta z Google Cloud
 *   DOMOWNICY  np. mama=adres1@gmail.com, tata=adres2@gmail.com, syn=adres3@gmail.com
 */
const DNI_SESJI = 30;

function doGet() {
  return odpowiedz_({ ok: true, wiadomosc: 'Skrypt działa' });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.akcja === 'loguj') return odpowiedz_(loguj_(d.token));
    const osoba = sprawdzSesje_(d.sesja);
    if (d.akcja === 'sync') return odpowiedz_(sync_(osoba, d.zmiany, d.dziennik));
    throw new Error('Nieznana akcja');
  } catch (blad) {
    console.error(blad);
    return odpowiedz_({ ok: false, blad: blad.message, kod: blad.kod || '' });
  }
}

function odpowiedz_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- logowanie ----------
function loguj_(token) {
  const dane = sprawdzTokenGoogle_(token);
  const osoba = ktoTo_(dane.email);
  zapiszLogowanie_(osoba);
  const tresc = Utilities.base64EncodeWebSafe(JSON.stringify({ email: dane.email, do: Date.now() + DNI_SESJI * 864e5 }));
  return { ok: true, osoba: osoba, sesja: tresc + '.' + podpisz_(tresc) };
}

function ktoTo_(email) {
  const lista = wlasciwosc_('DOMOWNICY').split(',').map(function (x) { return x.split('=').map(function (y) { return y.trim(); }); });
  const wpis = lista.find(function (x) { return x[1] && x[1].toLowerCase() === String(email).toLowerCase(); });
  if (!wpis) throw bladSesji_('To konto nie należy do listy domowników');
  return wpis[0];
}

function sprawdzSesje_(sesja) {
  const c = String(sesja || '').split('.');
  if (c.length !== 2 || podpisz_(c[0]) !== c[1]) throw bladSesji_('Zaloguj się ponownie');
  const s = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(c[0])).getDataAsString());
  if (s.do < Date.now()) throw bladSesji_('Zaloguj się ponownie');
  return ktoTo_(s.email); // usunięcie z listy odbiera dostęp od razu
}

function bladSesji_(tekst) {
  const b = new Error(tekst);
  b.kod = 'sesja';
  return b;
}

function podpisz_(tekst) {
  const p = PropertiesService.getScriptProperties();
  let k = p.getProperty('KLUCZ_SESJI');
  if (!k) {
    const blokada = LockService.getScriptLock();
    blokada.waitLock(10000);
    try {
      k = p.getProperty('KLUCZ_SESJI');
      if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('KLUCZ_SESJI', k); }
    } finally { blokada.releaseLock(); }
  }
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(tekst, k));
}

/** Sprawdza podpis Google (RS256), odbiorcę, wystawcę i termin ważności. */
function sprawdzTokenGoogle_(token) {
  const c = String(token || '').split('.');
  if (c.length !== 3) throw new Error('Nieprawidłowe logowanie');
  const json = function (x) { return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(x)).getDataAsString()); };
  const naglowek = json(c[0]), dane = json(c[1]);
  if (naglowek.alg !== 'RS256') throw new Error('Nieprawidłowe logowanie');
  const klucz = kluczeGoogle_(naglowek.kid);
  if (!klucz || !podpisPoprawny_(c[0] + '.' + c[1], c[2], klucz)) throw new Error('Nieprawidłowy podpis logowania');
  if (dane.aud !== wlasciwosc_('KLIENT_ID')) throw new Error('Logowanie pochodzi z innej aplikacji');
  if (['accounts.google.com', 'https://accounts.google.com'].indexOf(dane.iss) < 0) throw new Error('Nieprawidłowe logowanie');
  if (!(dane.exp * 1000 > Date.now())) throw new Error('Logowanie wygasło, spróbuj ponownie');
  if (dane.email_verified !== true) throw new Error('Adres e-mail nie jest potwierdzony');
  return dane;
}

function kluczeGoogle_(kid) {
  const pamiec = CacheService.getScriptCache();
  const znajdz = function (t) { return JSON.parse(t).keys.find(function (k) { return k.kid === kid; }); };
  const stare = pamiec.get('klucze');
  const k = stare && znajdz(stare);
  if (k) return k;
  const nowe = UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/certs').getContentText();
  pamiec.put('klucze', nowe, 3600);
  return znajdz(nowe);
}

function podpisPoprawny_(tekst, podpis, klucz) {
  const hex = function (b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); };
  const liczba = function (x) { return BigInt('0x' + hex(Utilities.base64DecodeWebSafe(x))); };
  const n = liczba(klucz.n), dl = Utilities.base64DecodeWebSafe(klucz.n).length;
  let e = liczba(klucz.e), p = liczba(podpis), w = BigInt(1);
  if (p >= n) return false;
  while (e > BigInt(0)) { if (e & BigInt(1)) w = w * p % n; p = p * p % n; e >>= BigInt(1); }
  const skrot = hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tekst, Utilities.Charset.UTF_8));
  const koniec = '003031300d060960864801650304020105000420' + skrot;
  const wzor = '0001' + 'f'.repeat(dl * 2 - 4 - koniec.length) + koniec;
  return w.toString(16).padStart(dl * 2, '0') === wzor;
}

function wlasciwosc_(n) {
  const w = PropertiesService.getScriptProperties().getProperty(n);
  if (!w) throw new Error('Brak właściwości skryptu ' + n);
  return w.trim();
}

// ---------- wymiana danych z aplikacją ----------
const JEDNOSTKI = ['szt.', 'g', 'kg', 'ml', 'l', 'opak.'];
const MIEJSCA = ['Lodówka', 'Zamrażarka', 'Spiżarnia'];
// dział sklepu -> [kategoria w spiżarni, miejsce]; null = produkty codzienne, których nie śledzimy w spiżarni
const DZIALY = {
  'Warzywa i owoce': null, 'Mięso i ryby': null, 'Nabiał i jajka': null, 'Pieczywo': null, 'Przyprawy i tłuszcze': null,
  'Produkty suche': ['Zboża i makarony', 'Spiżarnia'],
  'Konserwy i sosy': ['Konserwy i słoiki', 'Spiżarnia'], 'Mrożonki': ['Mrożonki', 'Zamrażarka'],
  'Chemia i dom': ['Inne', 'Spiżarnia'], 'Inne': ['Inne', 'Spiżarnia']
};
const STANY = { '': '', kupione: 'Kupione', niepotrzebne: 'Niepotrzebne' };
const STATUSY = { '': 'Zaplanowane', ugotowane: 'Ugotowane', 'pominięte': 'Pominięte' };

function sync_(osoba, zmiany, zdarzenia) {
  const bledy = [], wpisy = [];
  zmiany = Array.isArray(zmiany) ? zmiany : [];
  zdarzenia = Array.isArray(zdarzenia) ? zdarzenia : [];
  if (!zmiany.length && !zdarzenia.length) return { ok: true, bledy: bledy, stan: stan_(osoba) };
  const blokada = LockService.getScriptLock();
  blokada.waitLock(20000); // zapisy z telefonów idą po kolei
  try {
    const pamiec = CacheService.getScriptCache();
    zmiany.slice(0, 50).forEach(function (z) {
      const klucz = 'zm-' + String(z.id).slice(0, 80);
      if (pamiec.get(klucz)) return; // ta zmiana dotarła już wcześniej
      try {
        if (!Object.prototype.hasOwnProperty.call(ZMIANY, z.typ)) throw new Error('nieznana zmiana');
        const opis = ZMIANY[z.typ](z.d || {}, osoba);
        if (opis) wpisy.push([chwila_(z.kiedy), osoba, opis[0], opis[1]]);
      } catch (b) {
        console.error(z.typ, b);
        bledy.push(b.message);
      }
      pamiec.put(klucz, '1', 21600);
    });
    zdarzenia.slice(0, 50).forEach(function (z) {
      const klucz = 'zm-' + String(z.id).slice(0, 80);
      if (pamiec.get(klucz) || !Object.prototype.hasOwnProperty.call(ZDARZENIA, z.co)) return;
      wpisy.push([chwila_(z.kiedy), osoba, ZDARZENIA[z.co], String(z.sz || '').slice(0, 100)]);
      pamiec.put(klucz, '1', 21600);
    });
    dziennik_(wpisy);
    SpreadsheetApp.flush();
    return { ok: true, bledy: bledy, stan: stan_(osoba) };
  } finally { blokada.releaseLock(); }
}

// ---------- dziennik używania aplikacji (zakładka „Dziennik”) ----------
const ZDARZENIA = {
  otwarcie: 'Otwarcie aplikacji', kalendarz: 'Wejście: Kalendarz', danie: 'Wejście: Przepis', zakupy: 'Wejście: Zakupy',
  obecnosc: 'Wejście: Obecność', spizarnia: 'Wejście: Spiżarnia', wylogowanie: 'Wylogowanie'
};

/** Dopisuje wiersze [kiedy, kto, czynność, szczegóły]. Błąd dziennika nigdy nie zatrzymuje aplikacji. */
function dziennik_(wpisy) {
  if (!wpisy.length) return;
  try {
    const karta = SpreadsheetApp.getActive().getSheetByName('Dziennik'), w = karta.getLastRow() + 1;
    wpisy.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    if (w + wpisy.length > karta.getMaxRows()) karta.insertRowsAfter(karta.getMaxRows(), 1000);
    karta.getRange(w, 1, wpisy.length, 4).setValues(wpisy.map(function (x) { return [x[0], x[1], x[2], x[3] ? "'" + x[3] : '']; }));
  } catch (b) { console.error('dziennik', b); }
}

function zapiszLogowanie_(osoba) {
  const blokada = LockService.getScriptLock();
  if (!blokada.tryLock(5000)) return;
  try { dziennik_([[teraz_(), osoba, 'Logowanie', '']]); } finally { blokada.releaseLock(); }
}

/** Czas czynności z telefonu, bo bez internetu zmiany docierają później. */
function chwila_(ms) {
  const teraz = Date.now(), dobry = typeof ms === 'number' && ms > teraz - 7 * 864e5 && ms < teraz + 6e4;
  return Utilities.formatDate(new Date(dobry ? ms : teraz), strefa_(), 'yyyy-MM-dd HH:mm:ss');
}

// Każda zmiana zwraca opis do dziennika: [czynność, szczegóły].
const ZMIANY = {
  kupno: function (d, osoba) {
    const t = tabela_('Lista zakupów'), i = pozycja_(t, d.id), w = t.wiersze[i];
    const nowy = zListy_(d.st, STANY), stary = String(w['Stan'] || '');
    if (nowy === stary) return;
    t.ustaw(i, { 'Stan': nowy, 'Kto': nowy === 'Kupione' ? osoba : '', 'Kiedy': nowy ? teraz_() : '' });
    // dopisane ręcznie zapasy po zakupie trafiają do spiżarni, a po odznaczeniu z niej znikają
    if (w['Dopisane'] && DZIALY[w['Dział']] && (nowy === 'Kupione' || stary === 'Kupione')) doSpizarni_(w, nowy === 'Kupione' ? 1 : -1);
    return ['Zakupy: ' + (nowy ? nowy.toLowerCase() : 'przywrócone na listę'), String(w['Produkt'])];
  },
  dopisz: function (d, osoba) {
    const t = tabela_('Lista zakupów'), id = tekst_(d.id, 80);
    if (t.wiersze.some(function (w) { return String(w['ID']) === id; })) return;
    t.dodaj({ 'ID': "'" + id, 'Tydzień': poniedzialek_(d.t), 'Produkt': "'" + tekst_(d.n, 60), 'Ilość': liczba_(d.q, 0.001), 'Jednostka': zTablicy_(d.j, JEDNOSTKI),
      'Dział': zTablicy_(d.dz, Object.keys(DZIALY)), 'Dopisane': osoba });
    return ['Zakupy: dopisany produkt', d.n];
  },
  usun: function (d) {
    const t = tabela_('Lista zakupów'), i = pozycja_(t, d.id);
    if (!t.wiersze[i]['Dopisane']) throw new Error('produktu z przepisu nie można usunąć');
    t.karta.deleteRow(i + 2);
    return ['Zakupy: usunięty produkt', String(t.wiersze[i]['Produkt'])];
  },
  status: function (d) {
    const t = tabela_('Plan tygodnia'), dzien = data_(d.d), st = zListy_(d.st, STATUSY);
    const i = t.wiersze.findIndex(function (w) { return iso_(w['Data']) === dzien; });
    if (i < 0) throw new Error('brak obiadu w planie na ' + dzien);
    t.ustaw(i, { 'Status': st });
    return ['Obiad: ' + st.toLowerCase(), t.wiersze[i]['Danie'] + ', ' + dzien];
  },
  ocena: function (d, osoba) {
    const id = tekst_(d.r, 20), g = liczba_(d.g, 0);
    if (g > 5 || g % 1) throw new Error('nieprawidłowa ocena');
    const przepis = tabela_('Przepisy').wiersze.find(function (w) { return String(w['ID']) === id; });
    if (!przepis) throw new Error('nie ma takiego przepisu');
    const t = tabela_('Oceny'), i = t.wiersze.findIndex(function (w) { return String(w['ID przepisu']) === id && w['Osoba'] === osoba; });
    const o = { 'ID przepisu': id, 'Osoba': osoba, 'Ocena': g || '', 'Komentarz': d.k ? "'" + String(d.k).trim().slice(0, 300) : '', 'Data': iso_(new Date()) };
    if (i < 0) t.dodaj(o); else t.ustaw(i, o);
    return ['Ocena dania', przepis['Nazwa'] + ': ' + (g ? g + ' z 5' : 'bez gwiazdek') + (d.k ? ', z komentarzem' : '')];
  },
  obecnosc: function (d) {
    const dzien = data_(d.d), osoby = osoby_(), t = tabela_('Harmonogram tygodnia'), o = {};
    zTablicy_(d.o, osoby);
    const opis = ['Obecność: zmiana', duza_(d.o) + ' ' + (d.jest ? 'je' : 'nie je') + ', ' + dzien];
    const i = t.wiersze.findIndex(function (w) { return iso_(w['Data']) === dzien; });
    if (i >= 0) { o[duza_(d.o)] = !!d.jest; t.ustaw(i, o); return opis; }
    osoby.forEach(function (x) { o[duza_(x)] = x === d.o ? !!d.jest : (Array.isArray(d.je) && d.je.indexOf(x) >= 0); });
    o['Data'] = dzien;
    o['Dzień'] = nazwaDnia_(dzien);
    t.dodaj(o);
    return opis;
  },
  sp: function (d) {
    const t = tabela_('Spiżarnia'), i = wSpizarni_(t, d);
    if (i < 0) throw new Error('nie ma już w spiżarni: ' + d.n);
    t.ustaw(i, { 'Ilość': Math.max(0, okr_(Number(t.wiersze[i]['Ilość'] || 0) + liczba_(d.zm, -1e5))), 'Ostatnia aktualizacja': iso_(new Date()) });
    return ['Spiżarnia: zmiana ilości', d.n + ': ' + (d.zm > 0 ? '+' : '') + String(d.zm).replace('.', ',') + ' ' + d.j];
  },
  spnowy: function (d) {
    const t = tabela_('Spiżarnia'), i = wSpizarni_(t, d), q = liczba_(d.q, 0.001), dzis = iso_(new Date());
    if (i >= 0) t.ustaw(i, { 'Ilość': okr_(Number(t.wiersze[i]['Ilość'] || 0) + q), 'Ostatnia aktualizacja': dzis });
    else t.dodaj({ 'Produkt': "'" + tekst_(d.n, 60), 'Kategoria': 'Inne', 'Miejsce': zTablicy_(d.m, MIEJSCA), 'Ilość': q, 'Jednostka': zTablicy_(d.j, JEDNOSTKI), 'Ostatnia aktualizacja': dzis });
    return ['Spiżarnia: dodany produkt', d.n];
  }
};

function pozycja_(t, id) {
  const i = t.wiersze.findIndex(function (w) { return w['ID'] !== '' && String(w['ID']) === String(id); });
  if (i < 0) throw new Error('tego produktu nie ma już na liście');
  return i;
}

function wSpizarni_(t, d) {
  return t.wiersze.findIndex(function (w) {
    return maly_(w['Produkt']) === maly_(d.n) && String(w['Jednostka']) === String(d.j) && String(w['Miejsce']) === String(d.m);
  });
}

function doSpizarni_(p, znak) {
  const t = tabela_('Spiżarnia'), dzis = iso_(new Date());
  for (let i = 0; i < t.wiersze.length; i++) {
    const w = t.wiersze[i];
    if (maly_(w['Produkt']) !== maly_(p['Produkt'])) continue;
    const q = przelicz_(Number(p['Ilość']), p['Jednostka'], w['Jednostka']);
    if (q === null) continue;
    t.ustaw(i, { 'Ilość': Math.max(0, okr_(Number(w['Ilość'] || 0) + znak * q)), 'Ostatnia aktualizacja': dzis });
    return;
  }
  const k = DZIALY[p['Dział']];
  if (znak > 0) t.dodaj({ 'Produkt': "'" + p['Produkt'], 'Kategoria': k[0], 'Miejsce': k[1], 'Ilość': p['Ilość'], 'Jednostka': p['Jednostka'], 'Ostatnia aktualizacja': dzis });
}

function przelicz_(q, z, na) {
  if (z === na) return q;
  const m = { 'g>kg': 0.001, 'kg>g': 1000, 'ml>l': 0.001, 'l>ml': 1000 }[z + '>' + na];
  return m ? q * m : null;
}

/** Dane dla aplikacji. Zakładka „Rodzina” z informacjami o zdrowiu nigdy nie jest tu czytana. */
function stan_(osoba) {
  const osoby = osoby_(), dzis = iso_(new Date()), odPlan = przesun_(dzis, -186), odZak = przesun_(poniedzialek_(dzis), -21);
  const tygodnie = {}, plan = {}, przepisy = {}, uzyte = {}, zakupy = {}, oceny = {}, obecnosc = {};
  tabela_('Tygodnie').wiersze.forEach(function (w) { if (w['Od'] && maly_(w['Status']) === 'opublikowany') tygodnie[iso_(w['Od'])] = true; });
  tabela_('Plan tygodnia').wiersze.forEach(function (w) {
    if (!w['Data'] || !w['ID przepisu']) return;
    const d = iso_(w['Data']), r = String(w['ID przepisu']);
    if (d < odPlan || !tygodnie[poniedzialek_(d)]) return;
    const st = maly_(w['Status']);
    plan[d] = { r: r, nr: Number(w['Dzień dania']) || 1, z: Number(w['Starcza na (dni)']) || 1, je: lista_(maly_(w['Kto je'])), st: st === 'zaplanowane' ? '' : st };
    uzyte[r] = true;
  });
  tabela_('Przepisy').wiersze.forEach(function (w) {
    const id = String(w['ID']);
    if (!uzyte[id]) return;
    const kolory = lista_(w['Kolory']);
    przepisy[id] = {
      n: String(w['Nazwa']), t: String(w['Typ']), c: kolor_(kolory[0], '#e3c58d'), g: kolor_(kolory[1], '#e07b2e'), min: Number(w['Czas (min)']) || 0, s: String(w['Sprzęt']), por: Number(w['Porcje']) || 1,
      mk: ['Kcal', 'Białko (g)', 'Tłuszcz (g)', 'Węglowodany (g)'].map(function (k) { return Number(w[k]) || 0; }),
      i: linie_(w['Składniki']).map(function (x) { const c = x.split('|').map(function (y) { return y.trim(); }); return [c[0], Number(String(c[1]).replace(',', '.')) || 0, c[2] || '']; }),
      k: linie_(w['Przygotowanie']), foto: String(w['Zdjęcie'] || '')
    };
  });
  Object.keys(plan).forEach(function (d) { if (!przepisy[plan[d].r]) delete plan[d]; });
  tabela_('Lista zakupów').wiersze.forEach(function (w) {
    if (!w['ID'] || !w['Tydzień']) return;
    const t = iso_(w['Tydzień']);
    if (t < odZak || (!tygodnie[t] && !w['Dopisane'])) return;
    (zakupy[t] = zakupy[t] || []).push({ id: String(w['ID']), n: String(w['Produkt']), q: Number(w['Ilość']) || 0, j: String(w['Jednostka']), dz: String(w['Dział'] || 'Inne'),
      r: lista_(w['ID przepisów']), st: maly_(w['Stan']), kto: String(w['Kto'] || ''), wl: String(w['Dopisane'] || '') });
  });
  tabela_('Oceny').wiersze.forEach(function (w) {
    const r = String(w['ID przepisu']);
    if (uzyte[r]) (oceny[r] = oceny[r] || {})[w['Osoba']] = [Number(w['Ocena']) || 0, String(w['Komentarz'] || '')];
  });
  const obecni = function (w) { return osoby.filter(function (o) { return w[duza_(o)] === true; }); };
  tabela_('Harmonogram tygodnia').wiersze.forEach(function (w) { if (w['Data'] && iso_(w['Data']) >= odZak) obecnosc[iso_(w['Data'])] = obecni(w); });
  return {
    ja: osoba, osoby: osoby, tygodnie: Object.keys(tygodnie).sort(), plan: plan, przepisy: przepisy, zakupy: zakupy, oceny: oceny, obecnosc: obecnosc,
    domyslnie: domyslnie_(osoby),
    sp: tabela_('Spiżarnia').wiersze.filter(function (w) { return w['Produkt'] !== ''; }).map(function (w) {
      return { n: String(w['Produkt']), q: Number(w['Ilość']) || 0, j: String(w['Jednostka']), m: String(w['Miejsce']), min: Number(w['Stan minimalny']) || 0, do: w['Data ważności'] ? iso_(w['Data ważności']) : '' };
    })
  };
}

/** Siedem list obecności, od poniedziałku do niedzieli. */
function domyslnie_(osoby) {
  const w = tabela_('Harmonogram domyślny').wiersze;
  return DNI.map(function (d) {
    const x = w.find(function (y) { return maly_(y['Dzień']) === d; });
    return x ? osoby.filter(function (o) { return x[duza_(o)] === true || maly_(x[duza_(o)]) === 'tak'; }) : osoby;
  });
}

// ---------- arkusz: kolumny rozpoznawane po nagłówkach, więc można zmieniać ich kolejność ----------
function tabela_(nazwa) {
  const karta = SpreadsheetApp.getActive().getSheetByName(nazwa);
  if (!karta) throw new Error('Brak zakładki ' + nazwa);
  const dane = karta.getDataRange().getValues(), naglowki = dane[0].map(function (x) { return String(x).trim(); });
  const kolumna = function (k) {
    const i = naglowki.indexOf(k);
    if (i < 0) throw new Error('W zakładce ' + nazwa + ' brakuje kolumny ' + k);
    return i + 1;
  };
  const zapisz = function (wiersz, o) { Object.keys(o).forEach(function (k) { karta.getRange(wiersz, kolumna(k)).setValue(o[k]); }); };
  return {
    karta: karta,
    wiersze: dane.slice(1).map(function (w) { const o = {}; naglowki.forEach(function (n, i) { o[n] = w[i]; }); return o; }),
    ustaw: function (i, o) { zapisz(i + 2, o); },
    // pierwszy wiersz z pustą pierwszą kolumną; getLastRow myli się przez pola wyboru i formuły
    dodaj: function (o) {
      let w = dane.findIndex(function (x, i) { return i > 0 && x[0] === ''; }) + 1;
      if (!w) { w = dane.length + 1; if (w > karta.getMaxRows()) karta.insertRowsAfter(karta.getMaxRows(), 50); }
      zapisz(w, o);
    }
  };
}

const DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'];
function osoby_() { return wlasciwosc_('DOMOWNICY').split(',').map(function (x) { return x.split('=')[0].trim().toLowerCase(); }); }
function maly_(x) { return String(x === undefined || x === null ? '' : x).trim().toLowerCase(); }
function duza_(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
function lista_(x) { return String(x || '').split(',').map(function (y) { return y.trim(); }).filter(String); }
function linie_(x) { return String(x || '').split('\n').map(function (y) { return y.trim(); }).filter(String); }
function kolor_(x, inny) { return /^#[0-9a-f]{6}$/i.test(x || '') ? x : inny; }
function okr_(x) { return Math.round(x * 1000) / 1000; }
function strefa_() { return SpreadsheetApp.getActive().getSpreadsheetTimeZone(); }
function teraz_() { return Utilities.formatDate(new Date(), strefa_(), 'yyyy-MM-dd HH:mm:ss'); }
function iso_(d) {
  if (Object.prototype.toString.call(d) === '[object Date]') return Utilities.formatDate(d, strefa_(), 'yyyy-MM-dd');
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(d).trim());
  return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(d).slice(0, 10);
}
function przesun_(d, n) { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
function nrDnia_(d) { return (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7; }
function poniedzialek_(d) { return przesun_(data_(d), -nrDnia_(d)); }
function nazwaDnia_(d) { return duza_(DNI[nrDnia_(d)]); }

function data_(x) {
  if (!/^20\d\d-\d\d-\d\d$/.test(x) || isNaN(new Date(x + 'T12:00:00Z'))) throw new Error('nieprawidłowa data');
  return x;
}
function tekst_(x, max) {
  const t = String(x || '').trim();
  if (!t || t.length > max) throw new Error('nieprawidłowy tekst');
  return t;
}
function liczba_(x, min) {
  if (typeof x !== 'number' || !isFinite(x) || x < min || x > 99999) throw new Error('nieprawidłowa liczba');
  return x;
}
function zTablicy_(x, t) { if (t.indexOf(x) < 0) throw new Error('nieprawidłowa wartość'); return x; }
function zListy_(x, o) { if (!Object.prototype.hasOwnProperty.call(o, x)) throw new Error('nieprawidłowa wartość'); return o[x]; }

/** Uruchom raz ręcznie, aby nadać uprawnienia i sprawdzić ustawienia. */
function sprawdzUstawienia() {
  wlasciwosc_('KLIENT_ID');
  const osoby = wlasciwosc_('DOMOWNICY').split(',').length;
  UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!SpreadsheetApp.getActive().getSheetByName('Dziennik')) throw new Error('Brak zakładki Dziennik');
  stan_(osoby_()[0]); // sprawdza, czy są wszystkie zakładki
  console.log('Gotowe. Domowników na liście: ' + osoby + ', arkusz: ' + SpreadsheetApp.getActive().getName());
}
