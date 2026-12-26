{
const $=(s,e=document)=>e.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const ik={kal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',zak:'<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',ob:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 7M18 14.500c2.500.8 3.500 2.800 3.500 5.500"/>',sp:'<path d="M7 3h10v4H7zM6 7h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM5 12h14v5H5"/>',l:'<path d="M15 5l-7 7 7 7"/>',p:'<path d="M9 5l7 7-7 7"/>',ok:'<path d="M5 13l5 5 9-11"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ik[n]}</svg>`;
const gwiazda='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.200l1.500-7L2 9.400l7-.8z"/></svg>';
// daty liczone lokalnie, tydzień od poniedziałku
const dzien=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const zIso=s=>{const[a,b,c]=s.split('-');return new Date(a,b-1,c)};
const pon=d=>dzien(d,-(d.getDay()+6)%7);
const nrTyg=d=>{const c=dzien(pon(d),3),s=new Date(c.getFullYear(),0,4);return 1+Math.round((pon(c)-pon(s))/6048e5)};
const f=(d,o)=>new Intl.DateTimeFormat('pl-PL',o).format(d);
const zakres=t=>`${f(t,{day:'numeric',month:'short'})} – ${f(dzien(t,6),{day:'numeric',month:'short'})}`;
const licz=(n,a,b,c)=>`${n} ${n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c}`;
const il=(q,j)=>`${new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(q)}\u00a0${j}`;
const imie=id=>OSOBY.find(o=>o.id===id).n;
const dzis=()=>{const n=new Date();return dzien(n,0)};
const T0=pon(dzis());

// ---- dane: w podglądzie lokalne, w gotowej aplikacji ze skryptu Google
const KLUCZ='obiady-podglad-1';
function start(){
 const plan={},zakupy={},obecnosc={};
 for(const[t,dni]of Object.entries(PLAN_DEMO)){
  const p=dzien(T0,t*7);
  dni.forEach((x,i)=>{if(!x)return;const d=dzien(p,i);plan[iso(d)]={r:x[0],nr:x[1],z:x[2],je:t==='0'&&i===3?['mama','tata']:DOMYSLNIE[i],st:d<dzis()?'ugotowane':''}});
  const poz={};
  for(const r of new Set(dni.filter(Boolean).map(x=>x[0])))for(const[n,q,j,dz,dom]of PRZEPISY[r].i){if(dom)continue;const k=n+'|'+j;(poz[k]??={n,q:0,j,dz,r:[],st:'',kto:''}).q+=q;poz[k].r.push(r)}
  zakupy[iso(p)]=Object.values(poz).map((x,i)=>({...x,id:`${t}-${i}`}));
 }
 zakupy[iso(dzien(T0,-7))].forEach(x=>{x.st='kupione';x.kto='mama'});
 zakupy[iso(T0)].forEach((x,i,a)=>{if(i<a.length-4){x.st='kupione';x.kto=i%3?'mama':'tata'}});
 return{ja:'',plan,zakupy,obecnosc,oceny:structuredClone(OCENY_DEMO),sp:SPIZARNIA_DEMO.map(([n,q,j,m,min,dni])=>({n,q,j,m,min,do:iso(dzien(dzis(),dni))})),dnia:iso(T0)}}
let s;try{s=JSON.parse(localStorage.getItem(KLUCZ))}catch{}
if(!s||s.dnia!==iso(T0))s=start();
const zapisz=()=>{try{localStorage.setItem(KLUCZ,JSON.stringify(s))}catch{}};
let mies=new Date(dzis().getFullYear(),dzis().getMonth(),1),tyg=iso(T0),obT=iso(dzien(T0,14)),tylko=false,caly=false,zegar;
function toast(t,cofnij){const e=$('#toast');clearTimeout(zegar);e.textContent=t;e.hidden=false;e.style.paddingRight=cofnij?'8px':'20px';if(cofnij){const b=document.createElement('button');b.textContent='Cofnij';b.onclick=()=>{cofnij();zapisz();e.hidden=true;rysuj()};e.append(b)}zegar=setTimeout(()=>e.hidden=true,5000)}

const braki=t=>(s.zakupy[t]||[]).filter(x=>!x.st);
function alarm(link){const b=braki(iso(T0));if(!b.length)return'';
 const dan=[...new Set(b.flatMap(x=>x.r))].map(r=>PRZEPISY[r].n);
 return`<div class="alarm"><div class="in"><p><strong>Tydzień już trwa, a ${licz(b.length,'produkt nie jest kupiony','produkty nie są kupione','produktów nie jest kupionych')}.</strong> Potrzebne do: ${dan.join(', ')}.</p>${link?'<a href="#zakupy">Otwórz listę zakupów</a>':''}</div></div>`}

const widoki={
kalendarz(){
 const d=iso(dzis()),x=s.plan[d],p=x&&PRZEPISY[x.r];
 const od=pon(mies),kon=new Date(mies.getFullYear(),mies.getMonth()+1,0),ile=Math.ceil((Math.round((kon-od)/864e5)+1)/7)*7;
 const skrot=!caly&&mies.getMonth()===dzis().getMonth()&&mies.getFullYear()===dzis().getFullYear()?Math.max(0,Math.round((T0-od)/864e5)-7):0;
 let k='';for(let i=skrot;i<ile;i++){const dd=dzien(od,i),y=s.plan[iso(dd)],kl=(dd.getMonth()!==mies.getMonth()?' inny':'')+(iso(dd)===d?' dzisiaj':'')+(y&&y.nr<y.z&&i%7<6?' laczy':'');
  k+=y?`<button class="dz ma${kl}" data-idz="danie-${iso(dd)}" aria-label="${f(dd,{weekday:'long',day:'numeric',month:'long'})}: ${PRZEPISY[y.r].n}${y.st?', '+y.st:''}"><span class="kolo">${talerz(PRZEPISY[y.r])}${y.st==='ugotowane'?`<span class="ptak">${svg('ok')}</span>`:''}</span><b>${dd.getDate()}</b><span class="nazwa">${PRZEPISY[y.r].n}</span></button>`
   :`<div class="dz${kl}"><span class="kolo"></span><b>${dd.getDate()}</b><span class="nazwa"></span></div>`}
 return`<div class="dzis"><div class="in"><div>${p?`<p>Dziś na obiad</p><h1>${p.n}</h1><p>${x.nr>1?'Z wczoraj, wystarczy odgrzać':p.min+' minut'}. Je: ${x.je.map(imie).join(', ').toLowerCase()}.</p><button class="btn jasny" data-idz="danie-${d}">Zobacz przepis</button>`:'<h1>Dziś bez planu obiadu</h1><p>Wybierz inny dzień w kalendarzu.</p>'}</div>${talerz(p,1)}</div></div>${alarm(1)}
 <section class="in"><div class="pasek"><h2>${f(mies,{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())}</h2><button class="ikona" data-m="-1" aria-label="Poprzedni miesiąc">${svg('l')}</button><button class="ikona" data-m="1" aria-label="Następny miesiąc">${svg('p')}</button></div>
 <div class="kal">${['pon.','wt.','śr.','czw.','pt.','sob.','niedz.'].map(x=>`<span class="dt">${x}</span>`).join('')}${k}</div>${skrot?'<button class="btn lekki" data-caly="1" style="margin-top:16px">Pokaż cały miesiąc</button>':''}<p class="opis">Pełny talerz to zaplanowany obiad. Połączone talerze to jedno danie na dwa dni.</p></section>`},

danie(d){
 const x=s.plan[d];if(!x)return`<section class="in"><h1>Brak obiadu w tym dniu</h1><p><a href="#kalendarz">Wróć do kalendarza</a></p></section>`;
 const p=PRZEPISY[x.r],o=s.oceny[x.r]||{},w=Object.values(o).map(v=>v[0]).filter(Boolean),sr=w.length?w.reduce((a,b)=>a+b)/w.length:0;
 return`<div class="danie"><div class="in"><a class="wroc" href="#kalendarz"><span class="ikona" style="background:#ffffff26;width:36px;height:36px">${svg('l')}</span>Kalendarz</a>${talerz(p,1)}<div style="display:grid;gap:14px"><p>${f(zIso(d),{weekday:'long',day:'numeric',month:'long'})}${x.z>1?`, dzień ${x.nr} z ${x.z}`:''}</p><h1>${p.n}</h1><dl class="dane"><div><dt>Czas</dt><dd>${p.min} min</dd></div><div><dt>Porcje</dt><dd>${p.por}</dd></div><div><dt>Sprzęt</dt><dd>${p.s}</dd></div><div><dt>Je</dt><dd>${x.je.map(imie).join(', ')}</dd></div></dl></div></div></div>
 <div class="in kol"><div><h2>Składniki</h2><ul class="skl">${p.i.map(i=>`<li>${i[0]}<span>${il(i[1],i[2])}</span></li>`).join('')}</ul></div><div><h2>Przygotowanie</h2><ol class="kroki">${p.k.map(k=>`<li><span>${k}</span></li>`).join('')}</ol></div>
 <div><h2>Czy obiad się odbył?</h2><div class="rzad">${[['ugotowane','Ugotowane'],['pominięte','Pominięte']].map(([v,n])=>`<button class="btn lekki" data-st="${v}" aria-pressed="${x.st===v}">${n}</button>`).join('')}</div><p class="opis">Dzięki temu spiżarnia będzie wiedziała, co zostało zużyte.</p></div>
 <div><h2>Oceny${sr?`: ${new Intl.NumberFormat('pl-PL',{maximumFractionDigits:1}).format(sr)} z 5`:''}</h2>${sr?`<p>${sr>=4?'To danie chętnie wróci do jadłospisu.':sr<3?'To danie nie wróci do jadłospisu.':'To danie może wrócić od czasu do czasu.'}</p>`:'<p>Nikt jeszcze nie ocenił tego dania.</p>'}
 ${[...OSOBY].sort((a,b)=>(b.id===s.ja)-(a.id===s.ja)).map(({id,n})=>{const v=o[id]||[0,''],ja=id===s.ja;return`<div class="oc"><div><b>${ja?'Ty':n}</b>${ja?`<span class="gw" role="group" aria-label="Twoja ocena">${[1,2,3,4,5].map(g=>`<button data-gw="${g}" class="${g<=v[0]?'on':''}" aria-pressed="${g===v[0]}" aria-label="${g} z 5">${gwiazda}</button>`).join('')}</span>`:v[0]?`<span class="gw" role="img" aria-label="${v[0]} z 5">${[1,2,3,4,5].map(g=>`<span class="${g<=v[0]?'on':''}">${gwiazda}</span>`).join('')}</span>`:'<span style="color:var(--cichy)">jeszcze bez oceny</span>'}</div>${ja?`<input class="pole" id="kom" name="komentarz" autocomplete="off" aria-label="Twój komentarz" placeholder="Komentarz, np. mniej soli…" value="${esc(v[1])}">`:v[1]?`<span>${esc(v[1])}</span>`:''}</div>`}).join('')}</div></div>`},

zakupy(){
 const l=s.zakupy[tyg]||[],zost=braki(tyg).length,got=l.length-zost,t=zIso(tyg);
 const w=tylko?l.filter(x=>!x.st):l;
 return`${tyg===iso(T0)?alarm():''}<section class="in waskie"><div class="pasek"><h1>Zakupy</h1><button class="ikona" data-t="-7" aria-label="Poprzedni tydzień" ${s.zakupy[iso(dzien(t,-7))]?'':'disabled'}>${svg('l')}</button><button class="ikona" data-t="7" aria-label="Następny tydzień" ${s.zakupy[iso(dzien(t,7))]?'':'disabled'}>${svg('p')}</button></div>
 <h3>${tyg===iso(T0)?'Ten tydzień':tyg>iso(T0)?'Następny tydzień':'Poprzedni tydzień'}, ${zakres(t)}</h3><div class="post"><i style="transform:scaleX(${l.length?got/l.length:0})"></i></div><p>${zost?`Do kupienia: ${zost} z ${l.length}`:'Wszystko kupione'}</p>
 <label style="display:inline-flex;gap:10px;align-items:center;min-height:48px"><input type="checkbox" id="tylko" ${tylko?'checked':''} style="width:20px;height:20px;accent-color:var(--akcent)">Pokaż tylko to, czego brakuje</label>
 <div class="lista">${DZIALY.map(dz=>{const g=w.filter(x=>x.dz===dz);return g.length?`<h3>${dz}</h3>${g.map(x=>`<div class="pr ${x.st==='kupione'?'kup':x.st?'nie':''}"><label><input type="checkbox" id="z${x.id}" data-kup="${x.id}" ${x.st==='kupione'?'checked':''}><span><span class="t">${x.n}</span><small>${x.st==='kupione'?`Kupione: ${imie(x.kto).toLowerCase()}`:x.st?'Niepotrzebne':x.r.map(r=>PRZEPISY[r].n).join(', ')}</small></span><em>${il(x.q,x.j)}</em></label>${x.st==='kupione'?'':`<button class="male" data-nie="${x.id}" aria-label="${x.n}: ${x.st?'przywróć na listę':'oznacz jako niepotrzebne'}">${x.st?'Przywróć':'Pomiń'}</button>`}</div>`).join('')}`:''}).join('')||'<p style="padding:32px 0">Niczego nie brakuje. Wyłącz filtr, aby zobaczyć całą listę.</p>'}</div></section>`},

obecnosc(){
 const t=zIso(obT),pl=!!s.zakupy[obT];
 return`<section class="in waskie"><div class="pasek"><h1>Kto je w domu</h1><button class="ikona" data-o="-7" aria-label="Poprzedni tydzień" ${obT>iso(T0)?'':'disabled'}>${svg('l')}</button><button class="ikona" data-o="7" aria-label="Następny tydzień" ${obT<iso(dzien(T0,28))?'':'disabled'}>${svg('p')}</button></div><h3 style="margin-bottom:14px">Tydzień ${nrTyg(t)}, ${zakres(t)}</h3>
 <p class="info">${pl?'Ten tydzień jest już zaplanowany. Po zmianie trzeba ponownie ułożyć jadłospis.':'Ten tydzień czeka na zaplanowanie. Zaznacz, kto będzie jadł obiad.'}</p>
 <table class="ob"><thead><tr><th scope="col">Dzień</th>${OSOBY.map(o=>`<th scope="col">${o.n}</th>`).join('')}</tr></thead><tbody>${DOMYSLNIE.map((dm,i)=>{const d=dzien(t,i),a=s.obecnosc[iso(d)]||s.plan[iso(d)]?.je||dm;return`<tr><th scope="row">${f(d,{weekday:'long'}).replace(/^./,c=>c.toUpperCase())}<small>${f(d,{day:'numeric',month:'long'})}</small></th>${OSOBY.map(o=>`<td><label><input type="checkbox" id="o${i}${o.id}" data-ob="${iso(d)}|${o.id}" aria-label="${o.n}, ${f(d,{weekday:'long'})}" ${a.includes(o.id)?'checked':''}></label></td>`).join('')}</tr>`}).join('')}</tbody></table><p class="opis">Talerz oznacza obecność. Bez zmian obowiązuje wasz domyślny harmonogram.</p></section>`},

spizarnia(){
 return`<section class="in waskie"><h1>Spiżarnia</h1>${['Lodówka','Zamrażarka','Szafka'].map(m=>`<div class="lista"><h3>${m}</h3>${s.sp.map((x,i)=>{if(x.m!==m)return'';const dn=Math.round((zIso(x.do)-dzis())/864e5),kr=x.j==='g'?50:x.j==='kg'||x.j==='l'?.5:1;return`<div class="sp"><span>${esc(x.n)}${x.q<=0?'<small>Skończyło się</small>':dn<=3?`<small>Zużyj do ${f(zIso(x.do),{day:'numeric',month:'long'})}</small>`:x.q<x.min?'<small>Kończy się</small>':''}</span><button class="ikona" data-sp="${i}|${-kr}" aria-label="${esc(x.n)}: mniej" ${x.q<=0?'disabled':''}>${svg('minus')}</button><output>${esc(il(x.q,x.j))}</output><button class="ikona" data-sp="${i}|${kr}" aria-label="${esc(x.n)}: więcej">${svg('plus')}</button></div>`}).join('')}</div>`).join('')}
 <form class="dodaj" id="dodaj"><h2>Dodaj produkt</h2><label class="cale">Nazwa<input class="pole" id="fn" name="nazwa" required maxlength="60" autocomplete="off" placeholder="np. kasza jaglana…"></label><label>Ilość<input class="pole" id="fq" name="ilosc" type="number" inputmode="decimal" min="0.01" step="any" required></label><label>Jednostka<select class="pole" id="fj" name="jednostka"><option>g</option><option>kg</option><option>l</option><option>szt.</option></select></label><label class="cale">Miejsce<select class="pole" id="fm" name="miejsce"><option>Lodówka</option><option>Zamrażarka</option><option>Szafka</option></select></label><button class="btn cale">Dodaj produkt</button></form></section>`}
};

const trasa=()=>{const h=location.hash.slice(1);return h.startsWith('danie-')?['danie',h.slice(6)]:widoki[h]?[h]:['kalendarz']};
function rysuj(nowy){
 if(!s.ja){app.innerHTML=`<main class="log" tabindex="-1"><div>${talerz(PRZEPISY.r3,1)}<h1>Obiady</h1><p>Co dziś jemy, co kupić i co smakowało. Wspólnie dla całej rodziny.</p><button class="google" id="log"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>Zaloguj przez Google</button><p>To podgląd z przykładowymi danymi. Przycisk wpuszcza bez podawania konta.</p></div></main>`;return}
 const[w,a]=trasa(),y=scrollY,ak=document.activeElement?.id,n=braki(iso(T0)).length;
 app.innerHTML=`<a class="skok" href="#tresc">Przejdź do treści</a><header><div class="in"><b>Obiady</b><label class="kto">Podgląd jako<select id="ja">${OSOBY.map(o=>`<option value="${o.id}" ${o.id===s.ja?'selected':''}>${o.n}</option>`).join('')}</select></label></div></header><nav aria-label="Główna">${[['kalendarz','Kalendarz','kal'],['zakupy','Zakupy','zak'],['obecnosc','Obecność','ob'],['spizarnia','Spiżarnia','sp']].map(([h,t,i])=>`<a href="#${h}" ${h===w||(w==='danie'&&h==='kalendarz')?'aria-current="page"':''}>${svg(i)}${t}${h==='zakupy'&&n?`<i aria-label="brakuje ${n}">${n}</i>`:''}</a>`).join('')}</nav><main id="tresc" tabindex="-1">${widoki[w](a)}<p class="in demo">Podgląd z przykładowymi daniami. Zmiany zostają tylko w tej przeglądarce.<button id="reset">Przywróć dane początkowe</button></p></main>`;
 if(nowy){scrollTo(0,0);$('main').focus({preventScroll:true})}else{scrollTo(0,y);if(ak)document.getElementById(ak)?.focus({preventScroll:true})}}

document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(b.className==='skok'){e.preventDefault();$('main').focus();return}
 if(b.id==='log'){s.ja='tata';zapisz();rysuj(1);return}
 if(b.id==='reset'){s=start();s.ja='tata';zapisz();rysuj(1);return}
 if(d.idz){location.hash=d.idz;return}
 const sel=Object.keys(d)[0]&&`[data-${Object.keys(d)[0]}="${d[Object.keys(d)[0]]}"]`;
 if(d.caly)caly=true;
 else if(d.m)mies=new Date(mies.getFullYear(),mies.getMonth()+ +d.m,1);
 else if(d.t)tyg=iso(dzien(zIso(tyg),+d.t));
 else if(d.o)obT=iso(dzien(zIso(obT),+d.o));
 else if(d.st){const x=s.plan[trasa()[1]];x.st=x.st===d.st?'':d.st}
 else if(d.gw){const r=s.plan[trasa()[1]].r,o=(s.oceny[r]??={});o[s.ja]=[+d.gw,o[s.ja]?.[1]||''];toast('Ocena zapisana')}
 else if(d.nie){const x=s.zakupy[tyg].find(x=>x.id===d.nie),st=x.st;x.st=st?'':'niepotrzebne';toast(st?`${x.n}: znów na liście`:`${x.n}: niepotrzebne`,()=>x.st=st)}
 else if(d.sp){const[i,k]=d.sp.split('|'),x=s.sp[i];x.q=Math.max(0,Math.round((x.q+ +k)*100)/100)}
 else return;
 zapisz();rysuj();if(sel)$(sel)?.focus({preventScroll:true})});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(t.id==='ja')s.ja=t.value;
 else if(t.id==='tylko')tylko=t.checked;
 else if(d.kup){const x=s.zakupy[tyg].find(x=>x.id===d.kup),b=[x.st,x.kto];x.st=t.checked?'kupione':'';x.kto=t.checked?s.ja:'';toast(t.checked?`${x.n}: kupione`:`${x.n}: do kupienia`,()=>[x.st,x.kto]=b)}
 else if(d.ob){const[dz,o]=d.ob.split('|'),i=(zIso(dz).getDay()+6)%7,a=new Set(s.obecnosc[dz]||s.plan[dz]?.je||DOMYSLNIE[i]);t.checked?a.add(o):a.delete(o);s.obecnosc[dz]=[...a]}
 else if(t.id==='kom'){const r=s.plan[trasa()[1]].r,o=(s.oceny[r]??={});o[s.ja]=[o[s.ja]?.[0]||0,t.value.trim()];toast('Komentarz zapisany');zapisz();return}
 else return;
 zapisz();rysuj()});
document.addEventListener('submit',e=>{e.preventDefault();const v=new FormData(e.target),n=v.get('nazwa').trim();if(!n)return;
 s.sp.push({n,q:+v.get('ilosc'),j:v.get('jednostka'),m:v.get('miejsce'),min:0,do:iso(dzien(dzis(),365))});e.target.reset();document.activeElement.blur();zapisz();toast(`${n}: dodano do spiżarni`);rysuj()});
addEventListener('hashchange',()=>rysuj(1));
rysuj();
}
