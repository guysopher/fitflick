import { NextResponse } from 'next/server'
import { and, eq, inArray } from 'drizzle-orm'
import { createHash, randomBytes } from 'node:crypto'
import { auth } from '@/lib/auth'
import { db, userAchievements as awards, users } from '@/lib/db'
import { members, modes, train, today, validMark } from '@/app/ski/plan'

const season = 'ski-2027'
const invitation = season + '-invite'
const reply = (body: object, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  })

// A family link grants access to this challenge only. Store only its digest.
// Never accept a user id, email or arbitrary achievement name from the client.
export async function POST(request: Request) {
  const denied = () =>
    reply({ error: 'Sign in or ask for a fresh family link.' }, 403)
  if (
    request.headers.get('content-type') !== 'application/json' ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return denied()
  const input = await request.json().catch(() => null)
  if (!input || typeof input.action !== 'string')
    return reply({ error: 'Invalid request' }, 400)
  try {
    const token = request.headers.get('x-ski-link')
    const hash = (key: string) => createHash('sha256').update(key).digest('hex')
    let owner: string | null | undefined
    if (token !== null) {
      if (!/^[a-f0-9]{48}$/.test(token)) return denied()
      owner = (
        await db
          .select({ id: awards.userId })
          .from(awards)
          .where(
            and(
              eq(awards.achievementType, invitation),
              eq(awards.achievementName, hash(token)),
            ),
          )
          .limit(1)
      )[0]?.id
    } else {
      const email = (await auth())?.user?.email
      if (!email) return denied()
      owner = (
        await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.email, email))
          .limit(1)
      )[0]?.id
    }
    if (!owner) return denied()
    const userId = owner
    const scope = (kind: string) =>
      and(eq(awards.userId, userId), eq(awards.achievementType, kind))
    if (input.action === 'revoke' && !token) {
      await db.delete(awards).where(scope(invitation))
      return reply({ revoked: true })
    }
    if (input.action === 'invite' && !token) {
      const key = randomBytes(24).toString('hex')
      await db
        .insert(awards)
        .values({
          userId,
          achievementType: invitation,
          achievementName: hash(key),
        })
      return reply({ key })
    }
    if (input.action === 'finish') {
      if (
        !train.includes(input.day) ||
        input.day > today() ||
        !modes.includes(input.mode)
      )
        return reply({ error: 'Choose a training day that has started.' }, 400)
      const names = members(input.mode).map((r) => r + '-' + input.day)
      const existing = await db
        .select({ name: awards.achievementName })
        .from(awards)
        .where(and(scope(season), inArray(awards.achievementName, names)))
      const missing = names.filter((n) => !existing.some((e) => e.name === n))
      if (missing.length)
        await db
          .insert(awards)
          .values(
            missing.map((achievementName) => ({
              userId,
              achievementType: season,
              achievementName,
            })),
          )
    } else if (input.action !== 'read') return denied()
    const rows = await db
      .selectDistinct({ name: awards.achievementName })
      .from(awards)
      .where(scope(season))
    return reply({ marks: rows.map((r) => r.name).filter(validMark) })
  } catch {
    return reply({ error: 'Could not reach your board. Try again.' }, 503)
  }
}
