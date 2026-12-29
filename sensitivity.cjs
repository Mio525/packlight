// Reproduce the fictional shift and test sensitivity to shelf and arrival order.
const plan=require('./planner.js'),assert=require('node:assert/strict');
const stock=[[0,0,20],[0,2,4],[1,0,10],[1,1,14],[2,0,12],[2,1,12]]
  .map(([kind,tier,qty])=>({kind,tier,qty}));
const need=[12,8,4];
function permute(a){
 if(!a.length)return [[]];
 return a.flatMap((x,i)=>permute(a.filter((_,j)=>j!==i)).map(r=>[x,...r]));
}
function firstFit(items,queue){
 const left=items.map(x=>x.qty);
 let tally=0;
 for(const t of queue){
  for(let n=0;n<need[t];n++){
   const ids=[0,1,2].map(k=>items.findIndex((x,i)=>x.kind===k&&x.tier<=t&&left[i]>0));
   if(ids.includes(-1))break;
   ids.forEach(i=>left[i]--);tally++;
  }
 }
 return tally;
}
assert.equal(plan(need,stock,true).count,12);
const freq={};let trials=0,sum=0;
for(const items of permute(stock)){
 assert.equal(plan(need,items).count,22);
 for(const order of permute([0,1,2])){
  const value=firstFit(items,order);
  sum+=value;trials++;freq[value]=(freq[value]||0)+1;
 }
}
console.log({trials,mean:sum/trials,freq});
