/**
 * HRMS Microservices API Client
 * Routes requests through Vite proxy -> hrmsapigateway (:8080) by default
 * so browser requests avoid CORS issues without modifying backend projects.
 */

export const TRANSPORT_MODES = {
  GATEWAY_PROXY: 'gateway-proxy',
  GATEWAY_DIRECT: 'gateway-direct',
  DIRECT_SERVICES: 'direct-services',
}

let requestLogger = null

export function setApiLogger(loggerFn) {
  requestLogger = loggerFn
}

function resolveBaseUrl(service, mode) {
  if (mode === TRANSPORT_MODES.GATEWAY_DIRECT) {
    if (service === 'eureka') return 'http://localhost:8761'
    return 'http://localhost:8080'
  }
  if (mode === TRANSPORT_MODES.DIRECT_SERVICES) {
    if (service === 'attendance') return 'http://localhost:8081'
    if (service === 'payroll') return 'http://localhost:8082'
    if (service === 'eureka') return 'http://localhost:8761'
    return 'http://localhost:8080'
  }
  // Default: Vite dev proxy (same origin -> 8080 / 8761)
  return ''
}

function emitLog(entry) {
  if (typeof requestLogger === 'function') {
    requestLogger({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      ...entry,
    })
  }
}

async function request(path, { method = 'GET', body, headers = {}, service = 'attendance', mode = TRANSPORT_MODES.GATEWAY_PROXY } = {}) {
  const baseUrl = resolveBaseUrl(service, mode)
  const url = `${baseUrl}${path}`
  const startedAt = performance.now()

  const fetchOptions = {
    method,
    headers: {
      ...headers,
    },
  }

  if (body !== undefined) {
    fetchOptions.headers['Content-Type'] = 'application/json'
    fetchOptions.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url, fetchOptions)
  } catch (networkErr) {
    const duration = Math.round(performance.now() - startedAt)
    emitLog({
      method,
      path,
      service,
      status: 0,
      ok: false,
      duration,
      summary: networkErr.message || 'Network error (service unreachable)',
    })
    throw new Error(
      `Unable to reach ${service} via ${baseUrl || 'API Gateway proxy'}. Verify backend services are running.`,
      { cause: networkErr }
    )
  }

  const duration = Math.round(performance.now() - startedAt)
  const rawText = await response.text()
  let parsed = null
  if (rawText) {
    try {
      parsed = JSON.parse(rawText)
    } catch {
      parsed = rawText
    }
  }

  if (!response.ok) {
    const serverMsg =
      (parsed && typeof parsed === 'object' && (parsed.message || parsed.error)) ||
      (typeof parsed === 'string' && parsed) ||
      `HTTP ${response.status}`
    emitLog({
      method,
      path,
      service,
      status: response.status,
      ok: false,
      duration,
      summary: serverMsg,
    })
    const err = new Error(serverMsg)
    err.status = response.status
    err.payload = parsed
    throw err
  }

  emitLog({
    method,
    path,
    service,
    status: response.status,
    ok: true,
    duration,
    summary: typeof parsed === 'string' ? parsed.replace(/<[^>]+>/g, '').slice(0, 80) : 'OK',
  })

  return parsed
}

export const hrmsApi = {
  // Attendance / Employee Service (hrmsdatabase -> /v1/user/api/**)
  pingAttendanceService(mode) {
    return request('/v1/user/api/', { service: 'attendance', mode })
  },

  addEmployee(employee, mode) {
    return request('/v1/user/api/addemp', {
      method: 'POST',
      body: {
        empId: Number(employee.empId),
        empName: employee.empName.trim(),
        designation: employee.designation.trim(),
        stack: employee.stack.trim(),
        email: employee.email.trim(),
        password: employee.password,
      },
      service: 'attendance',
      mode,
    })
  },

  findEmployeeById(empId, mode) {
    return request(`/v1/user/api/findbyid/${encodeURIComponent(empId)}`, {
      service: 'attendance',
      mode,
    })
  },

  markAttendance(payload, mode) {
    return request('/v1/user/api/attendance/markattendance', {
      method: 'POST',
      body: {
        employee: { empId: Number(payload.empId) },
        attendancedate: payload.attendancedate,
        inTime: payload.inTime || null,
        outTime: payload.outTime || null,
        comment: payload.comment?.trim() || '',
      },
      service: 'attendance',
      mode,
    })
  },

  getMonthlyAttendance(empId, month, year, mode) {
    const params = new URLSearchParams({
      month: String(month),
      year: String(year),
    })
    return request(`/v1/user/api/attendance/employee/${encodeURIComponent(empId)}/monthly?${params}`, {
      service: 'attendance',
      mode,
    })
  },

  // Payroll Service (hrmsPayroll -> /api/payroll/**)
  addSalaryStructure(structure, mode) {
    return request('/api/payroll/structure', {
      method: 'POST',
      body: {
        employeeId: Number(structure.employeeId),
        basicSalary: Number(structure.basicSalary || 0),
        hra: Number(structure.hra || 0),
        otherAllowance: Number(structure.otherAllowance || 0),
        pf: Number(structure.pf || 0),
        esi: Number(structure.esi || 0),
      },
      service: 'payroll',
      mode,
    })
  },

  getSalaryStructure(employeeId, mode) {
    return request(`/api/payroll/structure/${encodeURIComponent(employeeId)}`, {
      service: 'payroll',
      mode,
    })
  },

  calculatePayrollManual({ employeeId, month, year, totalWorkingDays, presentDays }, mode) {
    const params = new URLSearchParams({
      employeeId: String(employeeId),
      month: String(month),
      year: String(year),
      totalWorkingDays: String(totalWorkingDays),
      presentDays: String(presentDays),
    })
    return request(`/api/payroll/calculate?${params}`, {
      method: 'POST',
      service: 'payroll',
      mode,
    })
  },

  calculatePayrollFromAttendance({ empId, month, year, totalWorkingDays }, mode) {
    const params = new URLSearchParams({
      empId: String(empId),
      month: String(month),
      year: String(year),
      totalWorkingDays: String(totalWorkingDays),
    })
    return request(`/api/payroll/calculate-from-attendance?${params}`, {
      method: 'POST',
      service: 'payroll',
      mode,
    })
  },

  getPayrollHistory(employeeId, mode) {
    return request(`/api/payroll/history/${encodeURIComponent(employeeId)}`, {
      service: 'payroll',
      mode,
    })
  },

  // Eureka Service Discovery (hrmseurekaserver :8761)
  fetchEurekaApplications(mode) {
    return request('/eureka/apps', {
      service: 'eureka',
      mode,
      headers: {
        Accept: 'application/json',
      },
    })
  },
}
