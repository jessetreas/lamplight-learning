// match every saved poll result to its batch by the exact sequence of character counts
const fs=require('fs'),path=require('path');
const D='/tmp/claude-tool-results/',R='/home/claude/lamplight-learning/src/data/jessica.json';
const B=JSON.parse(fs.readFileSync('/home/claude/rec/batches.locked.json'));
const J=JSON.parse(fs.readFileSync(R));const files=[];
(function w(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);fs.statSync(p).isDirectory()?w(p):files.push(p)}})(D);
const sig=new Map(B.map((b,i)=>[b.map(x=>x.t.length).join(),i]));const todo=[],done=new Set(),bad=[];
for(const f of files){let r;try{r=JSON.parse(fs.readFileSync(f,'utf8'))}catch{continue}
 if(!r.result?.lines||r.status!=='completed')continue;const s=r.result.lines.map(l=>l.charCount).join();const i=sig.get(s);
 if(i===undefined){bad.push([r.mcpJobId,r.result.lines.length]);continue}
 done.add(i);todo.push([i,()=>B[i].forEach((x,k)=>{const id=r.result.lines[k].audioUrl.split('/').pop().replace('.mp3','');for(const key of x.keys)J[key]=id})])}
todo.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());
fs.writeFileSync(R,JSON.stringify(J));
console.log('done',done.size,'of',B.length,'missing',B.map((_,i)=>i).filter(i=>!done.has(i)).join(' '),'unmatched',JSON.stringify(bad));
