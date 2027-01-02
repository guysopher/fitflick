import { useCallback, useEffect, useRef, useState } from 'react'
import { members, validMark, type Mode } from './plan'

const local = 'fitflick-ski-2027'
const family = 'ski-family-link'
type Board = { kind: 'local' | 'family' | 'account'; key?: string }
type Result = { marks?: string[]; error?: string; key?: string }
async function api(
  board: Board,
  action: string,
  values: object = {},
): Promise<Result> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (board.key) headers['X-Ski-Link'] = board.key
  const response = await fetch('/api/ski', {
    method: 'POST',
    headers,
    cache: 'no-store',
    body: JSON.stringify({ action, ...values }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Board unavailable')
  return result
}
export function useBoard(signedIn: boolean, loading: boolean) {
  const [board, setBoard] = useState<Board>()
  const [marks, setMarks] = useState<string[]>([])
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  const revision = useRef(0)
  useEffect(() => {
    if (loading) return
    try {
      const link = location.hash.slice(1)
      if (/^join=[a-f0-9]{48}$/.test(link)) {
        localStorage.setItem(family, link.slice(5))
        history.replaceState(null, '', location.pathname)
      }
      const key = localStorage.getItem(family)
      setBoard(
        key
          ? { kind: 'family', key }
          : { kind: signedIn ? 'account' : 'local' },
      )
    } catch {
      setProblem('Allow browser storage to load your progress.')
    }
  }, [signedIn, loading])

  const refresh = useCallback(async () => {
    if (!board) return
    const id = ++revision.current
    try {
      const list =
        board.kind === 'local'
          ? JSON.parse(localStorage.getItem(local) || '[]')
          : (await api(board, 'read')).marks
      if (id === revision.current) {
        setMarks(list.filter(validMark))
        setProblem('')
      }
    } catch {
      if (id === revision.current)
        setProblem(
          'Could not load progress. Check your connection or family link.',
        )
    }
  }, [board])
  useEffect(() => {
    const revisionRef = revision
    setMarks([])
    refresh()
    const visible = () => {
      if (!document.hidden) refresh()
    }
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('online', visible)
    window.addEventListener('focus', visible)
    window.addEventListener('storage', visible)
    const timer = setInterval(visible, 60000)
    return () => {
      revisionRef.current++
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('online', visible)
      window.removeEventListener('focus', visible)
      window.removeEventListener('storage', visible)
    }
  }, [refresh])

  async function save(day: number, mode: Mode) {
    if (!board || saving) return false
    setSaving(true)
    try {
      let result: string[]
      if (board.kind === 'local') {
        const previous = JSON.parse(localStorage.getItem(local) || '[]')
        result = Array.from(
          new Set<string>([
            ...previous,
            ...members(mode).map((r) => r + '-' + day),
          ]),
        )
        localStorage.setItem(local, JSON.stringify(result))
      } else result = (await api(board, 'finish', { day, mode })).marks!
      revision.current++
      setMarks(result)
      setProblem('')
      return true
    } catch {
      setProblem('Session not saved. Check your connection and try again.')
      return false
    } finally {
      setSaving(false)
    }
  }
  async function share(revoke = false) {
    if (board?.kind !== 'account') return
    try {
      const result = await api(board, revoke ? 'revoke' : 'invite')
      if (revoke) {
        window.alert('Family links disabled. Your progress is safe.')
        return
      }
      const link = location.origin + location.pathname + '#join=' + result.key
      try {
        await navigator.clipboard.writeText(link)
        window.alert('Family link copied. Share privately.')
      } catch {
        window.prompt('Copy your private family link', link)
      }
    } catch {
      setProblem('Sharing failed. Check your connection and try again.')
    }
  }
  function unlink() {
    localStorage.removeItem(family)
    location.reload()
  }
  return {
    kind: board?.kind,
    marks,
    problem,
    saving,
    save,
    refresh,
    share,
    unlink,
  }
}
