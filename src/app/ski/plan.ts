// Civil dates in Israel. UTC arithmetic keeps the 56 daily slots independent of DST.
const DAY = 86400000
const start = Date.UTC(2027, 0, 3)
export const dayDate = (i: number) => new Date(start + DAY * i)
export function today(now = new Date()) {
  const date = now.toLocaleDateString('sv-SE', { timeZone: 'Asia/Jerusalem' })
  return (Date.parse(date) - start) / DAY
}
export const departure = 59
export const weeks = [
  ['Base camp', 'Find a soft ski stance', 'First tracks'],
  ['Steady feet', 'Keep heels down as knees bend', 'Sure footing'],
  ['Edge control', 'Shift weight without twisting', 'Edge finder'],
  ['Quiet knees', 'Keep knees in line with toes', 'Steady turns'],
  ['Linked turns', 'Move smoothly from side to side', 'Trail rider'],
  ['On the simulator', 'Take your balance onto skis', 'Slope scout'],
  ['Longer runs', 'Stay controlled as legs get tired', 'Peak form'],
  ['Fresh legs', 'Ease off before the trip', 'Ready for snow'],
]
export const modes = ['Dad', 'Junior', 'Together'] as const
export type Mode = (typeof modes)[number]
export const riders = ['Dad', 'Junior'] as const
export function members(mode: Mode) {
  return riders.filter((r) => mode === 'Together' || r === mode)
}

export const moves = {
  march: [
    'Snow march',
    'March gently on the spot and swing your arms.',
    'Small steps. Warm up slowly.',
    'Lift each knee, keeping your hips level.',
  ],
  ankle: [
    'Boot flex',
    'Stand tall with feet parallel. Bend both ankles and knees, then rise.',
    'Keep both heels glued down.',
    'Pause briefly at the bottom.',
  ],
  squat: [
    'Ski squats',
    'Send hips back a little. Bend both knees, then stand slowly.',
    'Make a tiny bend. Reach forwards.',
    'Lower for three counts, then stand.',
  ],
  glide: [
    'Edge shifts',
    'Stay in a shallow ski stance and shift weight from foot to foot.',
    'Keep both feet flat, knees over toes.',
    'Stay low and keep your chest quiet.',
  ],
  reach: [
    'Side taps',
    'Balance on one leg. Tap the other foot out to the side and bring it back.',
    'Hold a wall and tap close to you.',
    'Keep the standing knee steady. Reach a little farther.',
  ],
  balance: [
    'Flamingo hold',
    'Lift one foot just off the floor, supporting knee soft. Reset as needed.',
    'Touch a wall. Count to five, then reset.',
    'Keep your hips level and look ahead.',
  ],
  step: [
    'Slalom steps',
    'Step sideways, bring feet together and reverse. No jumping.',
    'Step slowly. Freeze after each step.',
    'Sink into a shallow bend on each landing.',
  ],
  hinge: [
    'Skier bow',
    'Soften your knees, push hips back and tip forward with a straight back.',
    'Bow just a little, then stand tall.',
    'Take three counts to tip forward.',
  ],
  heel: [
    'Lift your heels',
    'Rise on both toes, then lower slowly near a wall.',
    'Hold the wall and lift just a little.',
    'Lower slowly without rolling your ankles.',
  ],
  freeze: [
    'Turn & freeze',
    'Shift onto one foot with both feet flat. Pause, then glide across.',
    'Pretend you are freezing for a photo. Keep both feet down.',
    'Hold for two breaths. Track your knees over your toes.',
  ],
  brace: [
    'Tall trunk march',
    'Gently tighten your tummy. Lift one knee at a time without leaning.',
    'Balance an imaginary snowball on your head. Take tiny steps.',
    'Exhale on each lift. Keep your ribs over your hips.',
  ],
  hold: [
    'Chairlift hover',
    'Sit back into a small squat. Pause for two counts and stand.',
    'Pretend to sit on a high chair. Take breaks whenever you like.',
    'Keep your heels heavy and knees lined up over your toes.',
  ],
  easy: [
    'Finish glide',
    'Walk slowly in place. Relax your shoulders and breathe easily.',
    'Slow down until talking feels easy.',
    'Take an easy breath with every few steps.',
  ],
}
export type Move = keyof typeof moves
// Sunday introduces a skill. Monday stays easy. Tuesday links skills.
// Wednesday unloads the legs before Thursday endurance or follows the lesson plan.
const skills: Move[][] = [
  ['squat', 'glide', 'heel', 'hinge', 'balance'],
  ['ankle', 'balance', 'heel', 'reach', 'brace'],
  ['step', 'glide', 'reach', 'brace', 'freeze'],
  ['squat', 'balance', 'hold', 'hinge', 'reach'],
  ['glide', 'step', 'freeze', 'brace', 'squat'],
  ['hold', 'step', 'brace', 'glide', 'heel'],
  ['squat', 'reach', 'freeze', 'brace', 'step'],
  ['ankle', 'glide', 'hinge', 'balance', 'march'],
]
export const missions = [
  'Can you bend and rise without lifting your heels?',
  'Pick a spot ahead. Can you keep your hips level?',
  'Leave two tracks in the snow. Keep your feet parallel.',
  'Watch your knees follow your middle toes.',
  'Imagine three wide gates. Glide smoothly between them.',
  'Keep a pace where you can still chat.',
  'Make your last turn as quiet as your first.',
  'Move gently and finish with energy to spare.',
]
function circuit(name: string, week: number): Move[] {
  switch (name) {
    case 'Stance':
      return skills[week]
    case 'Balance':
      return week < 2 || week === 7
        ? ['balance', 'glide', 'march', 'ankle', 'heel']
        : ['reach', 'brace', 'heel', 'balance', 'ankle']
    case 'Turns':
      return week < 2 || week === 7
        ? ['step', 'glide', 'balance', 'hinge', 'march']
        : ['step', 'freeze', week < 4 ? 'squat' : 'brace', 'reach', 'glide']
    case 'Mobility':
      return ['ankle', 'heel', 'march', 'hinge', 'glide']
    case 'Endurance':
      return ['squat', 'step', 'brace', 'glide', week < 2 ? 'heel' : 'hold']
    default:
      return []
  }
}
// Offsets from Jan 3 for the four Wednesday lessons in February.
const simulatorDays = new Set(
  [3, 10, 17, 24].map((d) => (Date.UTC(2027, 1, d) - start) / DAY),
)

export function session(i: number) {
  const d = i % 7
  if (d >= 5) return 'Recovery'
  if (simulatorDays.has(i)) return 'Skimulator'
  if (simulatorDays.has(i - 1)) return 'Mobility'
  return ['Stance', 'Balance', 'Turns', 'Mobility', 'Endurance'][d]
}
export const days = Array.from({ length: 56 }, (_, i) => i)
export const train = days.filter((i) => session(i) !== 'Recovery')
export const validMark = (s: string) =>
  riders.some((r) => train.some((i) => s === r + '-' + i))
export function progress(marks: string[], mode: Mode) {
  const done = (i: number) =>
    members(mode).every((r) => marks.includes(r + '-' + i))
  const count = train.filter(done).length
  const badges = weeks.map(
    (_, w) =>
      train.filter((i) => Math.floor(i / 7) === w && done(i)).length >= 3,
  )
  return { done, count, badges }
}
export type Interval = {
  move: Move
  seconds: number
  rest?: boolean
  side?: string
}
export function routine(i: number, mode: Mode): Interval[] {
  const name = session(i)

  const week = Math.floor(i / 7)
  const drills = circuit(name, week)
  if (!drills.length) return []
  const light =
    (name === 'Turns' && week >= 4) ||
    name === 'Mobility' ||
    name === 'Balance' ||
    week === 7
  const work = (
    mode === 'Dad'
      ? [30, 35, 35, 40, 40, 40, 45, 30]
      : [20, 20, 25, 25, 30, 25, 30, 20]
  )[week]
  const sequence: Interval[] = [
    { move: 'march', seconds: 60 },
    { move: 'ankle', seconds: 30 },
    { move: 'step', seconds: 30 },
  ]
  for (let round = 0; round < 2; round++) {
    for (const move of drills) {
      const seconds = light ? Math.min(work, 25) : work
      if (move === 'balance' || move === 'reach') {
        sequence.push(
          { move, seconds: Math.ceil(seconds / 2), side: 'Stand on left' },
          { move, seconds: Math.floor(seconds / 2), side: 'Stand on right' },
        )
      } else sequence.push({ move, seconds })
      sequence.push({ move, seconds: Math.max(20, 42 - seconds), rest: true })
    }
  }
  sequence.push({ move: 'easy', seconds: 60 })
  return sequence
}
