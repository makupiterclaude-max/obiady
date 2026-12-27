const A=require('assert'),{w,tok,karty,wl,cr,pon,dz}=require('./arkusz.js');
const L=t=>w({akcja:'loguj',token:t}),l=L(tok()),m=L(tok({email:'m@gmail.com'}));A(l.ok&&l.osoba==='tata'&&m.osoba==='mama');
let nr=0;const S=(typ,d,s=l,id='o'+nr++)=>w({akcja:'sync',sesja:s.sesja,zmiany:[{id,typ,d}]}),K=n=>karty[n];
// logowanie
const obcy=cr.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey;
for(const[n,t]of Object.entries({obcyPodpis:tok({},obcy),innaAplikacja:tok({aud:'x'}),wygasly:tok({exp:1}),obcaOsoba:tok({email:'x@gmail.com'}),niepotwierdzony:tok({email_verified:false}),wystawca:tok({iss:'x'}),algNone:tok({},undefined,{alg:'none'}),nieznanyKlucz:tok({},undefined,{kid:'zz'}),smieci:'a.b.c',brak:undefined}))A(!L(t).ok,n);
A.equal(w({akcja:'sync',sesja:l.sesja.slice(0,-3)+'abc'}).kod,'sesja');A.equal(w({akcja:'sync'}).kod,'sesja');
// odczyt: tylko opublikowane tygodnie, bez danych o zdrowiu
let o=w({akcja:'sync',sesja:l.sesja});A(o.ok,o.blad);let s=o.stan;
A.equal(Object.keys(s.plan).length,7);A(!s.przepisy.P01);A(!s.zakupy[dz(pon,7)]);A(!JSON.stringify(o).includes('TAJNE'));
A.deepEqual({...s.plan[dz(pon,1)]},{r:'P06',nr:2,z:2,je:['mama','syn'],st:''});A.deepEqual(s.domyslnie[1],['mama','syn']);A.equal(s.przepisy.P06.i.length,8);A.equal(s.przepisy.P06.i[0][1],800);A.equal(s.przepisy.P08.mk[0],410);
// zakup z przepisu nie zmienia spiżarni
o=S('kupno',{t:pon,id:'L1',st:'kupione'});A.equal(o.stan.zakupy[pon][0].kto,'tata');A.equal(o.stan.sp.length,1);
// dopisany produkt: po zakupie do spiżarni z przeliczeniem jednostek, po odznaczeniu z powrotem
o=S('dopisz',{t:pon,id:'w1',n:'mleko 2%',q:2,j:'l',dz:'Inne'},m);A.equal(o.stan.zakupy[pon].at(-1).wl,'mama');
o=S('kupno',{t:pon,id:'w1',st:'kupione'},l,'raz');A.equal(o.stan.sp[0].q,2500);A.equal(S('kupno',{t:pon,id:'w1',st:'kupione'},l,'raz').stan.sp[0].q,2500);A.equal(S('kupno',{t:pon,id:'w1',st:'kupione'}).stan.sp[0].q,2500);
A.equal(S('kupno',{t:pon,id:'w1',st:''}).stan.sp[0].q,500);
S('dopisz',{t:dz(pon,7),id:'w2',n:'=1+1',q:1,j:'opak.',dz:'Mrożonki'});o=S('kupno',{t:dz(pon,7),id:'w2',st:'kupione'});A.deepEqual({...o.stan.sp[1]},{n:'=1+1',q:1,j:'opak.',m:'Zamrażarka',min:0,do:''});A.equal(o.stan.zakupy[dz(pon,7)].length,1);
A(S('usun',{t:pon,id:'L1'}).bledy.length);A.equal(S('usun',{t:pon,id:'w1'}).stan.zakupy[pon].length,2);A(S('kupno',{t:pon,id:'w1',st:'kupione'}).bledy.length);
// produkty codzienne nie trafiają do spiżarni
for(const dz of['Warzywa i owoce','Mięso i ryby','Nabiał i jajka','Pieczywo','Przyprawy i tłuszcze']){const id='c'+nr;S('dopisz',{t:pon,id,n:'mleko 2%',q:1,j:'l',dz});const x=S('kupno',{t:pon,id,st:'kupione'});A.equal(x.bledy.length,0);A.equal(x.stan.sp[0].q,500);A.equal(x.stan.sp.length,2);A.equal(S('kupno',{t:pon,id,st:''}).stan.sp[0].q,500);S('usun',{t:pon,id})}
// reszta zmian
A.equal(S('status',{d:dz(pon,2),st:'ugotowane'}).stan.plan[dz(pon,2)].st,'ugotowane');A.equal(K('Plan tygodnia')[3][9],'Ugotowane');
S('ocena',{r:'P07',g:4,k:'dobre'});o=S('ocena',{r:'P07',g:5,k:'=x'});A.deepEqual([...o.stan.oceny.P07.tata],[5,'=x']);A.equal(K('Oceny').length,3);
const j=dz(pon,8);o=S('obecnosc',{d:j,o:'tata',jest:true,je:['mama','syn']});A.deepEqual([...o.stan.obecnosc[j]],['mama','tata','syn']);A.equal(K('Harmonogram tygodnia')[1][1],'Wtorek');A.equal(S('obecnosc',{d:j,o:'syn',jest:false}).stan.obecnosc[j].length,2);
A.equal(S('sp',{n:'Mleko 2%',j:'ml',m:'Lodówka',zm:-900}).stan.sp[0].q,0);A.equal(S('spnowy',{n:'Kasza',q:400,j:'g',m:'Spiżarnia'}).stan.sp.length,3);A.equal(S('spnowy',{n:'kasza',q:100,j:'g',m:'Spiżarnia'}).stan.sp[2].q,500);
// błędne dane nie psują arkusza
const przed=JSON.stringify(karty);for(const[t,d]of[['x',{}],['constructor',{}],['ocena',{r:'P07',g:9}],['dopisz',{t:'zle',id:'q',n:'a',q:1,j:'g',dz:'Inne'}],['dopisz',{t:pon,id:'q',n:'a',q:-1,j:'g',dz:'Inne'}],['obecnosc',{d:j,o:'obcy',jest:true}],['status',{d:pon,st:'toString'}]])A(S(t,d).bledy.length,t);A.equal(JSON.stringify(karty),przed);
wl.DOMOWNICY='mama=m@gmail.com';A.equal(w({akcja:'sync',sesja:l.sesja}).kod,'sesja');
console.log('skrypt OK');
