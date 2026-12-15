import { useState } from 'react'
import { IconPrinter, IconSearch, IconWallet } from './Icons'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function formatCurrency(val) {
  const num = Number(val ?? 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isNaN(num) ? 0 : num)
}

export default function PayrollTab({
  api,
  transportMode,
  globalEmpId,
  activeEmployee,
  notify,
}) {
  const now = new Date()

  // Left Card: Salary Structure Lookup + Create
  const [viewEmpOverride, setViewEmpOverride] = useState(null)
  const viewEmpId = viewEmpOverride !== null ? viewEmpOverride : globalEmpId
  const [loadedStructure, setLoadedStructure] = useState(null)
  const [loadingStructure, setLoadingStructure] = useState(false)

  const [newStructEmpOverride, setNewStructEmpOverride] = useState(null)
  const newStructEmpId = newStructEmpOverride !== null ? newStructEmpOverride : globalEmpId
  const [structureForm, setStructureForm] = useState({
    basicSalary: '40000',
    hra: '15000',
    otherAllowance: '5000',
    pf: '1800',
    esi: '750',
  })
  const [savingStructure, setSavingStructure] = useState(false)

  // Right Card: Run Monthly Payroll
  const [calcMode, setCalcMode] = useState('feign') // 'feign' | 'manual'
  const [runEmpOverride, setRunEmpOverride] = useState(null)
  const runEmpId = runEmpOverride !== null ? runEmpOverride : globalEmpId
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [totalWorkingDays, setTotalWorkingDays] = useState('22')
  const [presentDays, setPresentDays] = useState('20')
  const [calculating, setCalculating] = useState(false)
  const [latestPayroll, setLatestPayroll] = useState(null)

  // Payroll History & Payslip Modal
  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [selectedPayslip, setSelectedPayslip] = useState(null)

  function updateStructureField(field, value) {
    setStructureForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleFetchStructure(e) {
    if (e) e.preventDefault()
    if (!viewEmpId) {
      notify('error', 'Please enter an Employee ID.')
      return
    }
    setLoadingStructure(true)
    try {
      const data = await api.getSalaryStructure(viewEmpId, transportMode)
      setLoadedStructure(data)
      notify('success', `Loaded salary structure for #${viewEmpId}.`)
    } catch (err) {
      setLoadedStructure(null)
      notify('error', err.message || 'Salary structure not found for this employee.')
    } finally {
      setLoadingStructure(false)
    }
  }

  async function handleSaveStructure(e) {
    e.preventDefault()
    if (!newStructEmpId) {
      notify('error', 'Please enter an Employee ID.')
      return
    }
    setSavingStructure(true)
    try {
      const saved = await api.addSalaryStructure(
        {
          employeeId: Number(newStructEmpId),
          ...structureForm,
        },
        transportMode
      )
      setLoadedStructure(saved)
      setViewEmpOverride(String(newStructEmpId))
      notify('success', `Salary structure saved for #${newStructEmpId}.`)
    } catch (err) {
      notify('error', err.message || 'Could not save salary structure (one may already exist).')
    } finally {
      setSavingStructure(false)
    }
  }

  async function handleFetchHistory(targetId = runEmpId) {
    if (!targetId) return
    setLoadingHistory(true)
    try {
      const list = await api.getPayrollHistory(targetId, transportMode)
      setHistory(Array.isArray(list) ? list : [])
    } catch (err) {
      notify('error', err.message || 'Failed to load payroll history.')
    } finally {
      setLoadingHistory(false)
    }
  }

  async function handleCalculatePayroll(e) {
    e.preventDefault()
    if (!runEmpId) {
      notify('error', 'Please enter an Employee ID.')
      return
    }
    setCalculating(true)
    try {
      let payroll
      if (calcMode === 'feign') {
        payroll = await api.calculatePayrollFromAttendance(
          {
            empId: Number(runEmpId),
            month: Number(month),
            year: Number(year),
            totalWorkingDays: Number(totalWorkingDays),
          },
          transportMode
        )
      } else {
        payroll = await api.calculatePayrollManual(
          {
            employeeId: Number(runEmpId),
            month: Number(month),
            year: Number(year),
            totalWorkingDays: Number(totalWorkingDays),
            presentDays: Number(presentDays),
          },
          transportMode
        )
      }
      setLatestPayroll(payroll)
      notify('success', `Calculated ${MONTHS[(payroll.month || month) - 1]} ${payroll.year} payroll.`)
      handleFetchHistory(runEmpId)
    } catch (err) {
      notify(
        'error',
        err.message ||
          'Payroll calculation failed. Ensure a salary structure exists and this month is not already calculated.'
      )
    } finally {
      setCalculating(false)
    }
  }

  return (
    <div className="payroll-stack">
      <div className="two-col-grid">
        {/* Left Card: Salary Structure */}
        <section className="panel-card">
          <div className="panel-header-row">
            <div>
              <h3>Salary Structure</h3>
              <p>View or set up an employee&apos;s compensation</p>
            </div>
            <div className="card-badge">
              <IconWallet size={18} />
            </div>
          </div>

          <form onSubmit={handleFetchStructure} className="search-row">
            <input
              type="number"
              min="1"
              placeholder="Employee ID"
              value={viewEmpId}
              onChange={(e) => setViewEmpOverride(e.target.value)}
            />
            <button type="submit" className="btn-outline" disabled={loadingStructure}>
              <IconSearch size={15} />
              <span>{loadingStructure ? 'Loading...' : 'View'}</span>
            </button>
          </form>

          {loadedStructure ? (
            <div className="stat-grid-3">
              <div className="stat-tile">
                <span className="stat-label">EMPLOYEE ID</span>
                <strong className="stat-val mono-num">#{loadedStructure.employeeId}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">BASIC SALARY</span>
                <strong className="stat-val mono-num">{formatCurrency(loadedStructure.basicSalary)}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">HRA</span>
                <strong className="stat-val mono-num">{formatCurrency(loadedStructure.hra)}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">ALLOWANCE</span>
                <strong className="stat-val mono-num">{formatCurrency(loadedStructure.otherAllowance)}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">PF</span>
                <strong className="stat-val mono-num">{formatCurrency(loadedStructure.pf)}</strong>
              </div>
              <div className="stat-tile">
                <span className="stat-label">ESI</span>
                <strong className="stat-val mono-num">{formatCurrency(loadedStructure.esi)}</strong>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              Enter an Employee ID and click <strong>View</strong> to inspect their salary structure.
            </div>
          )}

          <div className="sub-section">
            <h4 className="sub-heading">New Salary Structure</h4>
            <form onSubmit={handleSaveStructure} className="form-grid-2">
              <div className="field">
                <label htmlFor="ns-emp">Employee ID *</label>
                <input
                  id="ns-emp"
                  type="number"
                  min="1"
                  placeholder="106"
                  value={newStructEmpId}
                  onChange={(e) => setNewStructEmpOverride(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ns-basic">Basic Salary *</label>
                <input
                  id="ns-basic"
                  type="number"
                  min="0"
                  step="0.01"
                  value={structureForm.basicSalary}
                  onChange={(e) => updateStructureField('basicSalary', e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ns-hra">HRA</label>
                <input
                  id="ns-hra"
                  type="number"
                  min="0"
                  step="0.01"
                  value={structureForm.hra}
                  onChange={(e) => updateStructureField('hra', e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ns-allow">Other Allowance</label>
                <input
                  id="ns-allow"
                  type="number"
                  min="0"
                  step="0.01"
                  value={structureForm.otherAllowance}
                  onChange={(e) => updateStructureField('otherAllowance', e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ns-pf">PF</label>
                <input
                  id="ns-pf"
                  type="number"
                  min="0"
                  step="0.01"
                  value={structureForm.pf}
                  onChange={(e) => updateStructureField('pf', e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ns-esi">ESI</label>
                <input
                  id="ns-esi"
                  type="number"
                  min="0"
                  step="0.01"
                  value={structureForm.esi}
                  onChange={(e) => updateStructureField('esi', e.target.value)}
                  required
                />
              </div>

              <div className="full-span">
                <button type="submit" className="btn-primary-full" disabled={savingStructure}>
                  <span>{savingStructure ? 'Saving Structure...' : 'Save Salary Structure'}</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Right Card: Run Monthly Payroll */}
        <section className="panel-card accent-amber">
          <div className="panel-header-row">
            <div>
              <h3>Run Monthly Payroll</h3>
              <p>Calculate monthly salary and generate a payslip</p>
            </div>
            <div className="card-badge">
              <IconPrinter size={18} />
            </div>
          </div>

          <div className="pill-toggle">
            <button
              type="button"
              className={calcMode === 'feign' ? 'is-active' : ''}
              onClick={() => setCalcMode('feign')}
            >
              Use Attendance Records
            </button>
            <button
              type="button"
              className={calcMode === 'manual' ? 'is-active' : ''}
              onClick={() => setCalcMode('manual')}
            >
              Enter Present Days
            </button>
          </div>

          <form onSubmit={handleCalculatePayroll} className="form-grid-2">
            <div className="field">
              <label htmlFor="run-emp">Employee ID *</label>
              <input
                id="run-emp"
                type="number"
                min="1"
                placeholder="106"
                value={runEmpId}
                onChange={(e) => setRunEmpOverride(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="run-month">Month</label>
              <select
                id="run-month"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {MONTHS.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="run-year">Year</label>
              <input
                id="run-year"
                type="number"
                min="2000"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="run-twd">Working Days *</label>
              <input
                id="run-twd"
                type="number"
                min="1"
                max="31"
                value={totalWorkingDays}
                onChange={(e) => setTotalWorkingDays(e.target.value)}
                required
              />
            </div>

            {calcMode === 'manual' && (
              <div className="field full-span">
                <label htmlFor="run-present">Present Days *</label>
                <input
                  id="run-present"
                  type="number"
                  min="0"
                  max="31"
                  value={presentDays}
                  onChange={(e) => setPresentDays(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="full-span">
              <button type="submit" className="btn-primary-full btn-amber-full" disabled={calculating}>
                <IconWallet size={16} />
                <span>{calculating ? 'Calculating Salary...' : 'Calculate Salary'}</span>
              </button>
            </div>
          </form>

          {latestPayroll && (
            <div className="payroll-hero-card">
              <div className="payroll-hero-top">
                <h4>
                  {MONTHS[(latestPayroll.month || 1) - 1]} {latestPayroll.year} Summary
                </h4>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => setSelectedPayslip(latestPayroll)}
                >
                  <IconPrinter size={14} />
                  <span>View Payslip</span>
                </button>
              </div>

              <div className="payroll-hero-figures">
                <div className="hero-figure">
                  <span>Attendance</span>
                  <strong>
                    {latestPayroll.presentDays}/{latestPayroll.totalWorkingDays}d
                  </strong>
                </div>
                <div className="hero-figure">
                  <span>Gross Salary</span>
                  <strong>{formatCurrency(latestPayroll.grossSalary)}</strong>
                </div>
                <div className="hero-figure hero-figure-net">
                  <span>Net Salary</span>
                  <strong>{formatCurrency(latestPayroll.netSalary)}</strong>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Payroll History Card */}
      <section className="panel-card">
        <div className="history-header">
          <div className="panel-header-row" style={{ marginBottom: 0 }}>
            <div>
              <h3>Payroll History</h3>
              <p>Previously calculated monthly payslips for Employee #{runEmpId || '—'}</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => handleFetchHistory(runEmpId)}
            disabled={loadingHistory || !runEmpId}
          >
            <IconSearch size={14} />
            <span>{loadingHistory ? 'Loading...' : 'Load History'}</span>
          </button>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            Click <strong>Load History</strong> or run a payroll calculation to view payslip records.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Attendance</th>
                  <th>Gross Salary</th>
                  <th>Absent Deduction</th>
                  <th>PF + ESI</th>
                  <th>Net Salary</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>
                        {MONTHS[(item.month || 1) - 1]} {item.year}
                      </strong>
                    </td>
                    <td className="mono-num">
                      {item.presentDays} / {item.totalWorkingDays} days
                    </td>
                    <td className="mono-num">{formatCurrency(item.grossSalary)}</td>
                    <td className="mono-num text-danger">-{formatCurrency(item.absentDeduction)}</td>
                    <td className="mono-num">{formatCurrency(Number(item.pf || 0) + Number(item.esi || 0))}</td>
                    <td className="mono-num stat-green">
                      <strong>{formatCurrency(item.netSalary)}</strong>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        onClick={() => setSelectedPayslip(item)}
                      >
                        <IconPrinter size={13} />
                        <span>Payslip</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Printable Payslip Modal */}
      {selectedPayslip && (
        <div className="modal-backdrop" onClick={() => setSelectedPayslip(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="payslip-sheet">
              <div className="payslip-sheet-header">
                <div>
                  <span className="stat-label">PAYSLIP</span>
                  <h3>
                    {MONTHS[(selectedPayslip.month || 1) - 1]} {selectedPayslip.year}
                  </h3>
                </div>
                <span className="slip-badge">#{selectedPayslip.id}</span>
              </div>

              <div className="stat-grid-2" style={{ marginTop: 16 }}>
                <div className="stat-tile">
                  <span className="stat-label">EMPLOYEE ID</span>
                  <strong className="stat-val mono-num">#{selectedPayslip.employeeId}</strong>
                </div>
                <div className="stat-tile">
                  <span className="stat-label">EMPLOYEE NAME</span>
                  <strong className="stat-val">
                    {activeEmployee?.empId === selectedPayslip.employeeId ? activeEmployee.empName : '—'}
                  </strong>
                </div>
                <div className="stat-tile">
                  <span className="stat-label">PRESENT DAYS</span>
                  <strong className="stat-val mono-num">
                    {selectedPayslip.presentDays} / {selectedPayslip.totalWorkingDays}
                  </strong>
                </div>
                <div className="stat-tile">
                  <span className="stat-label">ABSENT DAYS</span>
                  <strong className="stat-val mono-num">{selectedPayslip.absentDays} days</strong>
                </div>
              </div>

              <div className="payslip-breakdown">
                <div className="breakdown-row">
                  <span>Gross Salary</span>
                  <strong className="mono-num">{formatCurrency(selectedPayslip.grossSalary)}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Absent Deduction</span>
                  <span className="mono-num text-danger">-{formatCurrency(selectedPayslip.absentDeduction)}</span>
                </div>
                <div className="breakdown-row">
                  <span>PF</span>
                  <span className="mono-num text-danger">-{formatCurrency(selectedPayslip.pf)}</span>
                </div>
                <div className="breakdown-row">
                  <span>ESI</span>
                  <span className="mono-num text-danger">-{formatCurrency(selectedPayslip.esi)}</span>
                </div>
                <div className="breakdown-row breakdown-total">
                  <span>Net Payable Salary</span>
                  <span className="mono-num stat-green">{formatCurrency(selectedPayslip.netSalary)}</span>
                </div>
              </div>
            </div>

            <div className="modal-actions no-print">
              <button type="button" className="btn-outline" onClick={() => window.print()}>
                <IconPrinter size={15} />
                <span>Print Payslip</span>
              </button>
              <button type="button" className="btn-primary" onClick={() => setSelectedPayslip(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
