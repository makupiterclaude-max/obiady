/**
 * Obiady: próba techniczna. Sprawdza logowanie Google oraz odczyt i zapis w arkuszu.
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
    if (d.akcja === 'proba') return odpowiedz_(proba_(osoba));
    throw new Error('Nieznana akcja');
  } catch (blad) {
    console.error(blad);
    return odpowiedz_({ ok: false, blad: blad.message });
  }
}

function odpowiedz_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- logowanie ----------
function loguj_(token) {
  const dane = sprawdzTokenGoogle_(token);
  const osoba = ktoTo_(dane.email);
  const tresc = Utilities.base64EncodeWebSafe(JSON.stringify({ email: dane.email, do: Date.now() + DNI_SESJI * 864e5 }));
  return { ok: true, osoba: osoba, sesja: tresc + '.' + podpisz_(tresc) };
}

function ktoTo_(email) {
  const lista = wlasciwosc_('DOMOWNICY').split(',').map(function (x) { return x.split('=').map(function (y) { return y.trim(); }); });
  const wpis = lista.find(function (x) { return x[1] && x[1].toLowerCase() === String(email).toLowerCase(); });
  if (!wpis) throw new Error('To konto nie należy do listy domowników');
  return wpis[0];
}

function sprawdzSesje_(sesja) {
  const c = String(sesja || '').split('.');
  if (c.length !== 2 || podpisz_(c[0]) !== c[1]) throw new Error('Zaloguj się ponownie');
  const s = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(c[0])).getDataAsString());
  if (s.do < Date.now()) throw new Error('Zaloguj się ponownie');
  return ktoTo_(s.email); // usunięcie z listy odbiera dostęp od razu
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

// ---------- próba arkusza ----------
function proba_(osoba) {
  const blokada = LockService.getScriptLock();
  blokada.waitLock(10000); // zapisy z telefonów idą po kolei
  try {
    const plik = SpreadsheetApp.getActive();
    const karta = plik.getSheetByName('Próba') || plik.insertSheet('Próba');
    if (karta.getLastRow() === 0) karta.appendRow(['Kiedy', 'Kto']);
    karta.appendRow([new Date(), osoba]);
    SpreadsheetApp.flush();
    const dni = plik.getSheetByName('Harmonogram domyślny').getDataRange().getValues().length - 1;
    return { ok: true, osoba: osoba, zapisow: karta.getLastRow() - 1, dniWHarmonogramie: dni };
  } finally { blokada.releaseLock(); }
}

/** Uruchom raz ręcznie, aby nadać uprawnienia i sprawdzić ustawienia. */
function sprawdzUstawienia() {
  wlasciwosc_('KLIENT_ID');
  const osoby = wlasciwosc_('DOMOWNICY').split(',').length;
  UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/certs');
  console.log('Gotowe. Domowników na liście: ' + osoby + ', arkusz: ' + SpreadsheetApp.getActive().getName());
}
