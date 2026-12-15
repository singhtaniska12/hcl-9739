import { useState } from 'react'
import { IconSearch, IconUsers } from './Icons'

const STACK_OPTIONS = [
  'Java Full Stack',
  'Spring Boot Microservices',
  'MERN Stack',
  'Python Full Stack',
  '.NET Full Stack',
  'DevOps / Cloud',
  'Data Engineering',
]

export default function EmployeesTab({
  api,
  transportMode,
  globalEmpId,
  activeEmployee,
  recentEmployees,
  onSelectEmployee,
  onEmployeeCreated,
  onNavigate,
  notify,
}) {
  const [form, setForm] = useState({
    empId: '',
    empName: '',
    designation: '',
    stack: 'Java Full Stack',
    email: '',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const [lookupOverride, setLookupOverride] = useState(null)
  const lookupId = lookupOverride !== null ? lookupOverride : globalEmpId
  const [searching, setSearching] = useState(false)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleCreateEmployee(e) {
    e.preventDefault()
    if (!form.empId || Number(form.empId) <= 0) {
      notify('error', 'Please enter a valid positive Employee ID.')
      return
    }

    setSubmitting(true)
    try {
      const result = await api.addEmployee(form, transportMode)
      const createdEmp = {
        empId: Number(form.empId),
        empName: form.empName.trim(),
        designation: form.designation.trim(),
        stack: form.stack.trim(),
        email: form.email.trim(),
      }
      onEmployeeCreated(createdEmp)
      setLookupOverride(String(createdEmp.empId))
      notify('success', typeof result === 'string' && result ? result : `Employee #${createdEmp.empId} added successfully.`)
      setForm({
        empId: '',
        empName: '',
        designation: '',
        stack: 'Java Full Stack',
        email: '',
        password: '',
      })
    } catch (err) {
      notify('error', err.message || 'Failed to register employee.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLookup(e) {
    if (e) e.preventDefault()
    if (!String(lookupId).trim()) {
      notify('error', 'Enter an Employee ID to search.')
      return
    }

    setSearching(true)
    try {
      const emp = await api.findEmployeeById(String(lookupId).trim(), transportMode)
      if (!emp || !emp.empId) {
        notify('warning', `No employee found with ID #${String(lookupId).trim()}.`)
        return
      }
      onSelectEmployee(emp)
      notify('success', `Loaded ${emp.empName} (#${emp.empId}).`)
    } catch (err) {
      notify('error', err.message || 'Failed to look up employee.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="two-col-grid">
      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h3>Register Employee</h3>
            <p>Add a new employee profile to the organization</p>
          </div>
          <div className="card-badge">
            <IconUsers size={18} />
          </div>
        </div>

        <form onSubmit={handleCreateEmployee} className="form-grid-2">
          <div className="field">
            <label htmlFor="emp-id">Employee ID *</label>
            <input
              id="emp-id"
              type="number"
              min="1"
              placeholder="e.g. 106"
              value={form.empId}
              onChange={(e) => updateField('empId', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="emp-name">Full Name *</label>
            <input
              id="emp-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={form.empName}
              onChange={(e) => updateField('empName', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="emp-email">Email Address *</label>
            <input
              id="emp-email"
              type="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="emp-designation">Designation *</label>
            <input
              id="emp-designation"
              type="text"
              placeholder="e.g. SE"
              value={form.designation}
              onChange={(e) => updateField('designation', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="emp-stack">Technology Stack *</label>
            <select
              id="emp-stack"
              value={form.stack}
              onChange={(e) => updateField('stack', e.target.value)}
              required
            >
              {STACK_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="emp-password">Password *</label>
            <input
              id="emp-password"
              type="password"
              placeholder="Minimum 6 characters"
              minLength={6}
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              required
            />
          </div>

          <div className="full-span">
            <button type="submit" className="btn-primary-full" disabled={submitting}>
              <IconUsers size={16} />
              <span>{submitting ? 'Registering Employee...' : 'Add Employee'}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="panel-card accent-amber">
        <div className="panel-header-row">
          <div>
            <h3>Employee Profile</h3>
            <p>Look up employee details by ID or pick from recent records</p>
          </div>
          <div className="card-badge">
            <IconSearch size={18} />
          </div>
        </div>

        <form onSubmit={handleLookup} className="search-row">
          <input
            type="number"
            min="1"
            placeholder="Enter Employee ID"
            value={lookupId}
            onChange={(e) => setLookupOverride(e.target.value)}
          />
          <button type="submit" className="btn-outline" disabled={searching}>
            <IconSearch size={15} />
            <span>{searching ? 'Loading...' : 'View'}</span>
          </button>
        </form>

        {activeEmployee ? (
          <>
            <div className="stat-grid-2">
              <div className="stat-tile">
                <span className="stat-label">EMPLOYEE ID</span>
                <strong className="stat-val mono-num">#{activeEmployee.empId}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">FULL NAME</span>
                <strong className="stat-val">{activeEmployee.empName}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">DESIGNATION</span>
                <strong className="stat-val">{activeEmployee.designation || '—'}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">TECH STACK</span>
                <strong className="stat-val">{activeEmployee.stack || '—'}</strong>
              </div>
              <div className="stat-tile full-span">
                <span className="stat-label">EMAIL ADDRESS</span>
                <strong className="stat-val">{activeEmployee.email || '—'}</strong>
              </div>
            </div>

            <div className="quick-jump-row">
              <button type="button" className="btn-outline btn-sm" onClick={() => onNavigate('attendance')}>
                Open Attendance →
              </button>
              <button type="button" className="btn-outline btn-sm" onClick={() => onNavigate('payroll')}>
                Open Payroll →
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            Enter an Employee ID and click <strong>View</strong> to load profile details.
          </div>
        )}

        {recentEmployees.length > 0 && (
          <div className="recent-section">
            <span className="section-caption">Recent Employees</span>
            <div className="recent-chips">
              {recentEmployees.map((emp) => {
                const isSelected = activeEmployee?.empId === emp.empId
                return (
                  <button
                    key={emp.empId}
                    type="button"
                    className={`recent-chip ${isSelected ? 'is-active' : ''}`}
                    onClick={() => {
                      setLookupOverride(String(emp.empId))
                      onSelectEmployee(emp)
                    }}
                  >
                    <span>{emp.empName}</span>
                    <span className="chip-id">#{emp.empId}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
