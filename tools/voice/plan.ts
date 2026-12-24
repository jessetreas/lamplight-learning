import { readFileSync, writeFileSync } from 'fs';
import { ALL_COURSES } from '../../src/curriculum';
import { planClips, normalize, Clip } from '../../src/core/clips';
const J = JSON.parse(readFileSync('src/data/jessica.json','utf8'));
const G=+(process.argv[2]??1), whole=(s:string)=>!/\d/.test(s);
const first=new Map<string,{text:string,w:number,s:string,n:number}>();
let W=0,S='',seen=new Set<string>();
const add=(t?:any)=>{ if(typeof t!=='string'||!/[A-Za-z0-9]/.test(t))return; for(const c of planClips(normalize(t),whole)){ const f=first.get(c.key); if(!f) first.set(c.key,{text:c.text,w:W,s:S,n:1}); else {f.n++; if(W<f.w){f.w=W;f.s=S}} } };
function spoken(it:any){
 if(it.k==='passage'){add(it.title+'.');add(it.text);return}
 if(it.k==='teach'){it.steps.forEach((s:any)=>add(s.text));return}
 if(it.k==='story'){add(`Listen to the story of ${it.title}.`);it.steps.forEach((s:any)=>{add(s.cap);add(s.tell)});return}
 if(it.k==='speak'){add(it.word);add(it.sentence);return}
 add(it.say);add(it.why);add(it.hear);
 if(it.k==='choice')it.choices.forEach((c:any,i:number)=>{if(i!==it.answer)add(c.say)});
 if(it.k==='hunt')it.cards.forEach((c:any)=>{if(c.yes||S!=='spelling')add(c.name)});
 if(it.k==='tiles'&&!it.answer.some((a:string)=>a.length>2))it.answer.forEach((t:string)=>add(t));
}
for(let r=0;r<300;r++)for(const c of (ALL_COURSES as any[]).filter(c=>c.grade===G)){S=c.subject??c.id;c.units.forEach((u:any,i:number)=>{for(const l of u.levels){W=l.week;try{l.make().forEach(spoken)}catch{}}})}
const n=(s:string)=>s.toLowerCase().replace(/[.,!:;"“”]/g,'').replace(/\s+/g,' ').trim();
// only short words/phrases may share a recording; ? is kept because it changes the tone
const have=new Map<string,string>(); for(const k in J){ if(!k.startsWith('name:')) have.set(n(k.replace(/^[fn]:/,'')),J[k]); }
const alias:Record<string,string>={}; const need:any[]=[];
for(const [key,v] of first){ if(J[key])continue; const h=have.get(n(v.text)); if(h){alias[key]=h;continue} need.push({key,...v}); }
const groups=new Map<string,any>(); for(const x of need){const k=n(x.text);const g=groups.get(k);if(!g)groups.set(k,{...x,keys:[x.key]});else{g.keys.push(x.key);if(x.w<g.w){g.w=x.w;g.s=x.s}g.n+=x.n}}
const L=[...groups.values()].sort((a,b)=>a.w-b.w);
writeFileSync(`/home/claude/rec/need_g${G}.json`,JSON.stringify(L)); writeFileSync(`/home/claude/rec/alias_g${G}.json`,JSON.stringify(alias));
console.log('total',first.size,'alias',Object.keys(alias).length,'need',L.length,L.reduce((a,x)=>a+x.text.length,0));
let cum=0,cn=0;for(let w=1;w<=40;w++){const q=L.filter(x=>x.w===w);if(!q.length)continue;cum+=q.reduce((a,x)=>a+x.text.length,0);cn+=q.length;console.log(w,q.length,cn,cum)}
const by:any={};for(const x of L){by[x.s]??=[0,0];by[x.s][0]++;by[x.s][1]+=x.text.length}console.log(by);
for(let i=0;i<L.length;i+=Math.max(1,Math.floor(L.length/45)))console.log(L[i].w,L[i].s,'|',L[i].key);
