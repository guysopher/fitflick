import type { Move } from './plan'

// Mirror the standing leg so the rider can follow the coach face to face.
export default function Coach({
  move,
  side,
  active,
}: {
  move: Move
  side?: string
  active: boolean
}) {
  const hold = move === 'hold'
  if (hold) move = 'squat'
  const single = move === 'reach' || move === 'balance'
  const walk = move === 'march' || move === 'brace' || move === 'easy'
  const lean = move === 'hinge'
  const profile = lean || move === 'squat' || move === 'ankle'
  const shift = move === 'glide' || move === 'freeze'
  const beats =
    move === 'step'
      ? [0, 1, 2, 1, 0]
      : walk
        ? [-1, 0, 1, 0, -1]
        : move === 'freeze'
          ? [-1, -1, 0, 1, 1, 0, -1]
          : hold
            ? [0, 1, 1, 1, 0]
            : [0, 1, 0]
  const duration =
    move === 'brace'
      ? '3s'
      : walk
        ? '2s'
        : hold || move === 'freeze'
          ? '6s'
          : '4s'
  const frames = beats.map((n) => {
    const sign = walk ? n : n ? 1 : -1
    const x = profile
      ? 100 - (lean ? 14 : move === 'squat' ? 18 : 0) * n
      : 100 +
        (single
          ? side === 'Stand on left'
            ? 14
            : -14
          : shift
            ? 18 * sign
            : move === 'step'
              ? (n - 1) * 23
              : 0)
    const y =
      106 +
      (profile
        ? n * (move === 'squat' ? 22 : 10)
        : move === 'heel'
          ? -9 * n
          : shift
            ? 10
            : 0)
    const shoulder = x + (profile ? n * (lean ? 42 : 18) : 0),
      top = y - 47 + (lean ? 20 * n : 0)
    const limbs = [-1, 1].map((d) => {
      let foot = 100 + d * (profile ? 5 : 23),
        floor = 177
      if (walk && d === sign) floor -= move === 'easy' ? 12 : 29
      if (move === 'heel') floor -= n * 9
      if (move === 'step')
        foot = 100 + (d === 1 ? (n ? 31 : -15) : n === 2 ? 15 : -31)
      if (single && d * x < 100 * d) {
        foot = move === 'reach' ? 100 + d * (n ? 54 : -6) : 100 + d * 10
        floor -= move === 'reach' ? (n ? 0 : 5) : 20
      }
      const hip = x + d * (profile ? 5 : 10)
      const knee = profile
        ? foot + (lean ? 5 : 22) * n
        : (hip + foot) / 2 + d * 6
      return { hip, knee, foot, floor, d }
    })
    return { limbs, x, y, shoulder, top }
  })
  const tween = (attr: string, values: string) =>
    active ? (
      <animate
        attributeName={attr}
        values={values}
        dur={duration}
        repeatCount="indefinite"
      />
    ) : null
  const pose = (fn: (p: (typeof frames)[number]) => string) => ({
    d: fn(frames[1]),
    children: tween('d', frames.map(fn).join(';')),
  })
  return (
    <svg
      width="200"
      height="200"
      viewBox="0 0 200 200"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="100" cy="185" rx="78" ry="6" fill="#a9d7e7" />
      {[-1, 1].map((d, i) => (
        <g
          key={d}
          stroke={d === -1 ? '#365d88' : '#132f52'}
          strokeWidth="15"
          fill="none"
        >
          <path
            {...pose(({ limbs, y }) => {
              const l = limbs[i]
              return (
                'M' +
                l.hip +
                ' ' +
                y +
                'L' +
                l.knee +
                ' ' +
                (y + l.floor) / 2 +
                'L' +
                l.foot +
                ' ' +
                l.floor
              )
            })}
          />
          <path
            strokeWidth="10"
            stroke="#157e83"
            {...pose(
              ({ limbs }) =>
                'M' +
                limbs[i].foot +
                ' ' +
                limbs[i].floor +
                'l' +
                (profile ? 12 : d * 10) +
                ' ' +
                (move === 'heel' ? 177 - limbs[i].floor : 0),
            )}
          />
        </g>
      ))}
      <path
        stroke="#ff633e"
        strokeWidth="37"
        {...pose(
          (p) =>
            'M' + p.x + ' ' + (p.y - 9) + 'L' + p.shoulder + ' ' + (p.top + 7),
        )}
      />
      {[-1, 1].map((d) => (
        <path
          key={d}
          stroke={d === 1 ? '#c63f25' : '#fa8058'}
          strokeWidth="12"
          fill="none"
          {...pose(
            (p) =>
              'M' +
              (p.shoulder + d * 12) +
              ' ' +
              (p.top + 7) +
              'l' +
              (profile ? 12 : d * 15) +
              ' 21l' +
              (profile ? 21 : d * 16) +
              ' -7',
          )}
        />
      ))}
      <g
        transform={
          'translate(' + frames[1].shoulder + ' ' + (frames[1].top - 19) + ')'
        }
      >
        {active && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values={frames
              .map((f) => f.shoulder + ' ' + (f.top - 19))
              .join(';')}
            dur={duration}
            repeatCount="indefinite"
          />
        )}
        <circle r="19" fill="#193957" />
        <rect x="-17" y="-4" width="34" height="13" rx="6" fill="#70e7eb" />
        <path stroke="white" strokeWidth="3" d="M-10 4l4-5m2 5 4-5" />
      </g>
    </svg>
  )
}
