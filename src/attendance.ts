import type { Subject } from './types'

export const percent = (s: Pick<Subject, 'attended' | 'total'>) =>
  s.total === 0 ? 100 : (s.attended / s.total) * 100

/** How many upcoming classes can be skipped while staying at/above target. */
export function safeBunks(s: Subject): number {
  const t = s.target / 100
  if (t <= 0) return 99
  return Math.max(0, Math.floor(s.attended / t - s.total))
}

/** Consecutive classes that must be attended to get back to target. 0 if already there. */
export function neededToRecover(s: Subject): number {
  const t = s.target / 100
  if (percent(s) >= s.target) return 0
  if (t >= 1) return Infinity
  return Math.max(0, Math.ceil((t * s.total - s.attended) / (1 - t)))
}

export type Status = 'safe' | 'warning' | 'danger'

export function status(s: Subject): Status {
  const p = percent(s)
  if (p < s.target) return 'danger'
  if (safeBunks(s) === 0) return 'warning'
  return 'safe'
}

export function verdict(s: Subject): string {
  const p = percent(s)
  if (s.total === 0) return 'No classes marked yet. Fresh start.'
  if (p < s.target) {
    const n = neededToRecover(s)
    return `Below ${s.target}%. Attend the next ${n} class${n === 1 ? '' : 'es'} in a row to recover.`
  }
  const b = safeBunks(s)
  if (b === 0) return `Right on the edge. One bunk drops you below ${s.target}%.`
  return `You can skip ${b} more class${b === 1 ? '' : 'es'} and still stay above ${s.target}%.`
}
