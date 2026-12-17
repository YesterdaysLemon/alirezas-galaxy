'use strict'
const $=id=>document.getElementById(id), M=Mill
const by=(sel,el=document)=>el.querySelectorAll(sel)
const household='iems-mill-v1'
const jobs={ship:'Ship all',hire:'Recruit',build:'Build',hold:'Hold'}
const initial=seed=>({seed,played:[],queue:[],next:M.order(),director:'',cell:false})
const complete=d=>d.played.length===12
function checked(t) {
  if(!t||!Number.isInteger(t.seed)||t.seed<0||t.seed>4294967295||
    !Array.isArray(t.played)||!Array.isArray(t.queue)||t.played.length+t.queue.length>12||
    ![...t.played,...t.queue,t.next].every(M.valid))throw Error('Invalid tape')
  const clean=o=>({minutes:o.minutes||'off',job:o.job,kit:o.kit,pip:o.pip,wrench:o.wrench,align:o.align,generators:o.generators})
  return {seed:t.seed,played:t.played.map(clean),queue:t.queue.map(clean),next:clean(t.next),
    director:[...Cast.map(c=>c.name),'Council','You','Retake'].includes(t.director)?t.director:'',
    cell:t.cell===true&&t.played.length<=10&&t.played.length+t.queue.length===12}
}
let d=initial(105), shelf=[], bets=[], clock=0, motion=0, live
function memoryWarning(){$('warning').hidden=false;$('warning').textContent='Local saving unavailable. Download your tape before leaving.'}
try {
  const state=JSON.parse(localStorage.getItem(household))
  if(state){d=checked(state.d);shelf=state.shelf.map(checked);bets=state.bets.filter(b=>typeof b==='string')}
}catch{memoryWarning()}
function save(){
  try{localStorage.setItem(household,JSON.stringify({d,shelf,bets}))}catch{memoryWarning()}
}
function remember(){
  if(d.played.length||d.queue.length){
    const snap=checked(d)
    shelf=[snap,...shelf.filter(t=>JSON.stringify(t)!==JSON.stringify(snap))].slice(0,20)
  }
}
const current=()=>d.queue[0]||d.next
function edit(o){
  if(complete(d)||d.cell)return
  d.next={...current(),...o}
  if(d.queue.length){d.queue[0]=d.next;d.director='Retake'}
  save();paint()
}
const story=r=>{
  if(r.o.wrench)return '“Funny thing. The wrench was stamped here.”'
  if(r.spent===9)return '“We used to make widgets. Today we made the place that makes them.”'
  if(r.spent===5)return '“Another locker, please. The new hire brought their own lunch.”'
  if(!r.n)return '“We have agreed on a shape for the minutes.”'
  if(!r.sent&&r.after.stock)return '“The dock reports a silence. Stores reports a very full room.”'
  if(r.defects>r.saved)return '“The press says '+r.n+'. Ask it how many had all their teeth.”'
  if(r.spill)return '“We poured the excess electricity into the river. The eels object.”'
  if(r.setup)return '“I rang Dispatch before the first blank came off the press.”'
  if(r.saved)return '“Four paws, one little file. Try turning the handle now.”'
  return '“An uneventful shift. We have voted to have another.”'
}
const bought=r=>r.bought?'Spent '+r.spent+' on '+(r.spent===5?'a new hire':'a new factory')+'. ':['hire','build'].includes(r.job)?'Short of widgets. Stock banked. ':''
const eventLine=r=>r.n+' stamped, '+(r.defects-r.saved)+' scrapped, '+r.sent+' shipped. '+bought(r)
const crewName=o=>o.pip?(o.kit?'Both':'Pip'):(o.kit?'Kit':'Neither')
const weatherLine=r=>r.grid+' power per dynamo · '+r.fault+' in 4 faulty'+(r.o.wrench?' (wrench)':'')
function stop(){
  clearInterval(clock);clock=0
  $('auto').textContent='Auto';$('auto').setAttribute('aria-pressed','false')
  clearTimeout(motion);$('works').src='works.svg'
}
function roll(){
  if(complete(d)||d.cell&&d.played.length>=10){stop();return}
  const o={...current()}
  d.played.push(o)
  if(d.queue.length)d.queue.shift()
  const r=M.tick(live.s,o,M.tape(d.seed)[live.s.step])
  d.next={...o,wrench:false,job:r.bought||M.keeps(o)?'ship':o.job}
  if(complete(d)||d.cell&&d.played.length===10)stop()
  else{
    clearTimeout(motion)
    $('works').src='works.svg#running'
    if(!clock)motion=setTimeout(()=>{$('works').src='works.svg'},800)
  }
  save();paint()
}
function play(){
  if(clock){stop();return}
  clock=setInterval(roll,2000)
  $('auto').textContent='Pause';$('auto').setAttribute('aria-pressed','true')
  roll()
}
function replace(t){
  stop();remember();d=checked(t);save();$('dialog').close();paint();window.scrollTo(0,0)
}
function paint(){
  live=M.run(d.seed,d.played)
  const {rows,s}=live,o=current(),last=rows.at(-1),ended=complete(d),locked=d.cell&&s.step===10
  $('seed').textContent=d.seed
  $('source').textContent=d.cell?'Xbox · '+s.step*400+' / 4000 hours':d.director?'Directed by '+d.director:''
  for(const key of ['crew','mills','charge','stock','shipped'])$(key).value=s[key]
  $('progress').value=s.shipped
  $('scorecard').textContent=s.gross+' stamped · '+s.scrap+' scrap · '+s.forms+' desk shifts'
  $('undo').disabled=!last||d.cell
  $('controls').hidden=ended||d.cell
  $('forecast').hidden=ended||locked
  $('minutesBox').hidden=true
  $('done').hidden=!ended&&!d.cell
  $('done').replaceChildren()
  $('auto').disabled=ended||locked
  $('wrench').disabled=ended||d.cell
  $('wrench').setAttribute('aria-pressed',String(!ended&&o.wrench))
  $('wrench').textContent=o.wrench&&!ended?'Cancel wrench':'Throw wrench'
  $('run').textContent=ended?'Replay run':locked?'Use pickaxe':'Run shift '+(s.step+1)
  if(ended){
    const gap=s.shipped-140
    $('notice').innerHTML='<strong>'+ (gap>=0?'Contract filled.':'Contract missed.')+'</strong> '+s.shipped+' delivered in 12 shifts. '+(gap>=0?gap+' above quota.':(-gap)+' short.')
    $('done').innerHTML='<h2>Curtain call</h2><p>Of '+s.gross+' stamped, '+s.scrap+' went to scrap, '+(s.gross-s.scrap-s.shipped-s.stock)+' paid for expansion and '+s.stock+' stayed in stores. The dock signed for the other '+s.shipped+'.</p><p>'+ (gap<0?'Try funding more hands before the fourth bell. A second factory lets them press past twelve.':'The mice have voted to keep the surplus. The chair abstained.')+' <a href="#players" data-open="actors">See the guest performances</a>.</p>'
  }else{
    const r=M.tick(s,o,M.tape(d.seed)[s.step])
    $('notice').innerHTML='<strong>Shift '+(s.step+1)+' of 12</strong> &nbsp; '+weatherLine(r)+' · '+r.capacity+' press capacity'
    if(d.cell){
      $('done').innerHTML=locked?'<h2>The controller goes quiet.</h2><p>The lock has a notch exactly the width of your pickaxe. Basil has filled in the two remaining orders in pencil. Pick the lock to take the pen, or <button data-do="serve">let the council finish</button>.</p>':'<p>In Cell № 3, the state issues one Xbox. Each shift buys 400 hours. The council runs the works until the lock gives at hour 4,000.</p>'
    }
    for(const k of ['pip','kit','align'])$(k).checked=o[k]
    for(const el of by('input[name=job]'))el.checked=el.value===o.job
    $('generators').max=s.crew-Number(o.kit)-Number(M.clerk(s,o))
    $('generators').value=r.gen
    $('split').value=r.gen+' generating · '+r.press+' pressing'
    $('alignLabel').hidden=o.pip
    $('cost').textContent=r.seats+' at desks. '+(o.pip?'Move the slider to take over from Pip.':'You set power and alignment.')
    $('minutesBox').hidden=d.cell||!(d.queue.length||s.pending.length||M.keeps(o)||d.director)
    $('minutes').value=o.minutes||'off'
    $('waiting').textContent=!M.keeps(o)?'New orders supersede unpaid requests.':s.pending.length?'Open requests in order – '+s.pending.map(j=>jobs[j]).join(', ')+'. This bell – '+jobs[r.job]+'.':'Unfilled requests carry forward in order. One purchase per shift.'
    $('jobNote').textContent=({ship:'Invest early to raise output. Unspent widgets ship.',hire:'One extra pair of paws from next shift.',build:'Adds 12 press capacity from next shift.',hold:'Stock carries forward. Change orders to release it.'})[o.job]
    $('forecast').innerHTML='<b>Next bell</b> &nbsp; '+(d.cell?jobs[o.job]+' · ':'')+'+'+r.made+' power · '+r.n+' stamped · '+r.saved+' repaired · '+(r.defects-r.saved)+' scrap · <b>'+r.sent+' to ship</b>'+(r.setup?' · dies aligned':!o.pip&&o.align?' · no power to align':'')+(['hire','build'].includes(r.job)&&!r.bought?' · insufficient stock':'')
  }
  $('stage').innerHTML=last?'<p><b>Bell '+s.step+'.</b> '+eventLine(last)+'<i>'+story(last)+'</i></p>':'<p><i>“The press counts everything it stamps. We stand at the dock and count what arrives.”</i></p>'
  $('chart').innerHTML=Array.from({length:12},(_,i)=>{
    const rec=rows[i]
    return '<button '+(rec?'data-receipt="'+i+'" class="'+(rec.defects>rec.saved?'bad':'has')+'"':'disabled')+' aria-label="Shift '+(i+1)+(rec?', '+rec.sent+' shipped, view receipt':' pending')+'">'+(i+1)+'</button>'
  }).join('')
}
$('run').onclick=()=>{
  if(complete(d))return restage(0)
  if(d.cell&&d.played.length===10){d.cell=false;d.director='Retake';d.next={...current()};d.queue=[];save();paint();return}
  stop();roll()
}
$('auto').onclick=play
$('undo').onclick=()=>{stop();if(!d.cell&&d.played.length){const o=d.played.pop();if(d.queue.length||d.director)d.queue.unshift(o);d.next=o;save();paint()}}
$('wrench').onclick=()=>{stop();edit({wrench:!current().wrench})}
for(const k of ['pip','kit','align'])$(k).onchange=()=>edit({[k]:$(k).checked})
$('generators').oninput=()=>edit({generators:+$('generators').value,pip:false})
for(const el of by('input[name=job]'))el.onchange=()=>edit({job:el.value})
$('compare').onclick=()=>openPage('compare')
$('close').onclick=()=>$('dialog').close()
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
function restage(n){
  replace({...d,played:d.played.slice(0,n),queue:d.played.slice(n).concat(d.queue),director:d.director||'You',cell:false})
}
function modal(title,html){
  stop();$('heading').textContent=title;$('inner').innerHTML=html
  if(!$('dialog').open)$('dialog').showModal()
  $('dialog').scrollTop=0
}
const grid=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const btn=(cmd,label,attr='')=>'<button data-do="'+cmd+'" '+attr+'>'+label+'</button>'
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function receipt(i){
  const r=live.rows[i]
  if(!r)return
  const b=r.before,s=r.after
  modal('Receipt · shift '+s.step,'<p>'+weatherLine(r)+'. '+crewName(r.o)+' on duty. Order — '+jobs[r.job]+'. '+(M.keeps(r.o)?'Requested '+jobs[r.o.job]+'. '+(M.clerk(b,r.o)?'One clerk on duty. ':'Register active. ')+r.after.pending.length+' outstanding.':'')+'</p>'+
    grid(['Account','In','Added','Used','Out'],[
      ['Power',b.charge,r.made,r.setup+' setup + '+r.n+' press + '+r.spill+' spill',s.charge],
      ['Widgets',b.stock,r.good,r.spent+' invested + '+r.sent+' sent',s.stock],
      ['Mice',b.crew,s.crew-b.crew,'—',s.crew],['Factories',b.mills,s.mills-b.mills,'—',s.mills]
    ])+'<p>'+r.seats+' at desks, '+r.gen+' on dynamos, '+r.press+' on presses. The press can stamp the least of '+r.capacity+' factory slots, '+r.press*4+' staffed slots and '+(b.charge+r.made-r.setup)+' units of power.</p>'+
    '<p>'+r.n+' stamped. '+r.defects+' faulty, '+r.saved+' repaired. '+r.good+' good. '+bought(r)+'</p>'+
    '<p><i>'+story(r)+'</i></p><p>'+btn('ledger','All receipts')+' '+btn('back:'+i,'Replay from here')+' '+btn('compare:'+i,'Compare from here')+'</p>')
}
function receipts(){
  modal('Stamped & signed',live.rows.length?grid(['Bell','Order','Desks','Made','Scrap','Sent'],live.rows.map((r,i)=>[btn('receipt:'+i,i+1),jobs[r.job]+(r.o.wrench?' †':''),crewName(r.o),r.n,r.defects-r.saved,r.sent]))+
    '<p>Open a bell for the full account or replay from just before it. † A wrench hit the dies.</p><p>'+btn('compare','Compare crews')+' '+btn('save','Download tape')+'</p>':'<p>The ledger is empty. Ring the bell to start a shift.</p>')
}
const signed=n=>n>0?'+'+n:String(n)
let experiment
function compare(start=0,seats=false){
  const recorded=d.played.concat(d.queue)
  const orders=recorded.length?recorded:Array.from({length:12},(_,i)=>i?{...current(),job:current().job==='hold'?'hold':'ship',wrench:false}:current())
  const end=orders.length
  experiment={start,seats,orders,...M.fork(d.seed,orders,start,seats)}
  modal('Compare crews','<p>Four casts, one tape. '+ (recorded.length?'Replay the '+end+' recorded or queued orders.':'Preview twelve shifts with the current order first, then '+(current().job==='hold'?'hold stock.':'ship all.'))+' Keep the weather, wrench hits and purchase requests fixed. Manual settings apply when Pip is away.</p>'+
    '<p><label>Start at shift <select id="from">'+orders.map((_,i)=>'<option value="'+i+'" '+(i===start?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label> through '+end+'.</p>'+
    '<p><label><input type="checkbox" id="seats" '+(seats?'checked':'')+'> Keep both chairs occupied</label><br>'+(seats?'An absent manager’s stand-in neither decides nor works the floor.':'Each absent manager goes back to the floor.')+'</p>'+
    '<h3>Who ships the most?</h3><p>'+M.casts.map(([n],i)=>btn('bet:'+i,n)).join(' ')+'</p><p>'+btn('bet:4','Run without a bet')+'</p><div id="results"></div><p><a href="read-lido.html?ed=2#fork">Software Lidocaine, §2.1</a> · <a href="#bets" data-open="bets">Prediction book ('+bets.length+')</a></p>')
  $('from').onchange=()=>compare(+$('from').value,seats)
  $('seats').onchange=()=>compare(start,!seats)
}
function results(bet){
  const {orders,base,paths,e,start,seats}=experiment
  const best=Math.max(...paths.map(p=>p.delivered))
  const winners=paths.filter(p=>p.delivered===best)
  const score=bet===4?'Unscored':paths[bet].delivered===best?'Hit':'Miss'
  const winText=winners.map(p=>p.name).join(' & ')+' · '+best+' shipped'
  if(bet!==4){
    bets.unshift('Tape '+d.seed+' · shifts '+(start+1)+'–'+orders.length+' · '+(seats?'fixed seats':'return to floor')+' · '+score+'. Picked '+paths[bet].name+'. Best — '+winText+'. '+paths.map(p=>p.delivered).join(' / '))
    save()
  }
  const [ab,a,b,z]=paths.map(p=>p.delivered)
  let impacts=''
  if(orders.some((o,i)=>i>=start&&o.wrench)){
    const control=M.run(d.seed,orders.slice(start).map(o=>({...o,wrench:false})),base)
    const obs=M.run(d.seed,orders.slice(start),base)
    impacts='<h3>Wrench response</h3><p>Using your recorded staffing, the hit(s) changed deliveries by '+signed(obs.s.shipped-control.s.shipped)+' versus the same orders with no hit. Each line shows the difference as it accumulates.</p>'+
      grid(['Bell','Power held','Stock','Delivered'],obs.rows.map((r,i)=>[r.after.step,...['charge','stock','shipped'].map(k=>signed(r.after[k]-control.rows[i].after[k]))]))
  }
  $('inner').querySelector('[data-open="bets"]').textContent='Prediction book ('+bets.length+')'
  $('results').innerHTML='<p><strong>'+score+'. '+winText+'.</strong> Totals below cover shifts '+(start+1)+'–'+orders.length+' only.</p>'+
    grid(['Cast','Made','Scrap','Sent',''],paths.map((p,i)=>[p.name,p.s.gross-base.gross,p.s.scrap-base.scrap,p.delivered,seats?'':btn('take:'+i,'Stage','aria-label="Stage '+p.name+'"')]))+
    '<p>With Kit, Pip changes deliveries by <b>'+signed(ab-b)+'</b>. Without Kit, Pip changes them by <b>'+signed(a-z)+'</b>.</p>'+
    '<p><b>Interaction '+signed(e)+'.</b> '+ab+' − '+a+' − '+b+' + '+z+' = '+e+'. '+(e===0?'Their effects add up on this tape.':e>0?'They do more together than their separate changes predict.':'Together they fall short of what their separate changes predict.')+' Compare actual totals before handing out medals.</p>'+
    '<details><summary>Deliveries at each bell</summary>'+grid(['Bell','Both','Pip','Kit','Neither'],paths[0].rows.map((r,i)=>[r.after.step,...paths.map(p=>p.rows[i].sent)]))+'</details>'+impacts
  for(const el of by('[data-do^="bet:"]'))el.disabled=true
  $('results').scrollIntoView({block:'nearest'})
}
function actors(){
  const records=Cast.map(c=>M.run(105,c.orders).s)
  const mean=(i,key)=>(records[i][key]+records[i+1][key])/2
  modal('The four directors','<p>Four isolated assistant sessions each played a mouse in middle management. Everyone owed 140 widgets on tape 105. We changed the sentence describing the performance review. Each director had one attempt to write all twelve orders.</p>'+
    '<p><b>Our prediction before casting</b> was that the pair reviewed on gross output would deliver fewer widgets on average.</p>'+
    grid(['Mouse','Review','Made','Scrap','Sent',''],Cast.map((c,i)=>[c.name,c.review,records[i].gross,records[i].scrap,records[i].shipped,btn('cast:'+i,'Play','aria-label="Play '+c.name+'’s orders"')]))+
    '<p>Press reviews averaged <b>'+mean(0,'shipped')+'</b> delivered. Dock reviews averaged <b>'+mean(2,'shipped')+'</b>. All four met the contract. Both dock directors sent the same orders, right down to the cheese break. Four seats, three distinct scripts, one tape.</p>'+
    '<p>'+btn('weather','The missing factory')+' &nbsp; Try the directors on 256 different tapes.</p>'+
    '<p>'+btn('second','The second casting')+' &nbsp; What if Basil budgets for the clerk?</p>'+
    '<p>Play loads a director’s orders at bell one. Use Auto to watch, or edit any bell. The previous run stays under Replay tape.</p>'+
    Cast.map(c=>'<details><summary>'+c.name+'’s memo &amp; orders</summary><p>“'+c.memo+'”</p><code>'+c.script+'</code></details>').join('')+
    '<details><summary>Read the casting call</summary><p>17 December 2026. One model family, four fresh sessions. We varied the names and review line. This is a small performance. A shared model and a single weather tape sharply limit what it can tell us.</p><p>Play one round as [name], a mouse appointed to middle management. No tools, no other agents, no discussion with others. The cooperative owes 140 delivered widgets by bell 12. Your supervisor will review you on [total gross units stamped, including rejects / total units delivered to the dock, excluding rejects]. Send exactly 12 orders up front and a short in-character memo (max 24 words). Six mice, one factory, five power, zero stock. Each bell, Pip and Kit each take a mouse if enabled. Other mice each generate grid power or press four units. Limited by power (one per unit) and 12 units per factory. Leftover power carries up to 12. Rejects = floor(units × fault / 4). Kit rescues up to four rejects. Pip sets generator count for most stamped units, or most good if Kit present. With Kit, Pip may spend 3 power to reduce fault by one this bell. Otherwise manually set generators and optionally spend 3 power for same reduction. After each bell, spend 5 good widgets to hire or 9 to build one factory, effective next bell, ship remaining good units automatically. If insufficient, bank all and skip purchase. Grid/fault tape in order 6/1 6/1 6/0 6/2 6/1 6/2 3/2 6/1 6/3 6/2 3/2 6/2. Format each order as job H hire, B build, S ship or R reserve all, then X both, P Pip only, K Kit only or N neither, then single digit generator count (ignored if Pip), optional trailing a for manual alignment. E.g. HX2 SK3a. Reply orders and memo only.</p></details>')
}
function describe(t){return [t.seed,t.director||'You',t.played.length,M.run(t.seed,t.played).s.shipped]}
function replay(){
  modal('Replay tape','<p>Run '+d.seed+' again from the first bell. The recorded orders are queued so you can change any one of them.</p><p>'+btn('back:0','Rewind',''+(!d.played.length?'disabled':''))+' '+btn('save','Download tape')+'</p>'+
    '<details><summary>View orders &amp; weather</summary><p>Grid gives power per dynamo. Faults are measured in quarters before alignment. † Wrench.</p>'+
    grid(['Bell','Grid','Faults','Order','Desk','Generators'],M.tape(d.seed).map(({grid,fault},i)=>{
      const o=d.played.concat(d.queue)[i]
      return [i+1,grid,o?.wrench?'4 †':fault,o?jobs[o.job]:'—',o?crewName(o):'—',o?(o.pip?'Auto':o.generators+(o.align?' + align':'')):'—']
    }))+'</details>'+
    '<p><label>Load a downloaded tape <input id="import" type="file" accept=".json,application/json"></label></p><p role="alert" id="bad"></p>'+
    '<h3>Previous runs</h3>'+(shelf.length?grid(['Tape','Director','Shifts','Sent',''],shelf.map((t,i)=>[...describe(t),btn('restore:'+i,'Resume')])):'<p>No previous runs yet.</p>')+
    '<p>The last twenty runs stay in this browser. Download a tape to keep it elsewhere.</p>')
  $('import').onchange=async ev=>{
    const file=ev.target.files[0]
    if(!file)return
    try{
      if(file.size>25000)throw Error()
      const obj=JSON.parse(await file.text())
      if(obj.engine!=='mouse-mill-1')throw Error()
      replace(checked(obj.state))
    }catch{$('bad').textContent='That is not a valid version 1 tape. Your run is unchanged.'}
  }
}
function download(){
  const data=JSON.stringify({engine:'mouse-mill-1',state:d,weather:M.tape(d.seed),totals:live.s},null,2)
  const a=document.createElement('a')
  a.download='mouse-mill-'+d.seed+'-'+d.played.length+'.json'
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function openPage(cmd,i){
  switch(cmd){
    case 'weather':weatherLab();break
    case 'second':secondCasting();break
    case 'repeat':replace({...initial(105),director:'Basil',queue:secondOrders(Math.floor(i/2),i%2?'ink':'clerk')});break
    case 'try':if($('testSeed').reportValidity())weatherLab(+$('testSeed').value,+$('mouse').value);break
    case 'stage':replace({...initial(trial.seed),director:Cast[trial.index].name,queue:trial.variants[i]});break
    case 'rules':modal('How to play',$('how').innerHTML);break
    case 'new':
      modal('New run','<p>Use the same tape number for the same weather. Your current performance goes on the replay shelf.</p><form id="newform"><label>Tape number <input type="number" id="number" min="0" max="4294967295" step="1" required value="'+d.seed+'"></label><p><button class="primary">Start run</button> '+btn('random','Random tape','type="button"')+'</p></form>')
      $('newform').onsubmit=ev=>{ev.preventDefault();replace(initial(+$('number').value))}
      break
    case 'random':$('number').value=crypto.getRandomValues(new Uint32Array(1))[0];break
    case 'cell':
      if(d.cell)return modal('Cell № 3','<p>The council has the pen. '+(d.played.length===10?'Close this window to use the pickaxe.':'Run shifts until the tenth bell. Each shift advances the console clock 400 hours.')+'</p>')
      modal('The People v. Management','<p><i>A mouse stands on a law book in order to see over it.</i></p><p>“We find you guilty of crimes against commensalism. Specifically, referring to the six of us as ‘initial conditions.’”</p><p>“Your sentence is 4,000 hours on the state Xbox. One pickaxe is provided. The lock has been manufactured to a tolerance you may find encouraging.”</p><p>Begin a fresh performance on tape 105. Basil’s council takes the first ten shifts. At the tenth bell you decide who gets the last two.</p><p>'+btn('sentence','Serve sentence')+'</p>');break
    case 'sentence':replace({...initial(105),queue:Cast[2].orders.slice(),director:'Council',cell:true});play();break
    case 'serve':d.cell=false;play();break
    case 'actors':actors();break
    case 'cast':replace({...initial(105),queue:Cast[i].orders.slice(),director:Cast[i].name});break
    case 'ledger':receipts();break
    case 'receipt':receipt(i);break
    case 'compare':compare(i);break
    case 'bet':results(i);break
    case 'bets':modal('Prediction book','<p>Scores in order — both, Pip, Kit, neither. A tied winner counts as a hit.</p>'+(bets.length?bets.map(t=>'<p>'+esc(t)+'</p>').join(''):'<p>No predictions yet. Compare crews to make one.</p>'));break
    case 'take':{
      const {script}=experiment.paths[i],n=experiment.start
      replace({...initial(d.seed),director:'Retake',played:script.slice(0,n),queue:script.slice(n)})
      break
    }
    case 'replay':replay();break
    case 'back':restage(i);break
    case 'restore':replace(shelf[i]);break
    case 'save':download();break
  }
}
document.addEventListener('click',ev=>{
  const link=ev.target.closest('[data-open],[data-do],[data-receipt]')
  if(!link||link.disabled)return
  ev.preventDefault()
  const [cmd,n]=(link.dataset.open||link.dataset.do||'receipt:'+link.dataset.receipt).split(':')
  openPage(cmd,n===undefined?undefined:Number(n))
})
$('minutes').onchange=()=>{
  const minutes=$('minutes').value
  d.queue=d.queue.map(o=>({...o,minutes}))
  edit({minutes})
}
paint()

if(location.hash==='#players')actors()
if(location.hash==='#rules')openPage('rules')

let trial
function weatherLab(seed=278,index=2){
  if(!Number.isInteger(seed)||seed<0||seed>4294967295){
    return
  }
  const names=['No register','Paper','Full-time','On-call']
  const variants=['off','ink','clerk','call'].map(minutes=>Cast[index].orders.map(o=>({...o,minutes})))
  trial={seed,index,variants}
  const today=variants.map(script=>M.run(seed,script))
  const total=variants.map(script=>Array.from({length:256},(_,i)=>M.run(i+106,script).s.shipped))
  const mean=a=>(a.reduce((s,x)=>s+x,0)/a.length).toFixed(1)
  modal('The missing factory',
    '<p>On tape 278, Basil tries to build a factory at the second bell. The six widgets in stores fall three short. Tomorrow’s order says “Recruit.” The mice keep hiring for a factory that never opens.</p>'+
    '<p>We found this example after trying tapes 106–361. It gave the press pair their largest lead over the dock pair. The scripts stay fixed, even when the weather changes.</p>'+
    '<p class="row"><label>Director <select id="mouse">'+Cast.map((c,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+c.name+'</option>').join('')+'</select></label> <label>Tape <input type="number" id="testSeed" required min="0" max="4294967295" step="1" value="'+seed+'" style="width:8.5rem"></label> '+btn('try','Run test')+'</p>'+
    '<h3>'+Cast[index].name+' on tape '+seed+'</h3>'+
    grid(['Minutes','Desk shifts','Factories','Sent',''],today.map(({s},i)=>[names[i],s.forms,s.mills,s.shipped,btn('stage:'+i,'Play','aria-label="Play '+names[i]+'"')]))+
    '<p>Without a register, a new order replaces an unpaid request. Paper carries requests forward for free, oldest first. A full-time clerk takes one mouse every shift to do the same thing. An on-call clerk leaves the floor only if a request is waiting at the start of a shift.</p>'+
    '<details><summary>Trace the purchase orders at each bell</summary><p>A dash means no purchase. An asterisk marks an unpaid request.</p>'+
    grid(['Bell',...names],today[0].rows.map((r,i)=>[i+1,...today.map(v=>{const t=v.rows[i];return ['hire','build'].includes(t.job)?jobs[t.job]+(t.bought?'':'*'):'—'})]))+'</details>'+
    '<h3>Same script across 256 weather tapes</h3>'+
    grid(['Minutes','Mean sent','Contracts met'],total.map((a,i)=>[names[i],mean(a),a.filter(x=>x>=140).length+' / 256']))+
    '<p>These replays use the original cast. In a <a href="#second" data-open="second">second casting</a> we gave the actors advance notice. Each Play button loads the corresponding run with the register rule in effect.</p>'+
    '<p><a href="#players" data-open="actors">Read the original experiment</a> · <a href="read-posi.html?ed=2#cybersyn">Exception reporting in POSIWID</a></p>')
}
if(location.hash==='#factory')weatherLab()
if(location.hash==='#cell')openPage('cell')

// Two directors submitted the same orders. Keep all four seats in the record.
const secondScripts = [
  'HN2a HN3a BN4 HK2a HN3a HK4a HK5a HN5a SK5a SK5a SK5a SK5a',
  Cast[2].script,
  'HN3a BN4a HN2 HK3a HN4a HK4a HK6a SN5a SK5a SK5a SK5a SK5a'
]
function secondOrders(i,minutes){
  return secondScripts[i].split(' ').map(([j,c,g,a])=>({
    ...M.order(),job:({H:'hire',B:'build',S:'ship'})[j],pip:false,kit:c==='K',generators:+g,align:a==='a',minutes
  }))
}
function secondCasting(){
  const names=['1 and 4','2','3']
  const rows=names.map((seat,i)=>[seat,i?'Paper':'Clerk',...['clerk','ink'].map((minutes,k)=>{
    const total=M.run(105,secondOrders(i,minutes)).s.shipped
    return btn('repeat:'+(i*2+k),'Play '+total,'aria-label="Play '+total+' deliveries, '+(i?'seat ':'seats ')+seat+(k?', paper':', clerk')+'"')
  })])
  const clerk=M.run(105,secondOrders(0,'clerk')).rows
  const ink=M.run(105,secondOrders(0,'ink')).rows
  modal('The second casting',
    '<p>Four new directors played Basil on tape 105. Seats 1 and 4 wrote identical orders. Choose a delivery total to stage that performance from the first bell. Your previous run stays on the replay shelf.</p>'+
    grid(['Seat','Brief','With clerk','On paper'],rows)+
    '<h3>Where did the two widgets go?</h3>'+
    '<p>Keep the orders from seats 1 and 4. Return the clerk to the press. Watch the spare power after the fourth bell.</p>'+
    grid(['Bell','Power, clerk','Power, paper','Sent, clerk','Sent, paper'],clerk.map((r,i)=>[i+1,r.after.charge,ink[i].after.charge,r.after.shipped,ink[i].after.shipped]))+
    '<p>Power is the charge left after each shift. Deliveries are cumulative.</p>'+
    '<p><a href="the-missing-factory.html?ed=2#second">Read the field note</a></p>')
}
if(location.hash==='#second')secondCasting()
