export type Mark = 'present' | 'absent' | 'cancelled'

export interface Subject {
  id: string
  name: string
  code: string
  teacher: string
  color: string
  attended: number
  total: number
  target: number // percent, e.g. 75
  days: number[] // 0 = Sunday ... 6 = Saturday
  time: string
}

export interface LogEntry {
  id: string
  subjectId: string
  subjectName: string
  mark: Mark
  date: string // ISO
}
