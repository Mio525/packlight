const plan=require('./planner.js');
const assert=require('node:assert/strict');
// Independent enumeration of every possible kit, including skipping a request.
function brute(need,items){
 const tier=need.findIndex(x=>x>0);
 if(tier<0)return 0;
 const remaining=need.slice(); remaining[tier]--;
 let best=brute(remaining,items);
 const options=[0,1,2].map(k=>items.filter(x=>x.qty && x.tier<=tier && x.kind===k));
 for(const a of options[0]) for(const b of options[1]) for(const c of options[2]){
   a.qty--; b.qty--; c.qty--;
   best=Math.max(best,1+brute(remaining,items));
   a.qty++; b.qty++; c.qty++;
 }
 return best;
}
let cases=0;
for(let m=0;m<512;m++){
 const items=Array.from({length:9},(_,i)=>({kind:i%3,tier:Math.floor(i/3),qty:(m>>i)&1}));
 for(let d=0;d<27;d++){
  const need=[d%3,Math.floor(d/3)%3,Math.floor(d/9)];
  const p=plan(need,items);
  assert.equal(p.count,brute(need,items));
  const left=items.map(x=>x.qty);
  p.groups.forEach((g,t)=>{
   assert.ok(g.count<=need[t]);
   for(const b of g.batches)b.ids.forEach((j,k)=>{
     assert.equal(items[j].kind,k); assert.ok(items[j].tier<=t);
     left[j]-=b.n; assert.ok(left[j]>=0);
   });
  });
  assert.deepEqual(p.left,left);
  const extra=p.missing.map((qty,kind)=>({qty,kind,tier:0}));
  assert.equal(plan(need,items.concat(extra)).count,p.total);
  for(const e of extra) if(e.qty){
    e.qty--; assert.ok(plan(need,items.concat(extra)).count<p.total); e.qty++;
  }
  cases++;
 }
}
console.log(cases,'small scenarios passed: optimum, access, conservation, minimal restock');
