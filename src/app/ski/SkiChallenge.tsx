'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MountainSnow,
  Play,
  Users,
} from 'lucide-react'
import {
  days,
  dayDate,
  departure,
  missions,
  modes,
  moves,
  progress,
  riders,
  routine,
  session,
  today,
  weeks,
  type Mode,
} from './plan'
import { useBoard } from './board'
import Coach from './Coach'
import Player from './Player'
import Alps from './Alps'
import ui from './ski.module.css'

const dateLabel = (i: number) =>
  dayDate(i).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
const initial = (i: number) => Math.min(55, Math.max(0, i))
export default function SkiChallenge() {
  const { status, data } = useSession()
  return <Challenge key={data?.user?.email || status} status={status} />
}
function Challenge({ status }: { status: string }) {
  const board = useBoard(status === 'authenticated', status === 'loading')
  const [now, setNow] = useState<number>()
  const [day, select] = useState(0)
  const [mode, setMode] = useState<Mode>('Together')
  const [view, setView] = useState<'home' | 'play' | 'review' | 'saved'>('home')
  const [animate, setAnimate] = useState(false)
  const [team, setTeam] = useState(false)
  const finish = useCallback(() => setView('review'), [])
  useEffect(() => {
    setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    select(initial(today()))
    setNow(today())
    const tick = setInterval(() => setNow(today()), 30000)
    return () => clearInterval(tick)
  }, [])
  const week = Math.floor(day / 7)
  const [theme, goal, badge] = weeks[week]
  const name = mode === 'Junior' ? 'Shahar' : mode
  const stats = progress(board.marks, mode)
  const totals = riders.map((r) => progress(board.marks, r))
  const score = totals[0].count + totals[1].count
  const title = session(day)
  const off = title === 'Recovery',
    lesson = title === 'Skimulator'
  const list = routine(day, mode)
  const length = Math.ceil(list.reduce((s, a) => s + a.seconds, 0) / 60)
  const future = now === undefined || day > now
  const complete = stats.done(day)
  const home = () => {
    setView('home')
    window.scrollTo(0, 0)
  }
  function choose(i: number) {
    select(i)
    setTeam(false)
  }
  const error = board.problem && (
    <p role="alert">
      {board.problem} <button onClick={board.refresh}>Retry sync</button>
    </p>
  )
  return (
    <main className={ui.app}>
      <div className={ui.shell}>
        {view === 'play' ? (
          <Player day={day} mode={mode} leave={home} finish={finish} />
        ) : view !== 'home' ? (
          <section className={ui.player}>
            <Alps score={score} />
            <span className={ui.label}>
              {dateLabel(day)} · {name}
            </span>
            <h1>
              {view === 'saved'
                ? score === 80
                  ? 'Summit reached!'
                  : mode === 'Together'
                    ? 'Two tracks, one team!'
                    : 'Nice work, ' + name + '!'
                : future
                  ? 'Preview complete'
                  : complete
                    ? 'Practice complete'
                    : 'How did it go?'}
            </h1>
            {view === 'review' && !future && !complete && (
              <>
                <p>
                  {lesson
                    ? 'Did you attend the Skimulator lesson?'
                    : 'Save this session if you finished your practice.'}{' '}
                  {mode === 'Together' ? 'This counts for both riders.' : ''}
                </p>
                {error}
                <button
                  disabled={!board.kind || board.saving}
                  className={ui.primary}
                  onClick={async () => {
                    if (await board.save(day, mode)) setView('saved')
                  }}
                >
                  {board.saving ? 'Saving…' : 'Log session'} <Check />
                </button>
              </>
            )}
            {view === 'review' && future && (
              <p>Log this on {dateLabel(day)}. Enjoy the sneak peek!</p>
            )}
            {view === 'saved' && (
              <p role="status">
                {score} of 80 team sessions ·{' '}
                {stats.badges[week]
                  ? badge + ' badge earned!'
                  : 'Every steady turn counts.'}
              </p>
            )}
            <button disabled={board.saving} onClick={home}>
              {view === 'review' && !future && !complete
                ? 'Leave without logging'
                : 'Back to the mountain'}
            </button>
          </section>
        ) : (
          <>
            <nav className={ui.row}>
              <Link href="/">
                <MountainSnow /> FitFlick
              </Link>
              <button aria-expanded={team} onClick={() => setTeam(!team)}>
                <Users size={18} /> Family board
              </button>
            </nav>
            {team && (
              <section className={ui.box}>
                <h2>Train on two devices</h2>
                {board.kind === 'account' ? (
                  <>
                    <p>
                      Copy a link for your training partner. Anyone with it can
                      view and log both riders’ ski sessions. Keep it private.
                    </p>
                    <button
                      className={ui.primary}
                      onClick={() => board.share()}
                    >
                      Copy family link
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Disconnect all family links?'))
                          board.share(true)
                      }}
                    >
                      Disable all links
                    </button>
                  </>
                ) : board.kind === 'family' ? (
                  <>
                    <p>Connected to a shared board. Choose your rider below.</p>
                    <button onClick={board.unlink}>
                      Disconnect this device
                    </button>
                  </>
                ) : (
                  <p>
                    Guest progress stays in this browser.{' '}
                    <Link href="/">Sign in</Link> to start a shared board, or
                    open a family link. Guest sessions stay separate.
                  </p>
                )}
                <p>
                  Three sessions in a week earn that week’s badge. Together
                  counts days you both completed, even separately.
                </p>
                <button onClick={board.refresh}>Refresh progress</button>
              </section>
            )}
            {error}
            <section className={ui.hero}>
              <div>
                <span className={ui.label}>Dad + Shahar / March 2027</span>
                <h1>Road to Austria</h1>
                <p>
                  {now === undefined
                    ? '3 January – 27 February'
                    : now < departure
                      ? departure - now + ' days to takeoff'
                      : 'Trip week & beyond'}{' '}
                  · Fly 3 Mar · Ski 4 Mar
                </p>
              </div>
              <div className={ui.art}>
                <Alps score={score} />
              </div>
            </section>
            <div className={ui.trail}>
              <div className={ui.row}>
                <b>{score === 80 ? '🏔 Summit reached!' : 'Family climb'}</b>
                <span>{score} / 80 sessions</span>
              </div>
              <div className={ui.track} aria-hidden="true">
                {weeks.map(([title], i) => (
                  <span key={title}>
                    <i
                      style={{
                        width:
                          Math.min(100, Math.max(0, score * 10 - i * 100)) +
                          '%',
                      }}
                    />
                  </span>
                ))}
              </div>
              <small>
                {score === 80
                  ? 'All eight stops reached'
                  : 10 - (score % 10) + ' to the next stop'}{' '}
                · {progress(board.marks, 'Together').count} days both trained
              </small>
            </div>
            <div className={ui.modes} aria-label="Choose a rider">
              {modes.map((r, i) => (
                <button
                  key={r}
                  aria-pressed={r === mode}
                  onClick={() => setMode(r)}
                >
                  {r === 'Junior' ? 'Shahar' : r}
                  <small>
                    {(totals[i] || progress(board.marks, 'Together')).count} /
                    40
                  </small>
                </button>
              ))}
            </div>
            <div className={ui.grid}>
              <section className={ui.box}>
                <span className={ui.label}>
                  {day === now ? 'Today' : dateLabel(day)} · {name}{' '}
                  {complete ? ' · Completed' : future ? ' · Preview' : ''}
                </span>
                <h2 className={ui.session}>
                  {off
                    ? 'Rest & reset'
                    : lesson
                      ? 'Skimulator'
                      : title === 'Stance'
                        ? theme
                        : title === 'Turns'
                          ? 'Slalom practice'
                          : title === 'Balance'
                            ? 'Steady feet'
                            : title === 'Mobility'
                              ? 'Easy mobility'
                              : 'Ski endurance'}
                </h2>
                {off ? (
                  <p>
                    Take a rest day or go for an easy walk. No points to catch
                    up on.
                  </p>
                ) : lesson ? (
                  <p>
                    Your 17:00 lesson (Israel time) replaces today’s workout.
                    Tomorrow is a light mobility day.
                  </p>
                ) : (
                  <>
                    <div
                      className={ui.row}
                      style={{ justifyContent: 'flex-start' }}
                    >
                      <Clock size={17} /> {length} min · 2 rounds · No jumps
                    </div>
                    <p className={ui.mission}>
                      {title === 'Mobility'
                        ? 'Loosen up slowly. Stay in a comfortable range.'
                        : title === 'Balance'
                          ? 'Find a steady spot to look at. Use the wall for support.'
                          : title === 'Turns'
                            ? 'Glide from foot to foot without twisting your knees.'
                            : missions[week]}
                    </p>
                    <small>
                      Dry land · Clear a flat space near a wall. Start gently.
                      Keep knees in line with toes and stop if anything hurts.
                      Shahar trains with an adult nearby.{' '}
                      {mode === 'Together'
                        ? 'Together follows Shahar’s pace.'
                        : ''}
                    </small>
                  </>
                )}
                {!off && !(lesson && (future || complete)) && (
                  <button
                    className={ui.primary}
                    onClick={() => {
                      setView(lesson ? 'review' : 'play')
                      window.scrollTo(0, 0)
                    }}
                  >
                    <Play size={19} fill="currentColor" />
                    {lesson
                      ? 'Log lesson'
                      : future
                        ? 'Preview workout'
                        : complete
                          ? 'Practice again'
                          : 'Start workout'}
                  </button>
                )}
                {!off && !lesson && !future && !complete && (
                  <button onClick={finish}>Already trained? Log it</button>
                )}
                {!!list.length && (
                  <details className={ui.details} key={day}>
                    <summary>Explore the moves</summary>
                    <small>2 min warm-up · Two rounds · 1 min cool-down</small>
                    {Array.from(
                      new Set(list.slice(3, -1).map((item) => item.move)),
                    ).map((move) => (
                      <details className={ui.drill} key={move}>
                        <summary>{moves[move][0]}</summary>
                        <Coach
                          move={move}
                          side="Stand on left"
                          active={animate}
                        />
                        <p>{moves[move][1]}</p>
                        {(move === 'balance' || move === 'reach') && (
                          <small>Mirror the coach, then switch legs.</small>
                        )}
                        {mode !== 'Dad' && (
                          <p>
                            <b>Shahar · </b>
                            {moves[move][2]}
                          </p>
                        )}
                        {mode !== 'Junior' && (
                          <p>
                            <b>Dad · </b>
                            {moves[move][3]}
                          </p>
                        )}
                      </details>
                    ))}
                  </details>
                )}
              </section>
              <section className={ui.box}>
                <div className={ui.row}>
                  <button
                    disabled={!week}
                    aria-label="Previous week"
                    onClick={() => choose(day - 7)}
                  >
                    <ChevronLeft />
                  </button>
                  <div style={{ textAlign: 'center' }}>
                    <span className={ui.label}>Week {week + 1} of 8</span>
                    <h2>{theme}</h2>
                  </div>
                  <button
                    disabled={week === 7}
                    aria-label="Next week"
                    onClick={() => choose(day + 7)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <div className={ui.days}>
                  {days.slice(week * 7, week * 7 + 7).map((i) => (
                    <button
                      key={i}
                      aria-label={
                        dateLabel(i) +
                        ' ' +
                        session(i) +
                        (stats.done(i) ? ' done' : '')
                      }
                      aria-pressed={day === i}
                      aria-current={now === i ? 'date' : undefined}
                      onClick={() => choose(i)}
                    >
                      <small>
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][i % 7]}
                      </small>
                      {dayDate(i).getUTCDate()}
                      <span>
                        {stats.done(i)
                          ? '✓'
                          : session(i) === 'Skimulator'
                            ? '★'
                            : i % 7 < 5
                              ? '•'
                              : '–'}
                      </span>
                    </button>
                  ))}
                </div>
                <p>
                  {dateLabel(week * 7)} – {dateLabel(week * 7 + 6)} · {goal}
                </p>
                <div className={ui.row}>
                  {weeks.map((v, i) => (
                    <button
                      key={v[0]}
                      title={v[2]}
                      aria-label={
                        'Week ' +
                        (i + 1) +
                        ' ' +
                        v[2] +
                        (stats.badges[i] ? ' earned' : '')
                      }
                      className={stats.badges[i] ? ui.won : ''}
                      aria-pressed={week === i}
                      onClick={() => choose(i * 7)}
                    >
                      <Award size={21} />
                    </button>
                  ))}
                </div>
                <small>
                  {badge} ·{' '}
                  {stats.badges[week] ? 'Earned' : 'Complete 3 days this week'}
                </small>
                {now !== undefined && initial(now) !== day && (
                  <button onClick={() => choose(initial(now))}>
                    Return to{' '}
                    {now < 0 ? 'start' : now > 55 ? 'last week' : 'today'}
                  </button>
                )}
              </section>
            </div>
            <footer>
              FitFlick ·{' '}
              {board.kind === 'local'
                ? 'Saved on this device'
                : board.kind === 'family'
                  ? 'Family link connected'
                  : board.kind === 'account'
                    ? 'FitFlick account'
                    : 'Connecting…'}{' '}
              · Israel dates
            </footer>
          </>
        )}
      </div>
    </main>
  )
}
