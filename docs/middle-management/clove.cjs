// From the repository root, run node docs/middle-management/clove.cjs.
// A worked example for Software Lidocaine & Epistatic Auto-Research.
'use strict'

const assert = require('node:assert/strict')
const mill = require('../../public/middle-management/mill.js')
const cast = require('../../public/middle-management/cast.js')
const {orders} = cast.find(c => c.name === 'Clove')
const tape = 105
const names = ['Neither', 'Pip only', 'Kit only', 'Both']

assert.equal(mill.target, 140)
assert.equal(orders.length, 12)
assert.ok(orders.every((o, i) => mill.valid(o) && !mill.keeps(o) &&
  !o.wrench && !o.pip && o.kit === (i >= 7)))
assert.equal(orders[0].generators, 3)
const original = mill.run(tape, orders)
assert.deepEqual(mill.run(tape, orders), original)
assert.equal(original.s.shipped, 144)
console.log('Clove, tape', tape, '· original deliveries', original.s.shipped)
console.log('Roster order ·', names.join(' · '), '· interaction')

function compare(label, script, keepSeats, expected) {
  const {paths, e} = mill.fork(tape, script, 0, keepSeats)
  const byName = new Map(paths.map(path => [path.name, path]))
  const totals = names.map(name => byName.get(name).delivered)
  const [neither, pip, kit, both] = totals
  const additive = neither + (pip - neither) + (kit - neither)
  assert.equal(e, both - additive)
  assert.deepEqual([...totals, e], expected, label)
  console.log(label, ...totals, e)
  return byName.get('Kit only').rows[0]
}

const floor = compare('Floor', orders, false, [124, 93, 118, 139, 52])
compare('Desk', orders, true, [51, 81, 103, 139, 6])
const edited = orders.map((o, i) => i === 0 ? {...o, generators: 2} : o)
const changed = compare('Floor, edited', edited, false, [120, 93, 150, 139, 16])

function firstShift(row, expected) {
  const {gen, press, n, defects, saved, good, spent, after} = row
  const values = [gen, press, n, defects, saved, good, spent, after.mills]
  assert.deepEqual(values, expected)
  console.log(...values)
}

console.log('Kit alone, bell 1 · dynamos, press workers, blanks, rejects, saved, good, spent, factories')
firstShift(floor,   [3, 2, 8, 2, 2, 8, 0, 1])
firstShift(changed, [2, 3, 12, 3, 3, 12, 9, 2])

// Leave the first nine shifts untouched. Restore the original roster at eleven.
const interrupted = mill.run(tape, orders.map((o, i) => i === 9 ? {...o, kit: false} : o))
assert.deepEqual(interrupted.rows.slice(0, 9), original.rows.slice(0, 9))
assert.equal(interrupted.s.shipped, 140)
function lastThree(run) {
  return run.rows.slice(9).map(r => [r.o.kit, r.n, r.sent, r.charge])
}
assert.deepEqual(lastThree(original), [[true, 28, 25, 8], [true, 23, 22, 0], [true, 27, 25, 0]])
assert.deepEqual(lastThree(interrupted), [[false, 32, 24, 4], [true, 19, 19, 0], [true, 27, 25, 0]])
console.log('Shifts 10–12 · Kit on duty, blanks, sent, charge remaining')
console.log('Original', lastThree(original))
console.log('Interrupted', lastThree(interrupted))
