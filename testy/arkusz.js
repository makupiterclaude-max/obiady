// Udawany arkusz Google z prawdziwym skryptem Kod.gs. Uruchomiony wprost: serwer dla testu ekranów (port 8124).
const fs=require('fs'),vm=require('vm'),cr=require('crypto'),path=require('path');
const {publicKey,privateKey}=cr.generateKeyPairSync('rsa',{modulusLength:2048}),jwk={...publicKey.export({format:'jwk'}),kid:'k1'};
const wl={KLIENT_ID:'moj',DOMOWNICY:'mama=m@gmail.com, tata=T@gmail.com, syn=s@gmail.com'},cache={},karty={};
const war=v=>typeof v!=='string'?v:v[0]==="'"?v.slice(1):/^\d{4}-\d\d-\d\d$/.test(v)?new Date(v+'T00:00:00+01:00'):/^[=+@]/.test(v)?'#FORMUŁA':v;
const karta=n=>{const k=karty[n];return{getDataRange:()=>({getValues:()=>k.map(w=>[...w])}),getLastRow:()=>k.length,getMaxRows:()=>1000,insertRowsAfter(){},deleteRow:r=>k.splice(r-1,1),getRange:(r,c)=>({setValues:t=>t.forEach((w,i)=>{k[r-1+i]=w.map(war)}),setValue:v=>{if(n==='Spiżarnia'&&k[0][c-1]==='Status')throw Error('zapis w kolumnie formuły');while(k.length<r)k.push(k[0].map(()=>''));k[r-1][c-1]=war(v)}})}};
const bajty=b=>[...Buffer.from(b)].map(x=>x>127?x-256:x);
const fmt=(d,tz,w)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return w.replace('yyyy',p.year).replace('MM',p.month).replace('dd',p.day).replace('HH',p.hour).replace('mm',p.minute).replace('ss',p.second)};
const ctx={console:{error(){},log(){}},BigInt,Utilities:{formatDate:fmt,base64EncodeWebSafe:x=>Buffer.from(x).toString('base64').replace(/\+/g,'-').replace(/\//g,'_'),base64DecodeWebSafe:x=>bajty(Buffer.from(x,'base64url')),newBlob:b=>({getDataAsString:()=>Buffer.from(b).toString()}),computeDigest:(a,t)=>bajty(cr.createHash('sha256').update(t).digest()),computeHmacSha256Signature:(t,k)=>bajty(cr.createHmac('sha256',k).update(t).digest()),getUuid:()=>cr.randomUUID(),DigestAlgorithm:{},Charset:{}},
PropertiesService:{getScriptProperties:()=>({getProperty:k=>wl[k]||null,setProperty:(k,v)=>wl[k]=v})},LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>true,releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>cache[k]=v})},UrlFetchApp:{fetch:()=>({getContentText:()=>JSON.stringify({keys:[jwk]})})},SpreadsheetApp:{getActive:()=>({getSpreadsheetTimeZone:()=>'Europe/Warsaw',getName:()=>'test',getSheetByName:n=>karty[n]?karta(n):null}),flush(){}},ContentService:{MimeType:{},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../skrypt/Kod.gs'),'utf8'),ctx);
const {PRZEPISY,}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../docs/dane-demo.js'),'utf8')+';({PRZEPISY:PRZEPISY_DEMO})');
const dz=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dzis=fmt(new Date(),'Europe/Warsaw','yyyy-MM-dd'),pon=dz(dzis,-((new Date(dzis+'T12:00:00Z').getUTCDay()+6)%7));
function zasiej(){
 const D=ctx.DNI||['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
 Object.assign(karty,{
 'Rodzina':[['Osoba','Zdrowie'],['Tata','TAJNE']],
 'Harmonogram domyślny':[['Dzień','Mama','Tata','Syn'],...D.map((d,i)=>[d,true,i!==1&&i!==2,true])],
 'Harmonogram tygodnia':[['Data','Dzień','Mama','Tata','Syn','Uwagi'],...Array.from({length:9},()=>['','',false,false,false,''])],
 'Spiżarnia':[['Produkt','Kategoria','Miejsce','Ilość','Jednostka','Stan minimalny','Data ważności','Status','Ostatnia aktualizacja'],['Mleko 2%','Nabiał','Lodówka',500,'ml','','','OK','']],
 'Tygodnie':[['Od','Do','Status','Uwagi'],[war(pon),war(dz(pon,6)),'Opublikowany',''],[war(dz(pon,7)),war(dz(pon,13)),'Szkic','']],
 'Przepisy':[['ID','Nazwa','Typ','Kolory','Czas (min)','Sprzęt','Porcje','Kcal','Białko (g)','Tłuszcz (g)','Węglowodany (g)','Składniki','Przygotowanie','Zdjęcie'],...Object.entries(PRZEPISY).map(([id,p])=>[id,p.n,p.t,p.c+', '+p.g,p.min,p.s,p.por,...p.mk,p.i.map(x=>x.slice(0,4).join(' | ')).join('\n'),p.k.join('\n'),''])],
 'Plan tygodnia':[['Data','Dzień','Kto je','Liczba porcji','Danie','Starcza na (dni)','Czas przygotowania (min)','Sprzęt','Przepis (link)','Status','ID przepisu','Dzień dania'],...['P06','P06','P07','P08','P08','P09','P10','P01'].map((r,i)=>[war(dz(pon,i)),D[i%7],i===1||i===2?'Mama, Syn':'Mama, Tata, Syn',3,PRZEPISY[r].n,[2,2,1,2,2,1,1,1][i],30,'','','Zaplanowane',r,[1,2,1,1,2,1,1,1][i]])],
 'Lista zakupów':[['ID','Tydzień','Produkt','Ilość','Jednostka','Dział','ID przepisów','Stan','Kto','Kiedy','Dopisane'],['L1',war(pon),'Cukinia',2,'szt.','Warzywa i owoce','P07','','','',''],['L2',war(pon),'Ryż',550,'g','Produkty suche','P07, P08','','','',''],['L3',war(dz(pon,7)),'Szkicowy',1,'szt.','Inne','P01','','','','']],
 'Dziennik':[['Kiedy','Kto','Czynność','Szczegóły']],
 'Oceny':[['ID przepisu','Osoba','Ocena','Komentarz','Data'],['P07','syn',3,'ok','']]})}
zasiej();
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),tok=(z={},k=privateKey,h={})=>{const t=b({alg:'RS256',kid:'k1',...h})+'.'+b({aud:'moj',iss:'https://accounts.google.com',exp:Date.now()/1000+60,email:'t@gmail.com',email_verified:true,...z});return t+'.'+cr.sign('sha256',Buffer.from(t),k).toString('base64url')};
const w=d=>ctx.doPost({postData:{contents:typeof d==='string'?d:JSON.stringify(d)}});
module.exports={w,tok,karty,wl,cr,pon,dz};
if(require.main===module)require('http').createServer((q,r)=>{let t='';q.on('data',x=>t+=x).on('end',()=>{r.setHeader('Content-Type','application/json');r.end(q.url==='/token'?JSON.stringify(tok()):q.url==='/karty'?JSON.stringify(karty):JSON.stringify(w(t)))})}).listen(8124);
