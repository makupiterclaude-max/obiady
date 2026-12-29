import sys,subprocess,time
from playwright.sync_api import sync_playwright as P
srv=subprocess.Popen([sys.executable,'-m','http.server','8123','-d',''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../docs'],stderr=subprocess.DEVNULL);time.sleep(1)
O='/tmp/zrzuty/';import os;os.makedirs(O,exist_ok=True)
U='http://localhost:8123/podglad.html'
try:
 with P() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  err=[]
  def strona(w,h,sch='light'):
   g=b.new_context(viewport={'width':w,'height':h},color_scheme=sch,locale='pl-PL').new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(600);return g
  def szer(g,n):
   x=g.evaluate('document.documentElement.scrollWidth-innerWidth');print(n,'nadmiar',x);assert x<=0
  g=strona(390,844);g.screenshot(path=O+'1log.png');g.click('#log')
  szer(g,'kal');g.screenshot(path=O+'2kal.png',full_page=True)
  g.click('.dzis .btn');g.wait_for_timeout(200);szer(g,'danie')
  g.click('[data-gw="4"]');assert g.locator('.gw button.on').count()==4
  g.fill('#kom','<b>pycha</b>');g.press('#kom','Tab');g.click('[data-st="ugotowane"]');assert g.locator('[data-st=ugotowane]').get_attribute('aria-pressed')=='true'
  g.screenshot(path=O+'3danie.png',full_page=True)
  g.select_option('#ja','mama');assert g.locator('.oc',has_text='Tata').locator('.on').count()==4;assert '<b>pycha</b>' in g.locator('.oc',has_text='Tata').inner_text()
  g.click('nav a[href="#zakupy"]');g.wait_for_timeout(200);szer(g,'zakupy')
  assert g.locator('.alarm').count()==1;n=g.locator('.pr:not(.kup):not(.nie) input').count();print('braki',n)
  g.screenshot(path=O+'4zak.png')
  g.locator('.pr:not(.kup) input').first.click();assert g.locator('.pr:not(.kup) input').count()==n-1
  g.click('#toast button');assert g.locator('.pr:not(.kup) input').count()==n
  g.locator('.pr:not(.kup) .male').first.click()
  while g.locator('.pr:not(.kup):not(.nie) input').count():g.locator('.pr:not(.kup):not(.nie) input').first.click()
  assert g.locator('.alarm').count()==0 and g.locator('nav i').count()==0
  g.reload();g.wait_for_timeout(300);assert g.locator('.alarm').count()==0
  g.screenshot(path=O+'4b.png',full_page=True);g.click('[aria-label="Następny tydzień"]');assert g.locator('.alarm').count()==0;print('nast. pozycji',g.locator('.pr').count())
  # własne produkty: zakup przenosi do spiżarni, odznaczenie cofa
  g.click('[data-form]');g.fill('#dn','<i>Papier</i>');g.fill('#dq','3');g.select_option('#dj','opak.');g.select_option('#dd','Chemia i dom');g.click('#dopisz .btn');szer(g,'dopisywanie')
  p=g.locator('.pr',has_text='<i>Papier</i>');assert 'Dopisane: Mama' in p.inner_text() or 'Dopisane: mama' in p.inner_text();p.locator('input').check();assert 'dodane do spiżarni' in g.locator('#toast').inner_text()
  g.goto(U+'#spizarnia');g.wait_for_timeout(150);assert '3' in g.locator('.sp',has_text='<i>Papier</i>').inner_text()
  g.goto(U+'#zakupy');g.wait_for_timeout(150);g.locator('.pr',has_text='<i>Papier</i>').locator('input').uncheck();g.locator('.pr',has_text='<i>Papier</i>').get_by_text('Usuń').click();assert g.locator('.pr',has_text='<i>Papier</i>').count()==0
  g.click('#toast button');assert g.locator('.pr',has_text='<i>Papier</i>').count()==1
  g.goto(U+'#spizarnia');g.wait_for_timeout(150);assert 'Skończyło' in g.locator('.sp',has_text='<i>Papier</i>').inner_text()
  g.click('nav a[href="#obecnosc"]');g.wait_for_timeout(200);szer(g,'obecnosc');c=g.locator('.ob input').nth(4);a=c.is_checked();c.click();assert g.locator('.ob input').nth(4).is_checked()!=a;g.screenshot(path=O+'5ob.png')
  g.click('nav a[href="#spizarnia"]');g.wait_for_timeout(200);szer(g,'spizarnia');g.screenshot(path=O+'6sp.png')
  k=g.locator('.sp').count();g.fill('#fn','Kasza jaglana');g.fill('#fq','400');g.click('.dodaj .btn');assert g.locator('.sp').count()==k+1
  # najmniejszy ekran
  g=strona(360,640);g.click('#log')
  for h in['kalendarz','zakupy','obecnosc','spizarnia']:
   g.goto(U+'#'+h);g.wait_for_timeout(150);szer(g,'360 '+h)
  m=g.evaluate("[...document.querySelectorAll('button,nav a')].filter(e=>e.offsetParent&&e.offsetHeight<40).map(e=>e.outerHTML.slice(0,60))");print('małe cele',m)
  g=strona(1200,860);g.click('#log');szer(g,'komputer');g.screenshot(path=O+'7komp.png',full_page=True)
  g=strona(390,844,'dark');g.click('#log');g.screenshot(path=O+'8ciemny.png',full_page=True)
  c=b.new_context(viewport={'width':390,'height':844},locale='pl-PL',timezone_id='Europe/Warsaw');c.clock.set_fixed_time('2026-12-29T14:00:00Z');g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U,wait_until='domcontentloaded');g.click('#log')
  assert g.locator('[data-idz="danie-2027-01-10"]').count()==1;szer(g,'przełom roku');g.screenshot(path=O+'9rok.png',full_page=True)
  print('błędy JS',err);assert not err;print('OK')
finally:srv.kill()
