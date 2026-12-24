const fs=require('fs');const L=require('/home/claude/rec/need_g1.json');
const bad=x=>/^f:plus \?$/.test(x.key);
// fix text only (not the key) where punctuation doubled up
const txt=t=>t.replace(/([!?])\.$/,'$1').replace(/::/g,':').replace(/\s+/g,' ').trim();
let items=L.filter(x=>!bad(x)).map(x=>({keys:x.keys,t:txt(x.text),w:x.w}));
const B=[];
// take weeks in order, windows of ~4 weeks, pack long with short: <=50 lines, just under 1000*k chars
let rest=items;
while(rest.length){
  const win=rest.slice(0,260);
  let best=null;
  for(const k of [1,2]){const cap=1000*k;const b=[];let c=0;const srt=[...win].sort((a,b)=>b.t.length-a.t.length);
    // must-take oldest first, then fill
    const avgT=cap/50;
    for(const x of win){ if(b.length>=(k==1?36:47)||c+x.t.length>cap)continue; b.push(x);c+=x.t.length;if(c>cap-60)break;}
    for(const x of srt){ if(b.includes(x)||b.length>=50||c+x.t.length>cap)continue;b.push(x);c+=x.t.length;}
    const eff=c/cap; if(!best||eff>best.eff+0.02)best={b,c,k,eff};
  }
  B.push(best);const S=new Set(best.b);rest=rest.filter(x=>!S.has(x));
}
fs.writeFileSync('/home/claude/rec/batches.json',JSON.stringify(B.map(b=>b.b)));
let cr=0;B.forEach((b,i)=>{cr+=14*b.k});console.log(items.length,'lines',B.length,'calls',cr,'credits; min lines',Math.min(...B.map(b=>b.b.length)));
console.log(B.map(b=>b.k+':'+b.b.length+':'+b.c).join(' '));
