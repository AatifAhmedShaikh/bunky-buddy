import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogEntry, Mark, Subject } from './types'
import { neededToRecover, percent, safeBunks, status, verdict } from './attendance'
import { loadLog, loadSubjects, loadTarget, saveLog, saveSubjects, saveTarget } from './storage'

const COLORS = ['#6d28d9', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const uid = () => Math.random().toString(36).slice(2, 10)

type Tab = 'subjects' | 'today' | 'history' | 'settings'

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>(loadSubjects)
  const [log, setLog] = useState<LogEntry[]>(loadLog)
  const [defaultTarget, setDefaultTarget] = useState<number>(loadTarget)
  const [tab, setTab] = useState<Tab>('subjects')
  const [editing, setEditing] = useState<Subject | null>(null)
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'risk' | 'name' | 'percent'>('risk')

  useEffect(() => saveSubjects(subjects), [subjects])
  useEffect(() => saveLog(log), [log])
  useEffect(() => saveTarget(defaultTarget), [defaultTarget])

  const overall = useMemo(() => {
    const attended = subjects.reduce((a, s) => a + s.attended, 0)
    const total = subjects.reduce((a, s) => a + s.total, 0)
    return { attended, total, pct: total ? (attended / total) * 100 : 100 }
  }, [subjects])

  const visible = useMemo(() => {
    const list = subjects.filter((s) =>
      `${s.name} ${s.code} ${s.teacher}`.toLowerCase().includes(query.toLowerCase()),
    )
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'percent') list.sort((a, b) => percent(b) - percent(a))
    else list.sort((a, b) => percent(a) - a.target - (percent(b) - b.target))
    return list
  }, [subjects, query, sort])

  const today = new Date().getDay()
  const todays = subjects.filter((s) => s.days.includes(today))

  function mark(subject: Subject, m: Mark) {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subject.id) return s
        if (m === 'present') return { ...s, attended: s.attended + 1, total: s.total + 1 }
        if (m === 'absent') return { ...s, total: s.total + 1 }
        return s // cancelled: doesn't count either way
      }),
    )
    setLog((prev) => [
      { id: uid(), subjectId: subject.id, subjectName: subject.name, mark: m, date: new Date().toISOString() },
      ...prev,
    ])
  }

  function undo(entry: LogEntry) {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== entry.subjectId) return s
        if (entry.mark === 'present')
          return { ...s, attended: Math.max(0, s.attended - 1), total: Math.max(0, s.total - 1) }
        if (entry.mark === 'absent') return { ...s, total: Math.max(0, s.total - 1) }
        return s
      }),
    )
    setLog((prev) => prev.filter((e) => e.id !== entry.id))
  }

  function saveSubject(s: Subject) {
    setSubjects((prev) => {
      const i = prev.findIndex((x) => x.id === s.id)
      if (i === -1) return [...prev, s]
      const next = [...prev]
      next[i] = s
      return next
    })
    setAdding(false)
    setEditing(null)
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-24 pt-6 sm:px-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">
            BUNK<span className="text-violet-700">MATE</span>
          </h1>
          <p className="text-sm text-neutral-500">Attendance Tracker for College Students</p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="rounded-full bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800"
        >
          + Add subject
        </button>
      </header>

      {subjects.length > 0 && (
        <section className="mt-6 grid grid-cols-3 gap-3">
          <Stat label="Overall" value={`${overall.pct.toFixed(1)}%`} sub={`${overall.attended}/${overall.total} classes`} />
          <Stat label="Subjects" value={String(subjects.length)} sub={`${todays.length} today`} />
          <Stat
            label="At risk"
            value={String(subjects.filter((s) => status(s) === 'danger').length)}
            sub="below target"
          />
        </section>
      )}

      <nav className="mt-6 flex gap-1 rounded-full bg-white p-1 shadow-sm">
        {(['subjects', 'today', 'history', 'settings'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-violet-700 text-white' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === 'subjects' && (
        <>
          {subjects.length === 0 ? (
            <div className="mt-16 text-center">
              <div className="text-5xl">🎒</div>
              <h2 className="mt-4 text-xl font-bold">No subjects yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500">
                Add your first subject and BUNKMATE will do the math on how many classes you can skip.
              </p>
              <button
                onClick={() => setAdding(true)}
                className="mt-6 rounded-full bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
              >
                Add your first subject
              </button>
            </div>
          ) : (
            <>
              <div className="mt-5 flex gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search subjects…"
                  className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="rounded-xl border border-neutral-200 bg-white px-2 py-2 text-sm"
                >
                  <option value="risk">Most at risk</option>
                  <option value="percent">Highest %</option>
                  <option value="name">Name</option>
                </select>
              </div>
              <div className="mt-4 space-y-3">
                {visible.map((s) => (
                  <SubjectCard key={s.id} s={s} onMark={mark} onEdit={() => setEditing(s)} />
                ))}
                {visible.length === 0 && <p className="py-8 text-center text-sm text-neutral-400">Nothing matches that search.</p>}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'today' && (
        <div className="mt-5 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-500">
            {DAYS[today]} — {todays.length} class{todays.length === 1 ? '' : 'es'} scheduled
          </h2>
          {todays.length === 0 && (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500 shadow-sm">
              No classes today. Or you forgot to add days to your subjects — edit a subject to set its timetable.
            </p>
          )}
          {todays.map((s) => (
            <SubjectCard key={s.id} s={s} onMark={mark} onEdit={() => setEditing(s)} />
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="mt-5 space-y-2">
          {log.length === 0 && <p className="py-8 text-center text-sm text-neutral-400">Nothing marked yet.</p>}
          {log.map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
              <div>
                <span className="font-semibold">{e.subjectName}</span>{' '}
                <span
                  className={
                    e.mark === 'present'
                      ? 'text-emerald-600'
                      : e.mark === 'absent'
                        ? 'text-red-500'
                        : 'text-neutral-400'
                  }
                >
                  {e.mark}
                </span>
                <div className="text-xs text-neutral-400">{new Date(e.date).toLocaleString()}</div>
              </div>
              <button onClick={() => undo(e)} className="text-sm font-medium text-violet-700 hover:underline">
                Undo
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <Settings
          defaultTarget={defaultTarget}
          setDefaultTarget={setDefaultTarget}
          subjects={subjects}
          setSubjects={setSubjects}
          log={log}
          setLog={setLog}
        />
      )}

      {(adding || editing) && (
        <SubjectForm
          initial={editing ?? undefined}
          defaultTarget={defaultTarget}
          colorSeed={subjects.length}
          onSave={saveSubject}
          onDelete={
            editing
              ? () => {
                  setSubjects((prev) => prev.filter((s) => s.id !== editing.id))
                  setEditing(null)
                }
              : undefined
          }
          onClose={() => {
            setAdding(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{label}</div>
      <div className="mt-1 text-2xl font-black">{value}</div>
      <div className="text-xs text-neutral-400">{sub}</div>
    </div>
  )
}

function SubjectCard({
  s,
  onMark,
  onEdit,
}: {
  s: Subject
  onMark: (s: Subject, m: Mark) => void
  onEdit: () => void
}) {
  const p = percent(s)
  const st = status(s)
  const bar = st === 'danger' ? 'bg-red-500' : st === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
  const [whatIf, setWhatIf] = useState(0)
  const projected =
    s.total + whatIf === 0 ? 100 : (s.attended / (s.total + whatIf)) * 100

  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-10 w-2 rounded-full" style={{ background: s.color }} />
          <div>
            <h3 className="font-bold leading-tight">{s.name}</h3>
            <p className="text-xs text-neutral-400">
              {[s.code, s.teacher, s.days.length ? s.days.map((d) => DAYS[d]).join(' · ') : '', s.time]
                .filter(Boolean)
                .join('  ·  ')}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-black">{p.toFixed(1)}%</div>
          <div className="text-xs text-neutral-400">
            {s.attended}/{s.total} · target {s.target}%
          </div>
        </div>
      </div>

      <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-neutral-100">
        <div className={`h-full rounded-full ${bar} transition-all`} style={{ width: `${Math.min(100, p)}%` }} />
        <span className="absolute top-0 h-full w-0.5 bg-neutral-900/50" style={{ left: `${s.target}%` }} />
      </div>
      <p className="mt-2 text-sm text-neutral-600">{verdict(s)}</p>
      {st === 'danger' && neededToRecover(s) > 0 && (
        <p className="text-xs text-red-500">No bunks until you recover. Seriously.</p>
      )}
      {st === 'safe' && <p className="text-xs text-emerald-600">Safe bunks left: {safeBunks(s)}</p>}

      <div className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
        <span>What if I skip</span>
        <input
          type="range"
          min={0}
          max={10}
          value={whatIf}
          onChange={(e) => setWhatIf(Number(e.target.value))}
          className="w-28 accent-violet-700"
        />
        <span>
          {whatIf} more → <b className={projected < s.target ? 'text-red-500' : 'text-emerald-600'}>{projected.toFixed(1)}%</b>
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={() => onMark(s, 'present')} className="flex-1 rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
          Present
        </button>
        <button onClick={() => onMark(s, 'absent')} className="flex-1 rounded-xl bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600">
          Bunked
        </button>
        <button onClick={() => onMark(s, 'cancelled')} className="rounded-xl bg-neutral-100 px-3 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-200">
          Cancelled
        </button>
        <button onClick={onEdit} className="rounded-xl bg-neutral-100 px-3 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-200">
          Edit
        </button>
      </div>
    </article>
  )
}

function SubjectForm({
  initial,
  defaultTarget,
  colorSeed,
  onSave,
  onDelete,
  onClose,
}: {
  initial?: Subject
  defaultTarget: number
  colorSeed: number
  onSave: (s: Subject) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [form, setForm] = useState<Subject>(
    initial ?? {
      id: uid(),
      name: '',
      code: '',
      teacher: '',
      color: COLORS[colorSeed % COLORS.length],
      attended: 0,
      total: 0,
      target: defaultTarget,
      days: [],
      time: '',
    },
  )
  const set = <K extends keyof Subject>(k: K, v: Subject[K]) => setForm((f) => ({ ...f, [k]: v }))
  const valid = form.name.trim().length > 0 && form.attended >= 0 && form.total >= form.attended

  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-black">{initial ? 'Edit subject' : 'Add subject'}</h2>
        <div className="mt-4 space-y-3">
          <Field label="Subject name">
            <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Data Structures" className={inputCls} autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Code (optional)">
              <input value={form.code} onChange={(e) => set('code', e.target.value)} placeholder="CS301" className={inputCls} />
            </Field>
            <Field label="Teacher (optional)">
              <input value={form.teacher} onChange={(e) => set('teacher', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Attended">
              <input type="number" min={0} value={form.attended} onChange={(e) => set('attended', Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Total held">
              <input type="number" min={0} value={form.total} onChange={(e) => set('total', Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Target %">
              <input type="number" min={1} max={100} value={form.target} onChange={(e) => set('target', Number(e.target.value))} className={inputCls} />
            </Field>
          </div>
          {form.total < form.attended && <p className="text-xs text-red-500">Attended can't be more than total held.</p>}
          <Field label="Class days">
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    set('days', form.days.includes(i) ? form.days.filter((x) => x !== i) : [...form.days, i].sort())
                  }
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    form.days.includes(i) ? 'bg-violet-700 text-white' : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Time (optional)">
              <input type="time" value={form.time} onChange={(e) => set('time', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Colour">
              <div className="flex gap-1.5 pt-1">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set('color', c)}
                    className={`h-6 w-6 rounded-full ${form.color === c ? 'ring-2 ring-neutral-900 ring-offset-2' : ''}`}
                    style={{ background: c }}
                    aria-label={c}
                  />
                ))}
              </div>
            </Field>
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          {onDelete && (
            <button
              onClick={() => confirm(`Delete ${form.name}?`) && onDelete()}
              className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"
            >
              Delete
            </button>
          )}
          <button onClick={onClose} className="flex-1 rounded-xl bg-neutral-100 py-2.5 text-sm font-semibold">
            Cancel
          </button>
          <button
            disabled={!valid}
            onClick={() => onSave({ ...form, name: form.name.trim() })}
            className="flex-1 rounded-xl bg-violet-700 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

const inputCls =
  'w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-violet-500'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-neutral-500">{label}</span>
      {children}
    </label>
  )
}

function Settings({
  defaultTarget,
  setDefaultTarget,
  subjects,
  setSubjects,
  log,
  setLog,
}: {
  defaultTarget: number
  setDefaultTarget: (n: number) => void
  subjects: Subject[]
  setSubjects: (s: Subject[]) => void
  log: LogEntry[]
  setLog: (l: LogEntry[]) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  function exportData() {
    const blob = new Blob([JSON.stringify({ subjects, log, defaultTarget }, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'bunkmate-backup.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text())
      if (Array.isArray(data.subjects)) setSubjects(data.subjects)
      if (Array.isArray(data.log)) setLog(data.log)
      if (typeof data.defaultTarget === 'number') setDefaultTarget(data.defaultTarget)
      alert('Backup imported.')
    } catch {
      alert("That file doesn't look like a BUNKMATE backup.")
    }
  }

  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="font-bold">Default target</h3>
        <p className="text-sm text-neutral-500">Used for new subjects. Most colleges want 75%.</p>
        <div className="mt-3 flex gap-2">
          {[60, 70, 75, 80, 85, 90].map((t) => (
            <button
              key={t}
              onClick={() => setDefaultTarget(t)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                defaultTarget === t ? 'bg-violet-700 text-white' : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {t}%
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="font-bold">Your data</h3>
        <p className="text-sm text-neutral-500">
          Everything lives in this browser's local storage. No account, no server. Export a backup before switching
          phones.
        </p>
        <div className="mt-3 flex gap-2">
          <button onClick={exportData} className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white">
            Export backup
          </button>
          <button onClick={() => fileRef.current?.click()} className="rounded-xl bg-neutral-100 px-4 py-2 text-sm font-semibold">
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])}
          />
        </div>
      </div>
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="font-bold text-red-600">Reset everything</h3>
        <p className="text-sm text-neutral-500">New semester, clean slate. This deletes all subjects and history.</p>
        <button
          onClick={() => {
            if (confirm('Delete all subjects and history?')) {
              setSubjects([])
              setLog([])
            }
          }}
          className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
