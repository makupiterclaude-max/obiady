// Talerz w stylu ceramiki z Bolesławca: znak rozpoznawczy aplikacji.
function talerz(p,duzy){
 const kr=(n,r,f)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return f(100+r*Math.cos(a),100+r*Math.sin(a),i,a*180/Math.PI)}).join('');
 const o=(x,y,r,f)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${f}"/>`;
 let d='';
 if(p){const {t,c,g}=p,roz=(n,R,f)=>Array.from({length:n},(_,i)=>{const a=i*2.4,r=R*Math.sqrt((i+.5)/n);return f(100+r*Math.cos(a),100+r*Math.sin(a),i)}).join('');
  const el=(x,y,rx,ry,k,f)=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${k} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  const lisc=(x,y,k)=>el(x,y,8,3.6,k,'#4b8b3b');
  d={
  zupa:()=>o(100,100,60,c)+`<path d="M70 92q22-24 46-6t24 22" fill="none" stroke="${g}" stroke-width="8" stroke-linecap="round" opacity=".9"/>`+[[72,120],[92,132],[118,128]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="13" height="13" rx="3" fill="#b9793a" transform="rotate(${i*25} ${x} ${y})"/>`).join('')+lisc(122,78,-30)+lisc(130,86,40),
  miska:()=>o(100,100,60,c)+roz(26,52,(x,y,i)=>i%3?el(x,y,6,4,i*47,i%2?'#fff3d6':g):`<rect x="${x-5}" y="${y-5}" width="11" height="10" rx="3" fill="#b06f43" transform="rotate(${i*31} ${x} ${y})"/>`)+lisc(86,82,20)+lisc(112,112,-40)+lisc(120,84,70),
  ryba:()=>`<path d="M48 88q42-36 92-4q8 10-2 20q-52 26-90-2z" fill="${c}" stroke="#dcc79c" stroke-width="3"/>`+[70,90,110].map(x=>`<path d="M${x} 74q9 16 0 33" fill="none" stroke="#dcc79c" stroke-width="3"/>`).join('')+[[66,134],[88,142],[111,140]].map(([x,y],i)=>el(x,y,13,8,i*30,'#eebf4d')).join('')+[0,1,2].map(i=>`<path d="M126 ${122+i*8}q14-6 26-2" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')+lisc(92,86,10)+lisc(112,92,60),
  makaron:()=>o(100,100,56,c)+[0,1,2,3,4,5,6].map(i=>`<path d="M${54+i*6} ${84+i*9}q24-${26-i*2} 46 0t${44-i*6} -4" fill="none" stroke="${i%2?'#d9a93c':'#f9dd8c'}" stroke-width="6" stroke-linecap="round"/>`).join('')+roz(9,44,(x,y,i)=>i%3?el(x,y,10,6,i*50,g):o(x,y,6.5,'#d8392c')),
  pieczen:()=>roz(15,56,(x,y,i)=>el(x,y,12,7,i*39,[g,'#f0d394','#8e1f4d'][i%3]))+`<path d="M66 82q18-26 48-10q26 16 16 38q-14 20-44 10q-34-12-20-38z" fill="${c}"/><path d="M78 86q14-14 34-6" fill="none" stroke="#e9b36a" stroke-width="6" stroke-linecap="round"/><path d="M128 114l20 18" stroke="#f7ead0" stroke-width="9" stroke-linecap="round"/>`+lisc(92,102,30)+lisc(108,96,-20),
  pulpety:()=>o(100,100,60,c)+[[78,78],[112,72],[134,98],[98,104],[70,112],[116,132]].map(([x,y])=>o(x,y,16,g)+o(x-4,y-5,5,'#b57d50')).join('')+lisc(94,126,30)+lisc(98,84,-40)+lisc(122,112,60),
  zapiekanka:()=>o(100,100,60,c)+roz(18,50,(x,y,i)=>i%3?o(x,y,9,i%2?'#f7dc8c':'#d8963a'):o(x-4,y,6,g)+o(x+4,y-2,6,g)+o(x,y-6,6,'#6aa84f'))
  }[t]()}
 return `<svg viewBox="0 0 200 200" aria-hidden="true" class="talerz">${o(100,100,98,'var(--kobalt)')}${o(100,100,94,'#fff')}${duzy?kr(20,83,(x,y)=>o(x,y,6.4,'var(--kobalt)')+o(x,y,3,'#fff')+o(x,y,1.5,'#f2b01e'))+kr(40,72.5,(x,y)=>o(x,y,1.7,'var(--kobalt)')):kr(14,81,(x,y)=>o(x,y,6,'var(--kobalt)'))}<circle cx="100" cy="100" r="67" fill="#fff" stroke="var(--kobalt)" stroke-width="${duzy?1.5:3}"/>${d}</svg>`}
