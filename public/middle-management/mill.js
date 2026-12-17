// Each row is an instruction, not a result. No wall clock, UI or shared RNG here.
(function (root) {
  'use strict'
  const shifts=12, target=140
  const blank=()=>({step:0,crew:6,mills:1,charge:5,stock:0,shipped:0,gross:0,scrap:0,power:0,forms:0,spill:0,pending:[]})
  const order=()=>({pip:true,kit:true,generators:2,align:false,job:'ship',wrench:false,minutes:'off'})
  function tape(seed) {
    let w=seed>>>0
    function pick(n) {
      w=(Math.imul(w,1664525)+1013904223)>>>0
      return Math.floor(w*n/4294967296)
    }
    return Array.from({length:shifts},(_,n)=>{
      let grid=pick(4)?6:3, fault=[0,0,1,1,1,2,2,3][pick(8)]
      return {grid:n===0?6:grid, fault:n===0?1:fault}
    })
  }
  const clerk=(s,o)=>o.minutes==='clerk'||(o.minutes==='call'&&s.pending.length>0)
  const keeps=o=>['ink','clerk','call'].includes(o.minutes)
  function tick(s,o,weather,keepSeats=false) {
    const {grid}=weather, fault=o.wrench?4:weather.fault
    const seats=(keepSeats?2:Number(o.pip)+Number(o.kit))+Number(clerk(s,o))
    const minutes=keeps(o)
    const pending=minutes?s.pending.slice():[]
    if(minutes&&(o.job==='hire'||o.job==='build'))pending.push(o.job)
    const job=o.job==='hold'?'hold':pending[0]||o.job
    const floor=s.crew-seats, capacity=s.mills*12
    // Power is available to the line before surplus is stored.
    function plan(g,align){
      const gen=Math.min(floor,g), press=floor-gen, made=gen*grid
      const setup=align && made+s.charge>=3 ? 3 : 0
      const available=s.charge+made-setup
      const n=Math.min(capacity,press*4,available)
      const rate=Math.max(0,fault-(setup?1:0))
      const defects=Math.floor(n*rate/4), saved=o.kit?Math.min(4,defects):0
      const good=n-defects+saved, left=available-n
      return {gen,press,made,setup,n,defects,saved,good,
        charge:Math.min(12,left),spill:Math.max(0,left-12)}
    }
    // Pip knows the grid. Only Kit measures tolerances in time to reset the dies.
    let p=plan(o.generators,o.align)
    if(o.pip){
      p=null
      for(let g=0;g<=floor;g++)for(const align of (o.kit && fault ? [false,true] : [false])){
        const q=plan(g,align)
        const value=x=>(o.kit?x.good:x.n)*1000+x.charge*30-x.spill
        if(!p||value(q)>value(p))p=q
      }
    }
    const cost={ship:0,hire:5,build:9,hold:0}[job]
    const total=s.stock+p.good, bought=cost>0 && total>=cost
    const spent=bought?cost:0
    if(bought&&minutes)pending.shift()
    const sent=(job==='hold'||cost>total)?0:total-spent
    const after={pending,step:s.step+1,crew:s.crew+Number(bought&&job==='hire'),
      mills:s.mills+Number(bought&&job==='build'),charge:p.charge,
      stock:total-spent-sent,shipped:s.shipped+sent,gross:s.gross+p.n,
      scrap:s.scrap+p.defects-p.saved,power:s.power+p.made,forms:s.forms+seats,spill:s.spill+p.spill}
    return {before:s,after,o,job,grid,fault,capacity,seats,...p,bought,spent,sent}
  }
  function run(seed,orders,initial=blank(),keepSeats=false) {
    const cards=tape(seed), rows=[]
    let s=initial
    for(const o of orders){
      if(s.step>=shifts)break
      const r=tick(s,o,cards[s.step],keepSeats)
      s=r.after
      rows.push(r)
    }
    return {rows,s}
  }
  const casts=[['Both',true,true],['Pip only',true,false],['Kit only',false,true],['Neither',false,false]]
  function fork(seed,orders,start=0,seats=false) {
    const base=run(seed,orders.slice(0,start)).s
    const paths=casts.map(([name,pip,kit])=>{
      const script=orders.slice(0,start).concat(orders.slice(start).map(o=>({...o,pip,kit})))
      const replay=run(seed,script.slice(start),base,seats)
      return {name,script,...replay,delivered:replay.s.shipped-base.shipped}
    })
    const [a,b,c,d]=paths.map(p=>p.delivered)
    return {base,paths,e:a-b-c+d}
  }
  const valid=o=>!!o&&[undefined,'ink','clerk','call','off'].includes(o.minutes)&&['pip','kit','align','wrench'].every(k=>typeof o[k]==='boolean') &&
    Number.isInteger(o.generators)&&o.generators>=0&&o.generators<=18&&['ship','hire','build','hold'].includes(o.job)
  const game={clerk,keeps,shifts,target,blank,order,tape,tick,run,casts,fork,valid}
  if(typeof module!=='undefined')module.exports=game
  else root.Mill=game
})(globalThis)
