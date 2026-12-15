import { useCallback, useEffect, useState } from 'react'
import './App.css'
import AttendanceTab from './components/AttendanceTab'
import EmployeesTab from './components/EmployeesTab'
import { IconCalendar, IconUsers, IconWallet } from './components/Icons'
import PayrollTab from './components/PayrollTab'
import { hrmsApi, TRANSPORT_MODES } from './services/hrmsApi'

const NAV_ITEMS = [
  {
    id: 'employees',
    label: 'Employees',
    title: 'Employee Directory & Onboarding',
    subtitle: 'Register new team members and inspect profiles',
    icon: IconUsers,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    title: 'Attendance Tracker',
    subtitle: 'Record daily check-in/out logs and review monthly presence',
    icon: IconCalendar,
  },
  {
    id: 'payroll',
    label: 'Payroll',
    title: 'Payroll & Compensation',
    subtitle: 'Configure salary components, compute pay, and export payslips',
    icon: IconWallet,
  },
]

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('attendance')
  const [globalEmpId, setGlobalEmpId] = useState(
    () => localStorage.getItem('hrms_global_emp_id') || ''
  )
  const [activeEmployee, setActiveEmployee] = useState(() =>
    loadStoredJson('hrms_active_employee', null)
  )
  const [recentEmployees, setRecentEmployees] = useState(() =>
    loadStoredJson('hrms_recent_employees', [])
  )
  const [toast, setToast] = useState(null)

  const transportMode = TRANSPORT_MODES.GATEWAY_PROXY

  const notify = useCallback((type, message) => {
    setToast({ id: Date.now(), type, message })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    localStorage.setItem('hrms_global_emp_id', globalEmpId)
  }, [globalEmpId])

  const selectEmployee = useCallback((emp) => {
    setActiveEmployee(emp)
    localStorage.setItem('hrms_active_employee', JSON.stringify(emp))
    if (emp?.empId !== undefined) {
      setGlobalEmpId(String(emp.empId))
    }
    setRecentEmployees((prev) => {
      const next = [emp, ...prev.filter((item) => item.empId !== emp.empId)].slice(0, 8)
      localStorage.setItem('hrms_recent_employees', JSON.stringify(next))
      return next
    })
  }, [])

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0]

  return (
    <div className="app-shell">
      <header className="top-navbar no-print">
        <div className="brand">
          <div className="brand-icon">
            <IconUsers size={19} />
          </div>
          <div>
            <h1>WorkforceHub</h1>
            <span>HRMS &amp; Payroll Suite</span>
          </div>
        </div>

        <nav className="top-nav-tabs" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="emp-id-pill">
          <label htmlFor="global-emp-id">Employee ID</label>
          <input
            id="global-emp-id"
            type="number"
            min="1"
            placeholder="106"
            value={globalEmpId}
            onChange={(e) => setGlobalEmpId(e.target.value)}
          />
        </div>
      </header>

      <div className="sub-header-bar no-print">
        <div className="sub-header-inner">
          <div>
            <h2 className="page-title">{currentNav.title}</h2>
            <p className="page-subtitle">{currentNav.subtitle}</p>
          </div>

          {activeEmployee && (
            <div className="active-context-chip">
              <span className="context-dot" />
              <span>
                {activeEmployee.empName} (#{activeEmployee.empId})
                {activeEmployee.designation ? ` · ${activeEmployee.designation}` : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      <main className="content-area">
        {activeTab === 'employees' && (
          <EmployeesTab
            api={hrmsApi}
            transportMode={transportMode}
            globalEmpId={globalEmpId}
            activeEmployee={activeEmployee}
            recentEmployees={recentEmployees}
            onSelectEmployee={selectEmployee}
            onEmployeeCreated={selectEmployee}
            onNavigate={setActiveTab}
            notify={notify}
          />
        )}

        {activeTab === 'attendance' && (
          <AttendanceTab
            key={globalEmpId || 'empty'}
            api={hrmsApi}
            transportMode={transportMode}
            globalEmpId={globalEmpId}
            notify={notify}
          />
        )}

        {activeTab === 'payroll' && (
          <PayrollTab
            key={globalEmpId || 'empty'}
            api={hrmsApi}
            transportMode={transportMode}
            globalEmpId={globalEmpId}
            activeEmployee={activeEmployee}
            notify={notify}
          />
        )}
      </main>

      {toast && (
        <div className={`toast toast-${toast.type} no-print`} role="status">
          <span>{toast.message}</span>
          <button type="button" className="toast-close" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  )
}
