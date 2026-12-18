import type { LogEntry, Subject } from './types'

const SUBJECTS = 'bunkmate.subjects.v1'
const LOG = 'bunkmate.log.v1'
const TARGET = 'bunkmate.defaultTarget.v1'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export const loadSubjects = () => read<Subject[]>(SUBJECTS, [])
export const saveSubjects = (s: Subject[]) => localStorage.setItem(SUBJECTS, JSON.stringify(s))
export const loadLog = () => read<LogEntry[]>(LOG, [])
export const saveLog = (l: LogEntry[]) => localStorage.setItem(LOG, JSON.stringify(l.slice(0, 500)))
export const loadTarget = () => read<number>(TARGET, 75)
export const saveTarget = (t: number) => localStorage.setItem(TARGET, JSON.stringify(t))
