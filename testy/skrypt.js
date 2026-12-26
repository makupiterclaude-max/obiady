const fs=require('fs'),vm=require('vm'),cr=require('crypto'),A=require('assert');
const {publicKey,privateKey}=cr.generateKeyPairSync('rsa',{modulusLength:2048}),jwk={...publicKey.export({format:'jwk'}),kid:'k1'};
const wl={KLIENT_ID:'moj',DOMOWNICY:'mama=m@gmail.com, tata=T@gmail.com'},cache={},karty={'Harmonogram domyślny':Array(8).fill([1])};
const bajty=b=>[...Buffer.from(b)].map(x=>x>127?x-256:x),karta=n=>({getLastRow:()=>karty[n].length,appendRow:r=>karty[n].push(r),getDataRange:()=>({getValues:()=>karty[n]})});
const plik={getSheetByName:n=>karty[n]&&karta(n),insertSheet:n=>(karty[n]=[],karta(n))};
const ctx={console:{error(){},log(){}},BigInt,Utilities:{base64EncodeWebSafe:x=>Buffer.from(x).toString('base64').replace(/\+/g,'-').replace(/\//g,'_'),base64DecodeWebSafe:x=>bajty(Buffer.from(x,'base64url')),newBlob:b=>({getDataAsString:()=>Buffer.from(b).toString()}),computeDigest:(a,t)=>bajty(cr.createHash('sha256').update(t).digest()),computeHmacSha256Signature:(t,k)=>bajty(cr.createHmac('sha256',k).update(t).digest()),getUuid:()=>cr.randomUUID(),DigestAlgorithm:{},Charset:{}},
PropertiesService:{getScriptProperties:()=>({getProperty:k=>wl[k]||null,setProperty:(k,v)=>wl[k]=v})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>cache[k]=v})},UrlFetchApp:{fetch:()=>({getContentText:()=>JSON.stringify({keys:[jwk]})})},SpreadsheetApp:{getActive:()=>plik,flush(){}},ContentService:{MimeType:{},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../skrypt/Kod.gs','utf8'),ctx);
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),tok=(z={},k=privateKey,h={})=>{const t=b({alg:'RS256',kid:'k1',...h})+'.'+b({aud:'moj',iss:'https://accounts.google.com',exp:Date.now()/1000+60,email:'t@gmail.com',email_verified:true,...z});return t+'.'+cr.sign('sha256',Buffer.from(t),k).toString('base64url')};
const w=d=>ctx.doPost({postData:{contents:JSON.stringify(d)}}),L=t=>w({akcja:'loguj',token:t});
const l=L(tok());A(l.ok&&l.osoba==='tata');
const p=w({akcja:'proba',sesja:l.sesja});A(p.ok&&p.zapisow===1&&p.dniWHarmonogramie===7);A(w({akcja:'proba',sesja:l.sesja}).zapisow===2);
const obcy=cr.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey;
for(const[n,t]of Object.entries({obcyPodpis:tok({},obcy),innaAplikacja:tok({aud:'x'}),wygasly:tok({exp:1}),obcaOsoba:tok({email:'x@gmail.com'}),niepotwierdzony:tok({email_verified:false}),wystawca:tok({iss:'x'}),algNone:tok({},privateKey,{alg:'none'}),nieznanyKlucz:tok({},privateKey,{kid:'zz'}),smieci:'a.b.c',brak:undefined}))A(!L(t).ok,n);
A(!w({akcja:'proba',sesja:l.sesja.slice(0,-3)+'abc'}).ok);A(!w({akcja:'proba'}).ok);
wl.DOMOWNICY='mama=m@gmail.com';A(!w({akcja:'proba',sesja:l.sesja}).ok);
console.log('skrypt OK');
