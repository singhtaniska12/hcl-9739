import { useState } from 'react'
import { IconCalendar, IconSearch } from './Icons'

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
]

function getTodayDateStr() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function normalizeDateTime(val) {
  if (!val) return null
  return val.length === 16 ? `${val}:00` : val
}

export default function AttendanceTab({
  api,
  transportMode,
  globalEmpId,
  notify,
}) {
  const now = new Date()

  // Left card state
  const [markEmpOverride, setMarkEmpOverride] = useState(null)
  const markEmpId = markEmpOverride !== null ? markEmpOverride : globalEmpId
  const [attendanceDate, setAttendanceDate] = useState(getTodayDateStr)
  const [inTime, setInTime] = useState(() => `${getTodayDateStr()}T09:30`)
  const [outTime, setOutTime] = useState(() => `${getTodayDateStr()}T18:30`)
  const [comment, setComment] = useState('Regular shift')
  const [marking, setMarking] = useState(false)

  // Right card state
  const [summaryEmpOverride, setSummaryEmpOverride] = useState(null)
  const summaryEmpId = summaryEmpOverride !== null ? summaryEmpOverride : globalEmpId
  const [queryMonth, setQueryMonth] = useState(now.getMonth() + 1)
  const [queryYear, setQueryYear] = useState(now.getFullYear())
  const [workingDays, setWorkingDays] = useState('22')
  const [querying, setQuerying] = useState(false)
  const [monthlyReport, setMonthlyReport] = useState(null)

  async function handleMarkAttendance(e) {
    e.preventDefault()
    if (!markEmpId) {
      notify('error', 'Please enter an Employee ID.')
      return
    }
    if (!attendanceDate) {
      notify('error', 'Attendance date is required.')
      return
    }

    setMarking(true)
    try {
      const payload = {
        empId: Number(markEmpId),
        attendancedate: attendanceDate,
        inTime: normalizeDateTime(inTime),
        outTime: normalizeDateTime(outTime),
        comment,
      }
      const message = await api.markAttendance(payload, transportMode)
      notify('success', typeof message === 'string' && message ? message : 'Attendance marked successfully!')
    } catch (err) {
      notify('error', err.message || 'Could not mark attendance. Verify the Employee ID exists.')
    } finally {
      setMarking(false)
    }
  }

  async function handleFetchMonthly(e) {
    if (e) e.preventDefault()
    if (!summaryEmpId) {
      notify('error', 'Please enter an Employee ID.')
      return
    }

    setQuerying(true)
    try {
      const report = await api.getMonthlyAttendance(summaryEmpId, queryMonth, queryYear, transportMode)
      setMonthlyReport(report)
    } catch (err) {
      setMonthlyReport(null)
      notify('error', err.message || 'Failed to fetch monthly attendance.')
    } finally {
      setQuerying(false)
    }
  }

  const monthLabel = MONTHS.find((m) => m.value === Number(monthlyReport?.month))?.label || ''
  const totalDaysNum = Math.max(1, Number(workingDays) || 22)
  const presentDaysNum = Number(monthlyReport?.presentDays ?? 0)
  const attendancePct = Math.min(100, Math.round((presentDaysNum / totalDaysNum) * 100))

  const radius = 34
  const circumference = 2 * Math.PI * radius
  const strokeOffset = circumference - (attendancePct / 100) * circumference

  return (
    <div className="two-col-grid">
      {/* Left Card: Mark Daily Attendance */}
      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h3>Mark Daily Attendance</h3>
            <p>Record check-in and check-out times</p>
          </div>
          <div className="card-badge">
            <IconCalendar size={18} />
          </div>
        </div>

        <form onSubmit={handleMarkAttendance} className="form-grid-2">
          <div className="field">
            <label htmlFor="att-emp-id">Employee ID *</label>
            <input
              id="att-emp-id"
              type="number"
              min="1"
              placeholder="e.g. 106"
              value={markEmpId}
              onChange={(e) => setMarkEmpOverride(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="att-date">Date *</label>
            <input
              id="att-date"
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="att-in">Check-In Time</label>
            <input
              id="att-in"
              type="datetime-local"
              value={inTime}
              onChange={(e) => setInTime(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="att-out">Check-Out Time</label>
            <input
              id="att-out"
              type="datetime-local"
              value={outTime}
              onChange={(e) => setOutTime(e.target.value)}
            />
          </div>

          <div className="field full-span">
            <label htmlFor="att-comment">Note</label>
            <input
              id="att-comment"
              type="text"
              placeholder="Regular shift"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="full-span">
            <button type="submit" className="btn-primary-full" disabled={marking}>
              <IconCalendar size={16} />
              <span>{marking ? 'Marking Attendance...' : 'Mark Attendance'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Card: Monthly Attendance Summary */}
      <section className="panel-card accent-amber">
        <div className="panel-header-row">
          <div>
            <h3>Monthly Attendance Summary</h3>
            <p>Check total present days for a month</p>
          </div>
          <div className="card-badge">
            <IconSearch size={18} />
          </div>
        </div>

        <form onSubmit={handleFetchMonthly} className="form-grid-2">
          <div className="field">
            <label htmlFor="q-emp">Employee ID *</label>
            <input
              id="q-emp"
              type="number"
              min="1"
              placeholder="106"
              value={summaryEmpId}
              onChange={(e) => setSummaryEmpOverride(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="q-month">Month</label>
            <select
              id="q-month"
              value={queryMonth}
              onChange={(e) => setQueryMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="q-year">Year</label>
            <input
              id="q-year"
              type="number"
              min="2000"
              max="2100"
              value={queryYear}
              onChange={(e) => setQueryYear(Number(e.target.value))}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="q-working">Working Days</label>
            <input
              id="q-working"
              type="number"
              min="1"
              max="31"
              value={workingDays}
              onChange={(e) => setWorkingDays(e.target.value)}
              required
            />
          </div>

          <div className="full-span">
            <button type="submit" className="btn-primary-full btn-amber-full" disabled={querying}>
              <IconSearch size={16} />
              <span>{querying ? 'Loading Summary...' : 'View Summary'}</span>
            </button>
          </div>
        </form>

        {monthlyReport ? (
          <div className="attendance-hero-tile">
            <div className="ring-wrap">
              <svg width="84" height="84" viewBox="0 0 84 84">
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  fill="none"
                  stroke="#d9e5e2"
                  strokeWidth="7"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 42 42)"
                />
              </svg>
              <div className="ring-center">
                <strong>{attendancePct}%</strong>
                <span>{presentDaysNum}/{totalDaysNum}d</span>
              </div>
            </div>

            <div className="attendance-meta-grid">
              <div>
                <span className="stat-label">EMPLOYEE</span>
                <strong>
                  {monthlyReport.empName} (#{monthlyReport.empId})
                </strong>
              </div>
              <div>
                <span className="stat-label">DESIGNATION</span>
                <strong>{monthlyReport.designation || '—'}</strong>
              </div>
              <div>
                <span className="stat-label">MONTH</span>
                <strong>
                  {monthLabel} {monthlyReport.year}
                </strong>
              </div>
              <div>
                <span className="stat-label">PRESENT DAYS</span>
                <strong className="stat-teal">{presentDaysNum} days</strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            Select an Employee ID, month, and year, then click <strong>View Summary</strong>.
          </div>
        )}
      </section>
    </div>
  )
}
