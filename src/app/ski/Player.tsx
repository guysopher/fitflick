import { useEffect, useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import Coach from './Coach'
import { moves, routine, type Mode } from './plan'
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
  const list = useMemo(() => routine(day, mode), [day, mode])
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const [audio, setAudio] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const [motion, setMotion] = useState(false)
  const item = list[index],
    next = list[index + 1]
  const [title, technique, junior, dad] = moves[item.move]
  const intro = item.rest
    ? 'Rest. Next, ' + moves[next.move][0]
    : title + '. ' + (item.side ? item.side + '. ' : '') + technique

  useEffect(() => {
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
          {mode} · {index + 1} / {list.length}
        </b>
        <button
          disabled={!canSpeak}
          aria-label="Voice cues"
          aria-pressed={audio}
          onClick={() => setAudio(!audio)}
        >
          {audio ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
      <progress max={list.length} value={index + elapsed / item.seconds} />
      <div className={ui.stage}>
        <Coach
          move={item.rest ? 'easy' : item.move}
          side={item.side}
          active={running && motion}
        />
        <div className={ui.clock}>
          {item.seconds - elapsed}
          <small>s</small>
        </div>
      </div>
      <div aria-live="polite">
        <span className={ui.label}>
          {item.rest
            ? 'Catch your breath'
            : item.side ||
              (index < 3 ? 'Warm-up' : next ? 'Practice' : 'Cool down')}
        </span>
        <h1>{item.rest ? 'Rest' : title}</h1>
        <p>{item.rest ? 'Breathe slowly and loosen your legs.' : technique}</p>
        {!item.rest && mode !== 'Dad' && (
          <p>
            <strong>Junior · </strong>
            {junior}
          </p>
        )}
        {!item.rest && mode !== 'Junior' && (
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
        · {mode === 'Dad' ? 'Keep breathing' : 'Stay near an adult'}
      </small>
    </section>
  )
}
