// Run with node replay.cjs > results.csv. No dependencies. One row per performance.
const m = require('../../public/middle-management/mill.js')
const cast = require('../../public/middle-management/cast.js')
console.log('tape,phase,mouse,review,register,stamped,scrap,investment,stored,delivered,staff,factories,desk_shifts,met_contract')
for (let seed = 105; seed <= 361; seed++) {
  for (const actor of cast) {
    for(const minutes of (seed === 105 ? ['off'] : ['off','ink','clerk','call'])) {
      const {s} = m.run(seed,actor.orders.map(order=>({...order,minutes})))
      const investment = (s.crew-6)*5 + (s.mills-1)*9
      console.log([seed,seed===105?'original':'replay',actor.name,actor.review,minutes,
        s.gross,s.scrap,investment,s.stock,s.shipped,s.crew,s.mills,s.forms,Number(s.shipped>=m.target)].join(','))
    }
  }
}
