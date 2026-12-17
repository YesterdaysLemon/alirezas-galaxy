// From the repository root, run node docs/middle-management/second.cjs.
// All four responses, in assignment order. See second-casting.txt for the prompt.
'use strict'
const assert = require('node:assert/strict')
const mill = require('../../public/middle-management/mill.js')
const seats = [
  ['clerk', 'HN2a HN3a BN4 HK2a HN3a HK4a HK5a HN5a SK5a SK5a SK5a SK5a',
   'I project 165 shipments, 25 above quota. Two early hires let us bank power for the second factory’s opening bell.'],
  ['ink', 'HN3a BN4a HN2 HK3a HN4a HK4a HK5a SN6a SK5a SK5a SK5a SK5a',
   'I project 184 shipments, 44 above quota. Six hires and a second factory cost 39 widgets.'],
  ['ink', 'HN3a BN4a HN2 HK3a HN4a HK4a HK6a SN5a SK5a SK5a SK5a SK5a',
   'We ship 182 widgets, clearing quota at bell eleven. Six hires and a second factory cost 39 widgets.'],
  ['clerk', 'HN2a HN3a BN4 HK2a HN3a HK4a HK5a HN5a SK5a SK5a SK5a SK5a',
   'Basil projects 165 widgets shipped, 25 above quota. Seven hires and a second factory are included in the figures.']
]
assert.equal(mill.tape(105).map(w=>w.grid+'/'+w.fault).join(' '),'6/1 6/1 6/0 6/2 6/1 6/2 3/2 6/1 6/3 6/2 3/2 6/2')
function replay(script, minutes){
  const orders = script.split(' ').map(word=>{
    assert.match(word,/^[HBS][XPKN][0-9]a?$/)
    const [j,c,g,a]=word
    return {job:({H:'hire',B:'build',S:'ship'})[j],pip:'PX'.includes(c),kit:'KX'.includes(c),
      generators:+g,align:a==='a',wrench:false,minutes}
  })
  assert.equal(orders.length,12)
  assert.ok(orders.every(mill.valid))
  return mill.run(105,orders)
}
const rows=seats.map(([brief,script,memo],i)=>{
  assert.ok(memo.split(/\s+/).length<=24)
  const clerk=replay(script,'clerk'), paper=replay(script,'ink')
  return {seat:i+1,brief,clerk:clerk.s.shipped,paper:paper.s.shipped}
})
module.exports={seats,rows,replay}
if(require.main===module){
  console.table(rows)
  const [a,b,c,d]=rows.map(r=>r.clerk)
  console.log('Mean shipments with clerk, by brief', {clerk:(a+d)/2,paper:(b+c)/2,difference:(a+d-b-c)/2})
}
