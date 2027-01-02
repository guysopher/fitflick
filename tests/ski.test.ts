import assert from 'node:assert/strict'
import test from 'node:test'
import {
  days,
  dayDate,
  departure,
  today,
  train,
  progress,
  session,
  routine,
  validMark,
  modes,
  members,
} from '../src/app/ski/plan'

test('Eight Sunday starts and a separate departure countdown in Israel', () => {
  assert.equal(today(new Date('2027-01-02T21:59:59Z')), -1)
  assert.equal(today(new Date('2027-01-02T22:00:00Z')), 0)
  assert.equal(dayDate(55).toISOString().slice(0, 10), '2027-02-27')
  assert.equal(dayDate(departure).toISOString().slice(0, 10), '2027-03-03')
  assert.equal(days.length, 56)
  assert.deepEqual(
    train,
    days.filter((i) => dayDate(i).getUTCDay() < 5),
  )
  assert.equal(train.length, 40)
})
test('Simulator lessons replace practice and are followed by mobility', () => {
  const lessons = days.filter((i) => session(i) === 'Skimulator')
  assert.deepEqual(
    lessons.map((i) => dayDate(i).toISOString().slice(0, 10)),
    ['2027-02-03', '2027-02-10', '2027-02-17', '2027-02-24'],
  )
  for (const i of lessons) {
    assert.equal(dayDate(i).getUTCDay(), 3)
    assert.ok(train.includes(i))
    for (const mode of modes) assert.deepEqual(routine(i, mode), [])
    assert.equal(session(i + 1), 'Mobility')
  }
})
test('Timed workouts are balanced on both sides, progress and taper', () => {
  for (const mode of modes)
    for (const day of days) {
      const list = routine(day, mode)
      if (['Recovery', 'Skimulator'].includes(session(day))) {
        assert.deepEqual(list, [])
        continue
      }
      const duration = list.reduce((t, it) => t + it.seconds, 0)
      assert.ok(duration >= 500 && duration <= 900)
      assert.equal(list[0].move, 'march')
      assert.equal(list.at(-1)?.move, 'easy')
      assert.equal(list.filter((it) => it.rest).length, 10)
      assert.ok(list.every((it) => it.seconds > 0))
      if (mode === 'Junior') assert.deepEqual(list, routine(day, 'Together'))
      for (const [i, it] of list.entries()) {
        if (it.side === 'Stand on left') {
          assert.equal(list[i + 1].move, it.move)
          assert.equal(list[i + 1].side, 'Stand on right')
          assert.ok(Math.abs(list[i + 1].seconds - it.seconds) <= 1)
        }
      }
    }
  const first = (day: number) => routine(day, 'Dad')[3].seconds
  assert.ok(first(42) > first(0) && first(49) < first(42))
})
test('Together counts the intersection of both riders, including separate logs', () => {
  assert.deepEqual(members('Together'), ['Dad', 'Junior'])
  const marks = ['Dad-0', 'Dad-0', 'Junior-0', 'Junior-1', 'Dad-2', 'Dad-3']
  assert.equal(progress(marks, 'Together').count, 1)
  assert.equal(progress(marks, 'Dad').count, 3)
  assert.ok(progress(marks, 'Dad').badges[0])
  assert.equal(progress(marks, 'Junior').badges[0], false)
  assert.equal(
    progress(marks.concat('Junior-2', 'Junior-3'), 'Together').badges[0],
    true,
  )
  for (const item of ['Dad-56', 'Junior-5', 'Dad-6', 'Dad-NaN', 'Together-1'])
    assert.equal(validMark(item), false)
  assert.equal(validMark('Junior-38'), true)
})

test('Eight skill circuits, easier lesson weeks and room to recover', () => {
  const sundays = days.filter((day) => day % 7 === 0)
  const skills = sundays.map((day) =>
    routine(day, 'Junior')
      .slice(3, -1)
      .filter((step) => !step.rest)
      .map((step) => step.move)
      .join(','),
  )
  assert.equal(new Set(skills).size, 8)
  for (const day of train) {
    if (session(day) === 'Skimulator') continue
    for (const mode of modes) {
      const steps = routine(day, mode)
      const seconds = steps.reduce((sum, step) => sum + step.seconds, 0)
      assert.ok(seconds >= 600 && seconds <= 900)
      for (const step of steps.slice(3, -1)) {
        if (step.rest) assert.ok(step.seconds >= 20)
        else {
          if (mode !== 'Dad') assert.ok(step.seconds <= 30)
          if (
            day >= 49 ||
            session(day + 1) === 'Skimulator' ||
            session(day - 1) === 'Skimulator'
          )
            assert.ok(step.seconds <= 25)
        }
      }
    }
  }
})
