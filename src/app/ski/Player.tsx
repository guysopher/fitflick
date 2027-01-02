import { useEffect, useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import Coach from './Coach'
import { moves, routine, type Interval, type Mode } from './plan'
import ui from './ski.module.css'

export default function Player({
  day,
  mode,
  leave,
  finish,
}: {
  day: number
  mode: Mode
  leave: () => void
  finish: () => void
}) {
  const list = useMemo<Interval[]>(
    () => [{ move: 'march', seconds: 10 }, ...routine(day, mode)],
    [day, mode],
  )
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const [audio, setAudio] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const [motion, setMotion] = useState(false)
  const item = list[index],
    next = list[index + 1]
  const [title, technique, junior, dad] = moves[item.move]
  const preparing = index === 0
  const demo = item.rest || preparing ? next : item
  const total = list.reduce((sum, step) => sum + step.seconds, 0)
  const played = list
    .slice(0, index)
    .reduce((sum, step) => sum + step.seconds, elapsed)
  const remaining = total - played
  const variation =
    mode === 'Dad'
      ? dad
      : mode === 'Junior'
        ? junior
        : 'Shahar, ' + junior + ' Dad, ' + dad
  const intro = preparing
    ? 'Get ready for a gentle march. Clear some space. Stop if anything hurts.'
    : item.rest
      ? 'Rest. Next, ' + moves[next.move][0] + '. ' + moves[next.move][1]
      : title +
        '. ' +
        (item.side ? item.side + '. ' : '') +
        technique +
        (item.seconds >= 20 ? ' ' + variation : '')

  useEffect(() => {
    try {
      setAudio(localStorage.getItem('ski-voice') === 'on')
    } catch {}
    setCanSpeak(
      'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    )
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setMotion(!mq.matches)
    const hide = () => {
      if (document.hidden) setRunning(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  useEffect(() => {
    if (!audio || !running || !window.speechSynthesis) return
    const cue = new SpeechSynthesisUtterance(intro)
    cue.lang = 'en-US'
    window.speechSynthesis.speak(cue)
    return () => window.speechSynthesis.cancel()
  }, [intro, audio, running, index])
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      if (elapsed + 1 < item.seconds) setElapsed(elapsed + 1)
      else if (next) {
        setIndex(index + 1)
        setElapsed(0)
      } else finish()
    }, 1000)
    return () => clearTimeout(timer)
  }, [running, elapsed, index, item.seconds, next, finish])

  return (
    <section className={ui.player}>
      <div className={ui.row}>
        <button
          aria-label="Exit session"
          onClick={() => {
            if (window.confirm('Leave this session without logging it?'))
              leave()
          }}
        >
          <X />
        </button>
        <b>
          {mode === 'Junior' ? 'Shahar' : mode} · {Math.floor(remaining / 60)}:
          {String(remaining % 60).padStart(2, '0')} left
        </b>
        <button
          disabled={!canSpeak}
          aria-label="Voice cues"
          aria-pressed={audio}
          onClick={() => {
            setAudio(!audio)
            try {
              localStorage.setItem('ski-voice', audio ? 'off' : 'on')
            } catch {}
          }}
        >
          {audio ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
      <progress aria-label="Workout progress" max={total} value={played} />
      <div className={ui.strip}>
        <span>
          {item.rest || preparing ? 'Next · ' : ''}
          {moves[demo.move][0]}
        </span>
        <span>
          {demo.side ||
            (['hinge', 'ankle', 'squat', 'hold'].includes(demo.move)
              ? 'Side view'
              : 'Mirror me')}
        </span>
      </div>
      <div className={ui.stage}>
        <Coach
          key={demo.move + (demo.side || '')}
          move={demo.move}
          side={demo.side}
          active={running && motion}
        />
        <div className={ui.clock}>
          {item.seconds - elapsed}
          <small>s</small>
        </div>
      </div>
      <div aria-live="polite">
        <span className={ui.label}>
          {preparing
            ? 'Clear a space near a wall'
            : item.rest
              ? 'Catch your breath'
              : item.side ||
                (index < 4
                  ? 'Warm-up'
                  : next
                    ? 'Round ' +
                      (list.slice(0, index).filter((i) => i.rest).length < 5
                        ? 1
                        : 2) +
                      ' of 2'
                    : 'Cool down')}
        </span>
        <h1>{preparing ? 'Get ready' : item.rest ? 'Rest' : title}</h1>
        <p>
          {preparing
            ? 'Start gently. Stop if anything hurts.'
            : item.rest
              ? 'Shake out your legs. Watch the next move.'
              : technique}
        </p>
        {!preparing && !item.rest && mode !== 'Dad' && (
          <p>
            <strong>Shahar · </strong>
            {junior}
          </p>
        )}
        {!preparing && !item.rest && mode !== 'Junior' && (
          <p>
            <strong>Dad · </strong>
            {dad}
          </p>
        )}
      </div>
      <div className={ui.controls}>
        <button aria-label="Restart interval" onClick={() => setElapsed(0)}>
          <RotateCcw />
        </button>
        <button className={ui.primary} onClick={() => setRunning(!running)}>
          {running ? <Pause /> : <Play />}
          {running ? 'Pause' : 'Resume'}
        </button>
        <button
          onClick={() => {
            if (next) {
              setIndex(index + 1)
              setElapsed(0)
            } else finish()
          }}
        >
          {next ? 'Skip' : 'End'}
        </button>
      </div>
      <small>
        {next
          ? 'Up next · ' +
            (next.rest ? 'Rest' : moves[next.move][0] + ' ' + (next.side || ''))
          : 'Last interval'}{' '}
        · {mode === 'Dad' ? 'Keep breathing' : 'Stay near an adult'} · Stop for
        pain
      </small>
      {!running && (
        <button
          style={{ margin: '12px auto' }}
          onClick={() => {
            setIndex(0)
            setElapsed(0)
            setRunning(true)
          }}
        >
          Restart workout
        </button>
      )}
    </section>
  )
}
