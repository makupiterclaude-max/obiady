# Prawdziwa aplikacja (index.html) + prawdziwy Kod.gs na udawanym arkuszu; Google i Apps Script są podstawione.
import sys,subprocess,time,os,json,urllib.request as R
from playwright.sync_api import sync_playwright as P
K=os.path.dirname(os.path.abspath(__file__));O='/tmp/zrzuty/';os.makedirs(O,exist_ok=True)
srv=[subprocess.Popen([sys.executable,'-m','http.server','8123','-d',K+'/../docs'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL),subprocess.Popen(['node',K+'/arkusz.js'])];time.sleep(1.5)
karty=lambda:json.loads(R.urlopen('http://localhost:8124/karty').read())
siec=True
def skrypt(r):
 if not siec:return r.abort()
 r.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=R.urlopen(R.Request('http://localhost:8124/exec',r.request.post_data_buffer)).read())
GIS="window.google={accounts:{id:{initialize(o){this.o=o},renderButton(e){const b=document.createElement('button');b.id='gb';b.textContent='Zaloguj';b.onclick=async()=>this.o.callback({credential:await(await fetch('http://localhost:8124/token')).json()});e.append(b)}}}}"
try:
 with P() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':390,'height':844},locale='pl-PL',timezone_id='Europe/Warsaw',device_scale_factor=2)
  c.route('https://script.google.com/**',skrypt);c.route('https://accounts.google.com/**',lambda r:r.fulfill(content_type='text/javascript',body=GIS));c.route('http://localhost:8124/token',lambda r:r.fulfill(headers={'Access-Control-Allow-Origin':'*'},content_type='application/json',body=R.urlopen('http://localhost:8124/token').read()))
  err=[];g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto('http://localhost:8123/');g.click('#gb')
  g.wait_for_selector('.kal');assert g.locator('.dz.ma').count()>=7;assert 'Tata' in g.locator('.kto').inner_text();g.wait_for_timeout(300);g.screenshot(path=O+'c1.png')
  g.click('nav a[href="#zakupy"]');g.locator('.pr',has_text='Cukinia').locator('input').check();g.click('[data-form]');g.fill('#dn','Mydło');g.click('#dopisz .btn');g.wait_for_timeout(1200)
  k=karty();assert [w for w in k['Lista zakupów'] if w[2]=='Cukinia'][0][7:9]==['Kupione','tata'];assert k['Lista zakupów'][-1][2]=='Mydło' and k['Lista zakupów'][-1][10]=='tata'
  # brak zasięgu: lista działa, zmiana czeka i wysyła się sama
  siec=False;g.locator('.pr',has_text='Mydło').locator('input').check();g.wait_for_timeout(600);assert 'Brak połączenia' in g.locator('.siec').inner_text();g.screenshot(path=O+'c2.png')
  g.reload();g.wait_for_selector('.pr');assert g.locator('.pr',has_text='Mydło').locator('input').is_checked()
  g.goto('http://localhost:8123/#kalendarz');g.wait_for_timeout(200);assert 'dostępna jest tylko lista' in g.locator('main').inner_text()
  siec=True;g.evaluate("dispatchEvent(new Event('online'))");g.wait_for_selector('.kal');assert g.locator('.siec').count()==0
  g.wait_for_timeout(500);assert any(w[0]=='Mydło' and w[3]==1 for w in karty()['Spiżarnia'])
  # druga osoba zmienia coś w arkuszu, ekran sam to pobiera
  g.locator('.dz.ma').last.click();g.wait_for_selector('.makro');g.click('[data-gw="5"]');g.wait_for_timeout(700);assert any(w[1]=='tata' and w[2]==5 for w in karty()['Oceny'])
  g.goto('http://localhost:8123/#spizarnia');g.wait_for_timeout(200);g.fill('#fn','Kakao');g.evaluate("dispatchEvent(new Event('online'))");g.wait_for_timeout(700);assert g.input_value('#fn')=='Kakao';g.fill('#fq','200');g.select_option('#fj','g');g.click('#dodaj .btn');g.wait_for_timeout(700);assert any(w[0]=='Kakao' for w in karty()['Spiżarnia'])
  assert g.evaluate("navigator.serviceWorker.ready.then(()=>caches.keys())")==['obiady-1']
  g.click('#wyl');g.wait_for_selector('#gb');assert g.evaluate("localStorage.getItem('obiady-sesja')") is None
  g.wait_for_timeout(500);d=[w[1:] for w in karty()['Dziennik'][1:]];print(d);c=[w[1] for w in d];assert all(w[0]=='tata' for w in d)
  for x in['Logowanie','Otwarcie aplikacji','Wejście: Zakupy','Wejście: Przepis','Zakupy: kupione','Zakupy: dopisany produkt','Ocena dania','Spiżarnia: dodany produkt','Wylogowanie']:assert x in c,x
  assert c.count('Logowanie')==1 and c.count('Wylogowanie')==1
  assert not err,err;print('całość OK')
finally:[x.kill() for x in srv]
