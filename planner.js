// A kit uses one unit in each column. Equipment sets are nested.
// tier 0: no tools. tier 1: opener. tier 2: opener and working kitchen.
'use strict';
function plan(need, items, simple = false) {
  const left = items.map(x => x.qty);
  const byTier = [0, 1, 2];
  const groups = byTier.map(() => ({count:0, batches:[]}));
  const total = need.reduce((x,y)=>x+y,0);
  const missing = [0,0,0];
  // Every access prefix must have enough reachable units of each kind.
  // Maximum prefix deficit = minimum extra easy-open units of that kind.
  let demand=0;
  for(const tier of byTier){
    demand += need[tier];
    for(const kind of byTier){
      const usable=items.reduce((sum,x)=>sum+(x.kind===kind && x.tier<=tier ? x.qty : 0),0);
      missing[kind]=Math.max(missing[kind],demand-usable);
    }
  }
  // The comparison queue deliberately follows shelf order and kitchen-first arrival.
  for (const tier of (simple?[2,1,0]:byTier)){
    const g=groups[tier];
    const eligible=items.map((x,i)=>i).filter(i=>items[i].tier<=tier);
    if(!simple) eligible.sort((i,j)=>items[j].tier-items[i].tier);
    while(g.count<need[tier]){
      const ids=byTier.map(kind=>eligible.find(i=>items[i].kind===kind && left[i]>0));
      if(ids.includes(undefined)) break;
      const n=Math.min(need[tier]-g.count,...ids.map(i=>left[i]));
      for(const i of ids) left[i]-=n;
      g.count+=n;
      g.batches.push({ids,n});
    }
  }
  return {groups,left,total,count:groups.reduce((a,g)=>a+g.count,0),missing};
}
if(typeof module!=='undefined') module.exports=plan;
