'use strict'
const assert=require('node:assert/strict')
const M=require('../../public/middle-management/mill'),C=require('../../public/middle-management/cast')
assert.deepEqual(M.tape(105).map(w=>w.grid+'/'+w.fault).join(' '),'6/1 6/1 6/0 6/2 6/1 6/2 3/2 6/1 6/3 6/2 3/2 6/2')
assert(C.every(c=>c.orders.length===12&&c.orders.every(M.valid)))
assert.deepEqual(C.map(c=>M.run(105,c.orders).s.shipped),[140,144,183,183])
assert.deepEqual(C.map(c=>M.run(105,c.orders).s.gross),[254,257,237,237])
assert.equal(new Set(C.map(c=>c.script)).size,3)
const variants=['off','ink','clerk','call'].map(minutes=>C[2].orders.map(o=>({...o,minutes})))
assert.deepEqual(variants.map(v=>M.run(278,v).s.shipped),[104,163,122,144])
assert.deepEqual(variants.map(v=>Array.from({length:256},(_,i)=>M.run(i+106,v).s.shipped).filter(x=>x>=140).length),[207,241,0,214])
assert.equal(M.run(278,variants[0]).s.mills,1)
assert.equal(M.run(278,variants[1]).rows[2].job,'build')
assert.equal(M.run(278,variants[1]).rows[2].o.job,'hire')
const scenarios=Array.from({length:256},(_,j)=>{
  const sent=C.map(c=>M.run(j+106,c.orders).s.shipped)
  return [(sent[0]+sent[1]-sent[2]-sent[3])/2,j+106]
}).sort(([a],[b])=>b-a)
assert.deepEqual(scenarios[0],[38.5,278])
assert.equal(scenarios.filter(([x])=>x<0).length,228)
for(let s=0;s<1000;s++){
  const orders=Array.from({length:12},(_,j)=>({pip:(s+j)%3===1,kit:(j+s)%4<2,job:['hire','hold','build','ship'][(s+3*j)%4],
    wrench:(j*3+s)%13===0,align:(s+3*j)%5===1,generators:(s+2*j)%10,minutes:['ink','clerk','call','off'][s%4]}))
  const first=M.run(s,orders)
  assert.deepEqual(first,M.run(s,JSON.parse(JSON.stringify(orders))))
  for(const r of first.rows){
    const {before:b,after:a}=r
    assert.equal(r.press+r.gen+r.seats,b.crew)
    assert.equal(r.spill+a.charge+r.n+r.setup,b.charge+r.made)
    assert(a.charge>=0&&a.charge<=12)
    assert.equal(r.n,beforeScrap(r)+r.good)
    assert.equal(b.stock+r.good,a.stock+r.sent+r.spent)
    assert.equal(a.gross,a.shipped+a.scrap+a.stock+(a.crew-6)*5+(a.mills-1)*9)
    assert(r.n<=r.capacity&&r.n<=r.press*4)
  }
  for(const fixed of [true,false]){
    const split=M.fork(s,orders,s%12,fixed)
    const [ab,a,b,n]=split.paths
    assert.equal(split.e,ab.delivered-a.delivered-b.delivered+n.delivered)
    for(const p of split.paths){
      assert.equal(p.rows.length,12-s%12)
      assert.deepEqual(p.rows[0].before,first.rows[s%12].before)
      if(!fixed)assert.deepEqual(M.run(s,p.script).s,p.s)
      for(const r of p.rows){
        const ref=first.rows[r.before.step]
        assert.equal(r.grid,ref.grid);assert.equal(r.fault,ref.fault)
        assert.equal(r.o.job,ref.o.job)
        if(fixed)assert.equal(r.seats,2+Number(M.clerk(r.before,r.o)))
      }
    }
  }
}
function beforeScrap(r){return r.defects-r.saved}
console.log('Verified cast, alternate weather, purchase queue, 12,000 shifts and 8,000 checkpoint branches.')

const second=require('./second.cjs')
assert.deepEqual(second.rows.map(r=>[r.clerk,r.paper]),[[165,163],[120,183],[120,182],[165,163]])
assert.equal(second.seats[0][1],second.seats[3][1])
assert.equal(second.seats[1][1],C[2].script)
const clerkRun=second.replay(second.seats[0][1],'clerk').rows
const paperRun=second.replay(second.seats[0][1],'ink').rows
assert.ok(clerkRun.every(r=>r.after.pending.length===0))
assert.deepEqual(clerkRun.map((r,i)=>r.after.shipped-paperRun[i].after.shipped),[0,0,0,-3,1,-2,1,1,1,1,2,2])
console.log('Second casting verified.')
