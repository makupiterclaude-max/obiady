{
const PODGLAD=typeof PLAN_DEMO!=='undefined';
const $=(s,e=document)=>e.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const ik={kal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',zak:'<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',ob:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 7M18 14.500c2.500.8 3.500 2.800 3.500 5.500"/>',sp:'<path d="M7 3h10v4H7zM6 7h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM5 12h14v5H5"/>',l:'<path d="M15 5l-7 7 7 7"/>',p:'<path d="M9 5l7 7-7 7"/>',ok:'<path d="M5 13l5 5 9-11"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ik[n]}</svg>`;
const gwiazda='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.200l1.500-7L2 9.400l7-.8z"/></svg>';
const DZIALY=['Warzywa i owoce','Mięso i ryby','Nabiał i jajka','Pieczywo','Produkty suche','Konserwy i sosy','Przyprawy i tłuszcze','Mrożonki','Chemia i dom','Inne'];
// produktów codziennych nie śledzimy w spiżarni; ta sama zasada jest w skrypcie
const CODZIENNE=['Warzywa i owoce','Mięso i ryby','Nabiał i jajka','Pieczywo','Przyprawy i tłuszcze'],doSp=x=>x.wl&&!CODZIENNE.includes(x.dz);
const JEDNOSTKI=['szt.','g','kg','ml','l','opak.'],MIEJSCA=['Lodówka','Zamrażarka','Spiżarnia'];
// ---- daty lokalne, tydzień od poniedziałku
const dzien=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const zIso=s=>{const[a,b,c]=s.split('-');return new Date(a,b-1,c)};
const pon=d=>dzien(d,-(d.getDay()+6)%7),dzis=()=>dzien(new Date(),0),t0=()=>pon(dzis());
const nrTyg=d=>{const c=dzien(pon(d),3),s=new Date(c.getFullYear(),0,4);return 1+Math.round((pon(c)-pon(s))/6048e5)};
const f=(d,o)=>new Intl.DateTimeFormat('pl-PL',o).format(d);
const zakres=t=>`${f(t,{day:'numeric',month:'short'})} – ${f(dzien(t,6),{day:'numeric',month:'short'})}`;
const licz=(n,a,b,c)=>`${n} ${n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c}`;
const il=(q,j)=>`${new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(q)}\u00a0${esc(j)}`;
const duza=t=>t.replace(/^./,c=>c.toUpperCase()),imie=id=>duza(id||'');
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);

// ---- pamięć przeglądarki: sesja, niewysłane zmiany i ostatnia lista zakupów na wypadek braku zasięgu
const PRE=PODGLAD?'obiady-podglad-2-':'obiady-';
const ls={get(k){try{return JSON.parse(localStorage.getItem(PRE+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(PRE+k):localStorage.setItem(PRE+k,JSON.stringify(v))}catch{}}};

// ---- zmiany: ta sama funkcja działa na ekranie od razu, skrypt robi to samo w arkuszu
const okr=x=>Math.round(x*1000)/1000,klucz=x=>x.n.trim().toLowerCase();
const przelicz=(q,z,na)=>z===na?q:{'g>kg':q/1000,'kg>g':q*1000,'ml>l':q/1000,'l>ml':q*1000}[z+'>'+na]??null;
function doSpizarni(s,x,znak){
 for(const p of s.sp){if(klucz(p)!==klucz(x))continue;const q=przelicz(x.q,x.j,p.j);if(q!=null){p.q=Math.max(0,okr(p.q+znak*q));return}}
 if(znak>0)s.sp.push({n:x.n,q:x.q,j:x.j,m:x.dz==='Mrożonki'?'Zamrażarka':'Spiżarnia',min:0,do:''})}
function zastosuj(s,{typ,d}){
 const poz=()=>(s.zakupy[d.t]||[]).find(x=>x.id===d.id);
 ({kupno(){const x=poz();if(!x||x.st===d.st)return;const byl=x.st==='kupione',jest=d.st==='kupione';x.st=d.st;x.kto=jest?s.ja:'';if(doSp(x)&&byl!==jest)doSpizarni(s,x,jest?1:-1)},
 dopisz(){if(!poz())(s.zakupy[d.t]??=[]).push({id:d.id,n:d.n,q:d.q,j:d.j,dz:d.dz,r:[],st:'',kto:'',wl:s.ja})},
 usun(){s.zakupy[d.t]=(s.zakupy[d.t]||[]).filter(x=>x.id!==d.id)},
 status(){if(s.plan[d.d])s.plan[d.d].st=d.st},
 ocena(){(s.oceny[d.r]??={})[s.ja]=[d.g,d.k]},
 obecnosc(){const a=new Set(s.obecnosc[d.d]||d.je);d.jest?a.add(d.o):a.delete(d.o);s.obecnosc[d.d]=[...a]},
 sp(){const x=s.sp.find(x=>klucz(x)===klucz(d)&&x.j===d.j&&x.m===d.m);if(x)x.q=Math.max(0,okr(x.q+d.zm))},
 spnowy(){const x=s.sp.find(x=>klucz(x)===klucz(d)&&x.j===d.j&&x.m===d.m);x?x.q=okr(x.q+d.q):s.sp.push({...d,min:0,do:''})}
 })[typ]()}

let s=null,sesja=PODGLAD?null:ls.get('sesja'),kolejka=PODGLAD?[]:ls.get('kolejka')||[],dziennik=PODGLAD?[]:ls.get('dziennik')||[],ostatnio=0,stanSieci='',wTrakcie=false,jeszcze=false,naEkranie='';
function zmien(typ,d){const op={id:uid(),typ,d,kiedy:Date.now()};zastosuj(s,op);if(PODGLAD)ls.set('stan',s);else{kolejka.push(op);ls.set('kolejka',kolejka);zapamietaj();sync()}}
// dziennik używania: wpisy czekają na najbliższą synchronizację, zwykle do 20 sekund
function zanotuj(co,sz=''){if(PODGLAD||!sesja)return;dziennik.push({id:uid(),co,sz,kiedy:Date.now()});dziennik=dziennik.slice(-200);ls.set('dziennik',dziennik)}
function otwarcie(){if(Date.now()-ostatnio>18e5)zanotuj('otwarcie');ostatnio=Date.now()}
const zapamietaj=()=>ls.set('lista',{ja:s.ja,zakupy:s.zakupy,przepisy:Object.fromEntries(Object.entries(s.przepisy).map(([k,p])=>[k,{n:p.n}]))});
async function wyslij(d){
 // text/plain: proste żądanie, bez zapytania wstępnego, którego Apps Script nie obsługuje
 const k=new AbortController(),t=setTimeout(()=>k.abort(),30000);
 try{const r=await fetch(USTAWIENIA.skrypt,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),signal:k.signal});return await r.json()}finally{clearTimeout(t)}}
async function sync(){
 if(PODGLAD||!sesja)return;if(wTrakcie){jeszcze=true;return}
 wTrakcie=true;const wys=kolejka.slice(0,50),dz=dziennik.slice(0,50);
 try{
  const o=await wyslij({akcja:'sync',sesja:sesja.token,zmiany:wys,dziennik:dz});
  if(!sesja)return;
  if(!o.ok){if(o.kod==='sesja'){wyloguj('Zaloguj się ponownie, aby kontynuować.');return}stanSieci=o.blad==='Nieznana akcja'?'Skrypt w arkuszu trzeba zaktualizować do nowej wersji.':'Arkusz zgłosił problem: '+o.blad}
  else{const id=new Set([...wys,...dz].map(x=>x.id));dziennik=dziennik.filter(x=>!id.has(x.id));ls.set('dziennik',dziennik);kolejka=kolejka.filter(x=>!id.has(x.id));ls.set('kolejka',kolejka);
   const pierwszy=!s||s.niepelny;s=o.stan;kolejka.forEach(x=>zastosuj(s,x));zapamietaj();stanSieci='';
   if(pierwszy&&!(s.zakupy[tyg]||[]).length&&(s.zakupy[iso(dzien(t0(),7))]||[]).length)tyg=iso(dzien(t0(),7));
   if(o.bledy.length)toast('Nie zapisano: '+o.bledy.join(', '))}
 }catch{stanSieci='Brak połączenia. '+(kolejka.length?'Zmiany wyślą się same, gdy wróci internet.':'Pokazuję ostatnio pobrane dane.');
  if(!s){const l=ls.get('lista');if(l){s={...l,plan:{},oceny:{},obecnosc:{},sp:[],domyslnie:Array(7).fill([]),tygodnie:[],osoby:[l.ja],niepelny:true};kolejka.forEach(x=>zastosuj(s,x));if(!(s.zakupy[tyg]||[]).length)tyg=Object.keys(s.zakupy).sort().at(-1)||tyg;if(trasa()[0]!=='zakupy'){location.hash='zakupy';return}}}
 }finally{wTrakcie=false;if(jeszcze||(kolejka.length&&!stanSieci)){jeszcze=false;setTimeout(sync,300)}}
 // nie przerysowuj, gdy ktoś właśnie pisze
 if(!document.activeElement?.closest('form,#kom'))rysuj()}
function wyloguj(t){sesja=null;s=null;ls.set('sesja',null);ls.set('lista',null);naEkranie='';rysuj(1);if(t)toast(t)}
async function poLogowaniu(o){toast('Loguję…');try{const l=await wyslij({akcja:'loguj',token:o.credential});if(!l.ok)throw new Error(l.blad);sesja={token:l.sesja,osoba:l.osoba};if(ls.get('osoba')!==l.osoba){kolejka=dziennik=[];ls.set('kolejka',null);ls.set('dziennik',null)}ls.set('osoba',l.osoba);ls.set('sesja',sesja);$('#toast').hidden=true;ostatnio=0;otwarcie();rysuj(1);sync()}catch(e){toast(e.name==='TypeError'||e.name==='AbortError'?'Brak połączenia. Spróbuj ponownie.':e.message)}}
function przyciskGoogle(){const g=$('#g');if(!g||!self.google?.accounts)return;google.accounts.id.initialize({client_id:USTAWIENIA.klient,callback:poLogowaniu});google.accounts.id.renderButton(g,{size:'large',shape:'pill',text:'signin_with',locale:'pl'})}
self.gotoweGoogle=przyciskGoogle;

// ---- dane podglądu
function start(){
 const DOM=[['mama','tata','syn'],['mama','syn'],['mama','syn'],['mama','tata','syn'],['mama','tata','syn'],['mama','tata','syn'],['mama','tata','syn']];
 const plan={},zakupy={},T=t0();
 for(const[t,dni]of Object.entries(PLAN_DEMO)){const p=dzien(T,t*7);
  dni.forEach((x,i)=>{if(!x)return;const d=dzien(p,i);plan[iso(d)]={r:x[0],nr:x[1],z:x[2],je:t==='0'&&i===3?['mama','tata']:DOM[i],st:d<dzis()?'ugotowane':''}});
  const poz={};
  for(const r of new Set(dni.filter(Boolean).map(x=>x[0])))for(const[n,q,j,dz,dom]of PRZEPISY_DEMO[r].i){if(dom)continue;const k=n+'|'+j;(poz[k]??={n,q:0,j,dz,r:[],st:'',kto:'',wl:''}).q+=q;poz[k].r.push(r)}
  zakupy[iso(p)]=Object.values(poz).map((x,i)=>({...x,id:`${t}-${i}`}))}
 zakupy[iso(dzien(T,-7))].forEach(x=>{x.st='kupione';x.kto='mama'});
 zakupy[iso(T)].forEach((x,i,a)=>{if(i<a.length-4){x.st='kupione';x.kto=i%3?'mama':'tata'}});
 zakupy[iso(T)].push({id:'w1',n:'Mleko 2%',q:2,j:'l',dz:'Nabiał i jajka',r:[],st:'',kto:'',wl:'mama'});
 return{ja:'',osoby:['mama','tata','syn'],przepisy:PRZEPISY_DEMO,domyslnie:DOM,tygodnie:Object.keys(zakupy),plan,zakupy,obecnosc:{},oceny:structuredClone(OCENY_DEMO),sp:SPIZARNIA_DEMO.map(([n,q,j,m,min,dni])=>({n,q,j,m,min,do:iso(dzien(dzis(),dni))})),dnia:iso(T)}}
if(PODGLAD){s=ls.get('stan');if(!s||s.dnia!==iso(t0()))s=start();s.przepisy=PRZEPISY_DEMO}

let mies=new Date(dzis().getFullYear(),dzis().getMonth(),1),tyg=iso(t0()),obT='',tylko=false,caly=false,formularz=false,zegar,instalacja;
function toast(t,cofnij){const e=$('#toast');clearTimeout(zegar);e.textContent=t;e.hidden=false;e.style.paddingRight=cofnij?'8px':'20px';if(cofnij){const b=document.createElement('button');b.textContent='Cofnij';b.onclick=()=>{e.hidden=true;cofnij();rysuj()};e.append(b)}zegar=setTimeout(()=>e.hidden=true,5000)}
const danie=r=>esc(s.przepisy[r]?.n||'usunięty przepis');
const braki=t=>(s.zakupy[t]||[]).filter(x=>!x.st);
function alarm(link){const b=braki(iso(t0()));if(!b.length)return'';
 const dan=[...new Set(b.flatMap(x=>x.r))].map(danie),wl=b.filter(x=>x.wl).map(x=>esc(x.n));
 return`<div class="alarm"><div class="in"><p><strong>Tydzień już trwa, a ${licz(b.length,'produkt nie jest kupiony','produkty nie są kupione','produktów nie jest kupionych')}.</strong>${dan.length?` Potrzebne do: ${dan.join(', ')}.`:''}${wl.length?` Dopisane: ${wl.join(', ')}.`:''}</p>${link?'<a href="#zakupy">Otwórz listę zakupów</a>':''}</div></div>`}
const opcje=(l,w)=>l.map(x=>`<option ${x===w?'selected':''}>${x}</option>`).join('');

const widoki={
kalendarz(){
 const d=iso(dzis()),x=s.plan[d],p=x&&s.przepisy[x.r];
 const ten=iso(mies).slice(0,7)===d.slice(0,7),od=pon(mies),kon=new Date(mies.getFullYear(),mies.getMonth()+1,0),ile=Math.max(Math.ceil((Math.round((kon-od)/864e5)+1)/7)*7,ten?Math.round((t0()-od)/864e5)+14:0); // bieżący miesiąc zawsze pokazuje też następny tydzień
 const skrot=!caly&&ten?Math.max(0,Math.round((t0()-od)/864e5)-7):0;
 let k='';for(let i=skrot;i<ile;i++){const dd=dzien(od,i),di=iso(dd),y=s.plan[di],kl=(dd.getMonth()!==mies.getMonth()?' inny':'')+(di===d?' dzisiaj':di<d?' minal':'')+(y&&y.nr<y.z&&i%7<6&&s.plan[iso(dzien(dd,1))]?.r===y.r?' laczy':''),n=y&&danie(y.r);
  k+=y?`<button class="dz ma${kl}" data-idz="danie-${di}" aria-label="${f(dd,{weekday:'long',day:'numeric',month:'long'})}: ${n}${y.st?', '+y.st:''}${di<d?', miniony dzień':''}"><span class="kolo">${talerz(s.przepisy[y.r])}${y.st==='ugotowane'?`<span class="ptak">${svg('ok')}</span>`:''}</span><b>${dd.getDate()}</b><span class="nazwa">${n}</span></button>`
   :`<div class="dz${kl}"><span class="kolo"></span><b>${dd.getDate()}</b><span class="nazwa"></span></div>`}
 const nast=!p&&Object.keys(s.plan).filter(k=>k>d).sort()[0];
 return`<div class="dzis"><div class="in"><div>${p?`<p>Dziś na obiad</p><h1>${esc(p.n)}</h1><p>${x.nr>1?'Z wczoraj, wystarczy odgrzać':p.min+' minut'}. Je: ${x.je.map(imie).join(', ').toLowerCase()}.</p><button class="btn jasny" data-idz="danie-${d}">Zobacz przepis</button>`:nast?`<h1>Dziś bez planu obiadu</h1><p>${duza(f(zIso(nast),{weekday:'long',day:'numeric',month:'long'}))}: ${danie(s.plan[nast].r)}.</p><button class="btn jasny" data-idz="danie-${nast}">Zobacz najbliższy</button>`:'<h1>Dziś bez planu obiadu</h1><p>Nowy tydzień pojawi się tu po zaplanowaniu.</p>'}</div>${talerz(p||nast&&s.przepisy[s.plan[nast].r],1)}</div></div>${alarm(1)}
 <section class="in"><div class="pasek"><h2>${duza(f(mies,{month:'long',year:'numeric'}))}</h2><button class="ikona" data-m="-1" aria-label="Poprzedni miesiąc">${svg('l')}</button><button class="ikona" data-m="1" aria-label="Następny miesiąc">${svg('p')}</button></div>
 <div class="kal">${['pon.','wt.','śr.','czw.','pt.','sob.','niedz.'].map(x=>`<span class="dt">${x}</span>`).join('')}${k}</div>${skrot?'<button class="btn lekki" data-caly="1" style="margin-top:16px">Pokaż cały miesiąc</button>':''}<p class="opis">Kolorowy talerz to obiad na dziś lub później, wyblakły to miniony dzień. Połączone talerze to jedno danie na dwa dni.</p></section>`},

danie(d){
 const x=s.plan[d],p=x&&s.przepisy[x.r];if(!p)return`<section class="in"><h1>Brak obiadu w tym dniu</h1><p><a href="#kalendarz">Wróć do kalendarza</a></p></section>`;
 const o=s.oceny[x.r]||{},w=Object.values(o).map(v=>v[0]).filter(Boolean),sr=w.length?w.reduce((a,b)=>a+b)/w.length:0,m=p.mk;
 return`<div class="danie"><div class="in"><a class="wroc" href="#kalendarz"><span class="ikona" style="background:#ffffff26;width:36px;height:36px">${svg('l')}</span>Kalendarz</a><div class="obraz">${/^https:\/\//.test(p.foto||'')?`<img src="${esc(p.foto)}" alt="${esc(p.n)}" width="340" height="340">`:talerz(p,1)}</div><div class="naglowek"><p>${f(zIso(d),{weekday:'long',day:'numeric',month:'long'})}${x.z>1?`, dzień ${x.nr} z ${x.z}`:''}</p><h1>${esc(p.n)}</h1><dl class="dane"><div><dt>Czas</dt><dd>${p.min} min</dd></div><div><dt>Porcje</dt><dd>${p.por}</dd></div><div><dt>Sprzęt</dt><dd>${esc(p.s)}</dd></div><div><dt>Je</dt><dd>${x.je.map(imie).join(', ')}</dd></div></dl>
 ${m?.[0]?`<div class="makro"><h2>1 porcja, orientacyjnie</h2><dl><div><dd>${m[0]}</dd><dt>kcal</dt></div><div><dd>${m[1]}&nbsp;g</dd><dt>białko</dt></div><div><dd>${m[2]}&nbsp;g</dd><dt>tłuszcze</dt></div><div><dd>${m[3]}&nbsp;g</dd><dt>węglowodany</dt></div></dl></div>`:''}</div></div></div>
 <div class="in kol"><div><h2>Składniki</h2><ul class="skl">${p.i.map(i=>`<li>${esc(i[0])}<span>${il(i[1],i[2])}</span></li>`).join('')}</ul></div><div><h2>Przygotowanie</h2><ol class="kroki">${p.k.map(k=>`<li><span>${esc(k).replace(/^(Mr Cuisine:)/,'<b>$1</b>')}</span></li>`).join('')}</ol></div>
 <div><h2>Czy obiad się odbył?</h2><div class="rzad">${[['ugotowane','Ugotowane'],['pominięte','Pominięte']].map(([v,n])=>`<button class="btn lekki" data-st="${v}" aria-pressed="${x.st===v}">${n}</button>`).join('')}</div><p class="opis">Dzięki temu przy planowaniu wiadomo, co zostało zużyte.</p></div>
 <div><h2>Oceny${sr?`: ${new Intl.NumberFormat('pl-PL',{maximumFractionDigits:1}).format(sr)} z 5`:''}</h2>${sr?`<p>${sr>=4?'To danie chętnie wróci do jadłospisu.':sr<3?'To danie nie wróci do jadłospisu.':'To danie może wrócić od czasu do czasu.'}</p>`:'<p>Nikt jeszcze nie ocenił tego dania.</p>'}
 ${[...s.osoby].sort((a,b)=>(b===s.ja)-(a===s.ja)).map(id=>{const v=o[id]||[0,''],ja=id===s.ja;return`<div class="oc"><div><b>${ja?'Ty':imie(id)}</b>${ja?`<span class="gw" role="group" aria-label="Twoja ocena">${[1,2,3,4,5].map(g=>`<button data-gw="${g}" class="${g<=v[0]?'on':''}" aria-pressed="${g===v[0]}" aria-label="${g} z 5">${gwiazda}</button>`).join('')}</span>`:v[0]?`<span class="gw" role="img" aria-label="${v[0]} z 5">${[1,2,3,4,5].map(g=>`<span class="${g<=v[0]?'on':''}">${gwiazda}</span>`).join('')}</span>`:'<span style="color:var(--cichy)">jeszcze bez oceny</span>'}</div>${ja?`<input class="pole" id="kom" name="komentarz" maxlength="300" autocomplete="off" aria-label="Twój komentarz" placeholder="Komentarz, np. mniej soli…" value="${esc(v[1])}">`:v[1]?`<span>${esc(v[1])}</span>`:''}</div>`}).join('')}</div></div>`},

zakupy(){
 const l=s.zakupy[tyg]||[],zost=braki(tyg).length,t=zIso(tyg),T=iso(t0()),kl=Object.keys(s.zakupy).concat(T,iso(dzien(t0(),7))).sort();
 const w=tylko?l.filter(x=>!x.st):l;
 return`${tyg===T?alarm():''}<section class="in waskie"><div class="pasek"><h1>Zakupy</h1><button class="ikona" data-t="-7" aria-label="Poprzedni tydzień" ${tyg>kl[0]?'':'disabled'}>${svg('l')}</button><button class="ikona" data-t="7" aria-label="Następny tydzień" ${tyg<kl.at(-1)?'':'disabled'}>${svg('p')}</button></div>
 <h3>${tyg===T?'Ten tydzień, ':tyg===iso(dzien(t0(),7))?'Następny tydzień, ':tyg===iso(dzien(t0(),-7))?'Poprzedni tydzień, ':''}${zakres(t)}</h3>${l.length?`<div class="post"><i style="transform:scaleX(${(l.length-zost)/l.length})"></i></div><p>${zost?`Do kupienia: ${zost} z ${l.length}`:'Wszystko kupione'}</p>`:''}
 <div class="rzad" style="margin-top:12px;align-items:center"><button class="btn lekki" data-form="1" aria-expanded="${formularz}">${formularz?'Zamknij':'Dopisz produkt'}</button>${l.length?`<label class="filtr"><input type="checkbox" id="tylko" ${tylko?'checked':''}>Tylko brakujące</label>`:''}</div>
 ${formularz?`<form class="dodaj" id="dopisz"><h2>Dopisz do listy</h2><label class="cale">Produkt<input class="pole" id="dn" name="n" required maxlength="60" autocomplete="off" placeholder="np. papier śniadaniowy…"></label><label>Ilość<input class="pole" id="dq" name="q" type="number" inputmode="decimal" min="0.01" max="99999" step="any" value="1" required></label><label>Jednostka<select class="pole" id="dj" name="j">${opcje(JEDNOSTKI)}</select></label><label class="cale">Dział<select class="pole" id="dd" name="dz">${opcje(DZIALY,'Inne')}</select></label><button class="btn cale">Dopisz do listy</button><p class="cale opis" style="margin:0">Kupione zapasy, np. makaron, konserwy, mrożonki czy chemia, trafią do spiżarni. Świeże produkty, pieczywo, przyprawy i tłuszcze nie.</p></form>`:''}
 <div class="lista">${DZIALY.concat([...new Set(w.map(x=>x.dz))].filter(x=>!DZIALY.includes(x))).map(dz=>{const g=w.filter(x=>x.dz===dz);return g.length?`<h3>${esc(dz)}</h3>${g.map(x=>`<div class="pr ${x.st==='kupione'?'kup':x.st?'nie':''}"><label><input type="checkbox" id="z${esc(x.id)}" data-kup="${esc(x.id)}" ${x.st==='kupione'?'checked':''}><span><span class="t">${esc(x.n)}</span><small>${x.st==='kupione'?`Kupione: ${esc(x.kto)}${doSp(x)?', dodane do spiżarni':''}`:x.st?'Niepotrzebne':x.wl?`Dopisane: ${esc(x.wl)}`:x.r.map(danie).join(', ')}</small></span><em>${il(x.q,x.j)}</em></label>${x.st==='kupione'?'':x.wl?`<button class="male" data-usun="${esc(x.id)}" aria-label="Usuń z listy: ${esc(x.n)}">Usuń</button>`:`<button class="male" data-nie="${esc(x.id)}" aria-label="${esc(x.n)}: ${x.st?'przywróć na listę':'oznacz jako niepotrzebne'}">${x.st?'Przywróć':'Pomiń'}</button>`}</div>`).join('')}`:''}).join('')||`<p style="padding:32px 0">${l.length?'Niczego nie brakuje. Wyłącz filtr, aby zobaczyć całą listę.':'Na ten tydzień nie ma jeszcze listy. Możesz dopisać własne produkty.'}</p>`}</div></section>`},

obecnosc(){
 if(!obT){let t=t0();for(let i=0;i<4&&s.tygodnie.includes(iso(t));i++)t=dzien(t,7);if(iso(t)===iso(t0()))t=dzien(t,7);obT=iso(t)}
 const t=zIso(obT),pl=s.tygodnie.includes(obT);
 return`<section class="in waskie"><div class="pasek"><h1>Kto je w domu</h1><button class="ikona" data-o="-7" aria-label="Poprzedni tydzień" ${obT>iso(t0())?'':'disabled'}>${svg('l')}</button><button class="ikona" data-o="7" aria-label="Następny tydzień" ${obT<iso(dzien(t0(),28))?'':'disabled'}>${svg('p')}</button></div><h3 style="margin-bottom:14px">Tydzień ${nrTyg(t)}, ${zakres(t)}</h3>
 <p class="info">${pl?'Ten tydzień jest już zaplanowany. Po zmianie trzeba ponownie ułożyć jadłospis.':'Ten tydzień czeka na zaplanowanie. Zaznacz, kto będzie jadł obiad.'}</p>
 <table class="ob"><thead><tr><th scope="col">Dzień</th>${s.osoby.map(o=>`<th scope="col">${imie(o)}</th>`).join('')}</tr></thead><tbody>${s.domyslnie.map((_,i)=>{const d=dzien(t,i),a=obecni(iso(d));return`<tr><th scope="row">${duza(f(d,{weekday:'long'}))}<small>${f(d,{day:'numeric',month:'long'})}</small></th>${s.osoby.map(o=>`<td><label><input type="checkbox" id="o${i}${o}" data-ob="${iso(d)}|${o}" aria-label="${imie(o)}, ${f(d,{weekday:'long'})}" ${a.includes(o)?'checked':''}></label></td>`).join('')}</tr>`}).join('')}</tbody></table><p class="opis">Talerz oznacza obecność. Bez zmian obowiązuje wasz domyślny harmonogram.</p></section>`},

spizarnia(){
 return`<section class="in waskie"><h1>Spiżarnia</h1>${s.sp.length?'':'<p class="info" style="margin-top:16px">Spiżarnia jest pusta. Dodaj poniżej to, co macie w domu.</p>'}${MIEJSCA.map(m=>{const g=s.sp.map((x,i)=>{if((MIEJSCA.includes(x.m)?x.m:'Spiżarnia')!==m)return'';const dn=x.do?Math.round((zIso(x.do)-dzis())/864e5):99,kr=x.j==='g'||x.j==='ml'?50:x.j==='kg'||x.j==='l'?.5:1;return`<div class="sp"><span>${esc(x.n)}${x.q<=0?'<small>Skończyło się</small>':dn<=3?`<small>Zużyj do ${f(zIso(x.do),{day:'numeric',month:'long'})}</small>`:x.min&&x.q<=x.min?'<small>Kończy się</small>':''}</span><button class="ikona" data-sp="${i}|${-kr}" aria-label="${esc(x.n)}: mniej" ${x.q<=0?'disabled':''}>${svg('minus')}</button><output>${il(x.q,x.j)}</output><button class="ikona" data-sp="${i}|${kr}" aria-label="${esc(x.n)}: więcej">${svg('plus')}</button></div>`}).join('');return g?`<div class="lista"><h3>${m==='Spiżarnia'?'Szafki':m}</h3>${g}</div>`:''}).join('')}
 <form class="dodaj" id="dodaj"><h2>Dodaj produkt</h2><label class="cale">Nazwa<input class="pole" id="fn" name="n" required maxlength="60" autocomplete="off" placeholder="np. kasza jaglana…"></label><label>Ilość<input class="pole" id="fq" name="q" type="number" inputmode="decimal" min="0.01" max="99999" step="any" required></label><label>Jednostka<select class="pole" id="fj" name="j">${opcje(JEDNOSTKI)}</select></label><label class="cale">Miejsce<select class="pole" id="fm" name="m"><option>Lodówka</option><option>Zamrażarka</option><option value="Spiżarnia">Szafki</option></select></label><button class="btn cale">Dodaj produkt</button></form></section>`}
};
const obecni=d=>s.obecnosc[d]||s.plan[d]?.je||s.domyslnie[(zIso(d).getDay()+6)%7];

const trasa=()=>{const h=location.hash.slice(1);return h.startsWith('danie-')?['danie',h.slice(6)]:h!=='danie'&&Object.hasOwn(widoki,h)?[h]:['kalendarz']};
const logo='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
function rysuj(nowy){
 const zalogowany=PODGLAD?s.ja:sesja;let h;
 if(!zalogowany)h=`<main class="log" tabindex="-1"><div>${talerz({t:'ryba',c:'#f6ead2',g:'#5d9a3c'},1)}<h1>Obiady</h1><p>Co dziś jemy, co kupić i co smakowało. Wspólnie dla całej rodziny.</p>${PODGLAD?`<button class="google" id="log">${logo}Zaloguj przez Google</button><p>To podgląd z przykładowymi danymi. Przycisk wpuszcza bez podawania konta.</p>`:'<div id="g"></div><p>Aplikacja zapisuje w rodzinnym arkuszu, kto i z czego korzysta, żeby można było ją ulepszać.</p>'}</div></main>`;
 else if(!s)h=`<main class="log" tabindex="-1"><div>${talerz(null,1)}<p role="status">${esc(stanSieci)||'Pobieram dane z arkusza…'}</p>${stanSieci?'<button class="btn jasny" id="ponow">Spróbuj ponownie</button>':''}</div></main>`;
 else{const[w,a]=trasa(),n=braki(iso(t0())).length;
 h=`<a class="skok" href="#tresc">Przejdź do treści</a><header><div class="in"><b>Obiady</b>${PODGLAD?`<label class="kto">Podgląd jako<select id="ja">${s.osoby.map(o=>`<option value="${o}" ${o===s.ja?'selected':''}>${imie(o)}</option>`).join('')}</select></label>`:`<span class="kto">${imie(s.ja)}<button id="wyl">Wyloguj</button></span>`}</div></header>${stanSieci?`<p class="siec" role="status">${esc(stanSieci)}</p>`:''}<nav aria-label="Główna">${[['kalendarz','Kalendarz','kal'],['zakupy','Zakupy','zak'],['obecnosc','Obecność','ob'],['spizarnia','Spiżarnia','sp']].map(([h,t,i])=>`<a href="#${h}" ${h===w||(w==='danie'&&h==='kalendarz')?'aria-current="page"':''}>${svg(i)}${t}${h==='zakupy'&&n?`<i aria-label="brakuje ${n}">${n}</i>`:''}</a>`).join('')}</nav><main id="tresc" tabindex="-1">${s.niepelny&&w!=='zakupy'?'<section class="in"><h1>Brak połączenia</h1><p>Bez internetu dostępna jest tylko lista zakupów.</p></section>':widoki[w](a)}${PODGLAD?'<p class="in demo">Podgląd z przykładowymi daniami. Zmiany zostają tylko w tej przeglądarce.<button id="reset">Przywróć dane początkowe</button></p>':instalacja?'<p class="in demo"><button id="inst">Zainstaluj aplikację na tym urządzeniu</button></p>':''}</main>`}
 if(h===naEkranie&&!nowy)return;naEkranie=h;
 const y=scrollY,ak=document.activeElement?.id;app.innerHTML=h;
 if(!zalogowany)przyciskGoogle();
 if(nowy){scrollTo(0,0);$('main').focus({preventScroll:true})}else{scrollTo(0,y);if(ak)document.getElementById(ak)?.focus({preventScroll:true})}}

document.addEventListener('click',async e=>{const b=e.target.closest('button,a');if(!b||b.closest('#toast'))return;const d=b.dataset;
 if(b.className==='skok'){e.preventDefault();$('main').focus();return}
 if(b.id==='log'){s.ja='tata';ls.set('stan',s);rysuj(1);return}
 if(b.id==='reset'){s=start();s.ja='tata';ls.set('stan',s);rysuj(1);return}
 if(b.id==='wyl'){if(kolejka.length){toast('Poczekaj, aż zmiany się zapiszą, i spróbuj ponownie.');sync()}else{zanotuj('wylogowanie');wyslij({akcja:'sync',sesja:sesja.token,zmiany:[],dziennik}).catch(()=>{});dziennik=[];ls.set('dziennik',null);wyloguj()}return}
 if(b.id==='ponow'){stanSieci='';rysuj();sync();return}
 if(b.id==='inst'){const i=instalacja;instalacja=null;await i.prompt();rysuj();return}
 if(d.idz){location.hash=d.idz;return}
 const kl=Object.keys(d)[0],sel=kl&&`[data-${kl}="${CSS.escape(d[kl])}"]`,x=id=>s.zakupy[tyg].find(x=>x.id===id),t=tyg;
 if(d.caly)caly=true;
 else if(d.m)mies=new Date(mies.getFullYear(),mies.getMonth()+ +d.m,1);
 else if(d.t)tyg=iso(dzien(zIso(tyg),+d.t));
 else if(d.o)obT=iso(dzien(zIso(obT),+d.o));
 else if(d.form){formularz=!formularz;rysuj();$(formularz?'#dn':'[data-form]').focus();return}
 else if(d.st){const dz=trasa()[1];zmien('status',{d:dz,st:s.plan[dz].st===d.st?'':d.st})}
 else if(d.gw){const r=s.plan[trasa()[1]].r;zmien('ocena',{r,g:+d.gw,k:$('#kom').value.trim()});toast('Ocena zapisana')}
 else if(d.nie){const p=x(d.nie),st=p.st;zmien('kupno',{t,id:p.id,st:st?'':'niepotrzebne'});toast(st?`${p.n}: znów na liście`:`${p.n}: niepotrzebne`,()=>zmien('kupno',{t,id:p.id,st}))}
 else if(d.usun){const p=x(d.usun);zmien('usun',{t,id:p.id});toast(`${p.n}: usunięte z listy`,()=>zmien('dopisz',{t,id:uid(),n:p.n,q:p.q,j:p.j,dz:p.dz}))}
 else if(d.sp){const[i,k]=d.sp.split('|'),p=s.sp[i];zmien('sp',{n:p.n,j:p.j,m:p.m,zm:Math.max(+k,-p.q)})}
 else return;
 rysuj();if(sel)$(sel)?.focus({preventScroll:true})});
document.addEventListener('change',e=>{const g=e.target,d=g.dataset,t=tyg;
 if(g.id==='ja'){s.ja=g.value;ls.set('stan',s)}
 else if(g.id==='tylko')tylko=g.checked;
 else if(d.kup){const p=s.zakupy[t].find(x=>x.id===d.kup),st=p.st,id=p.id;zmien('kupno',{t,id,st:g.checked?'kupione':''});toast(g.checked?`${p.n}: kupione${doSp(p)?', dodane do spiżarni':''}`:`${p.n}: do kupienia`,()=>zmien('kupno',{t,id,st}))}
 else if(d.ob){const[dz,o]=d.ob.split('|');zmien('obecnosc',{d:dz,o,jest:g.checked,je:obecni(dz)})}
 else if(g.id==='kom'){const r=s.plan[trasa()[1]].r;zmien('ocena',{r,g:s.oceny[r]?.[s.ja]?.[0]||0,k:g.value.trim()});toast('Komentarz zapisany');return}
 else return;
 rysuj()});
document.addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),n=v.n.trim(),q=+v.q;if(!n||!(q>0))return;
 if(e.target.id==='dopisz'){zmien('dopisz',{t:tyg,id:uid(),n,q,j:v.j,dz:v.dz});toast(`${n}: dopisane do listy`);naEkranie='';rysuj();$('#dn').focus()}
 else{zmien('spnowy',{n,q,j:v.j,m:v.m});toast(`${n}: dodano do spiżarni`);document.activeElement.blur();naEkranie='';rysuj()}});
addEventListener('hashchange',()=>{rysuj(1);if(s){const[w,d]=trasa();zanotuj(w,w==='danie'?s.przepisy[s.plan[d]?.r]?.n:'')}});
if(!PODGLAD){
 addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden){otwarcie();sync()}else{ostatnio=Date.now();if(dziennik.length)sync()}});setInterval(()=>{if(!document.hidden)sync()},20000);
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalacja=e;if(s&&!document.activeElement?.closest('form,#kom'))rysuj()});
 navigator.serviceWorker?.register('sw.js')}
otwarcie();rysuj();sync();
}
