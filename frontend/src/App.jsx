import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AreaChart, BriefcaseBusiness, Building2, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, FileText, LayoutDashboard, LogOut, Menu, Plus, Search, SlidersHorizontal, Sparkles, X, Eye, Pencil, Trash2, MapPin, ExternalLink, ArrowUpRight, CircleCheck, CircleDot, Send, Trophy, XCircle, EyeOff, LockKeyhole, Mail, UserRound, ChartNoAxesCombined } from 'lucide-react'
const DashboardChart = lazy(() => import('./DashboardChart.jsx'))
import { STATUSES, STATUS_COLORS } from './constants.js'
import { authService } from './services/authService.js'
import { applicationService } from './services/applicationService.js'
import { dashboardService } from './services/dashboardService.js'

const AuthContext = createContext(null)
const useAuth = () => useContext(AuthContext)
const dateLabel = (value) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
function localDateValue() { const date = new Date(); const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 10) }
function isValidDateValue(value) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const [year, month, day] = value.split('-').map(Number); const date = new Date(year, month - 1, day); return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day }
const statusIcons = [CircleDot, Eye, Send, ArrowUpRight, Trophy, XCircle]

function Brand({ compact = false }) {
  return <div className="brand"><span className="brand-mark"><BriefcaseBusiness size={19} strokeWidth={2.2} /></span>{!compact && <span className="brand-name">career<span>track</span></span>}</div>
}
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    authService.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true))
  }, [])
  const value = useMemo(() => ({ user, setUser, ready }), [user, ready])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
function Guard({ children, publicOnly = false }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="boot-screen"><Brand /><span className="loader" /></div>
  if (publicOnly && user) return <Navigate to="/dashboard" replace />
  if (!publicOnly && !user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
  email: location.state?.registeredEmail || '',
  password: '',
  })
  const [notice] = useState(location.state?.registrationSuccess ? 'Account created. You can now sign in with your new credentials.' : '')
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  const { setUser } = useAuth()
  async function submit(event) { event.preventDefault(); setError(''); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.'); if (!form.password) return setError('Enter your password.'); setBusy(true); try { setUser(await authService.login(form)); navigate(location.state?.from || '/dashboard', { replace: true }) } catch (e) { setError(e.message) } finally { setBusy(false) } }
  return <AuthShell><div className="auth-heading"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>Welcome back</h1><p>Keep your job search organized and moving forward.</p></div>{notice && <div className="form-success" role="status">{notice}</div>}<form onSubmit={submit} className="auth-form"><label>Email address<div className="input-wrap"><Mail size={17}/><input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></label><label>Password<div className="input-wrap"><LockKeyhole size={17}/><input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/><button className="input-action" type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button primary full" disabled={busy}>{busy ? <><span className="loader small"/> Signing in…</> : <>Sign in <ChevronRight size={17}/></>}</button></form><div className="auth-switch">New to CareerTrack? <Link to="/register">Create an account</Link></div></AuthShell>}
function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' }); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); setError(''); if (!form.name.trim()) return setError('Please enter your full name.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.'); if (form.password.length < 8) return setError('Your password must be at least 8 characters.'); setBusy(true); try { await authService.register(form); navigate('/login', { replace: true, state: { registrationSuccess: true, registeredEmail: form.email } }) } catch (err) { setError(err.message) } finally { setBusy(false) } }
return <AuthShell><div className="auth-heading"><span className="eyebrow">A LITTLE MORE ORGANIZED</span><h1>Create your account</h1><p>Make space for what’s next in your career.</p></div><form onSubmit={submit} className="auth-form"><label>Full name<div className="input-wrap"><UserRound size={17}/><input autoComplete="name" placeholder="Alex Morgan" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></div></label><label>Email address<div className="input-wrap"><Mail size={17}/><input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/></div></label><label>Password<div className="input-wrap"><LockKeyhole size={17}/><input type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/><button className="input-action" type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div><span className="field-hint">Use 8 or more characters.</span></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button primary full" disabled={busy}>{busy ? 'Creating account…' : <>Create account <ChevronRight size={17}/></>}</button></form><div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div></AuthShell>}
function AuthShell({ children }) { return <main className="auth-page"><section className="auth-panel"><Link to="/login" className="auth-brand"><Brand/></Link>{children}</section><aside className="auth-aside"><div className="aside-orbit orbit-one"/><div className="aside-orbit orbit-two"/><div className="aside-content"><span className="aside-kicker"><span className="live-dot"/> YOUR SEARCH, IN FOCUS</span><h2>Make every<br/>next step <em>count.</em></h2><p>A little clarity goes a long way. Keep your applications in one place and put your energy where it matters.</p><div className="aside-preview"><div className="preview-top"><span>YOUR SEARCH, ORGANIZED</span><span className="preview-date">ONE PLACE</span></div><div className="preview-bars feature-list"><div><span>Applications</span><strong>Tracked</strong></div><div><span>Interview notes</span><strong>Saved</strong></div><div><span>Next steps</span><strong>Clear</strong></div></div><div className="preview-foot"><span><span className="live-dot"/> Your progress, at a glance</span><ArrowUpRight size={15}/></div></div></div><div className="aside-bottom"><Brand compact/><span>BUILT FOR THE IN-BETWEEN</span></div></aside></main> }
function AppLayout({ children, title, active }) {
  const { user, setUser } = useAuth(); const navigate = useNavigate(); const [menuOpen, setMenuOpen] = useState(false)
  async function logout() {
    try {
      await authService.logout()
      setUser(null)
      navigate('/login', { replace: true })
    } catch (error) {
      window.alert(error.message || 'Logout failed. Please try again.')
    }
}
return <div className="app-shell"><aside className={`sidebar ${menuOpen ? 'open' : ''}`}><div className="sidebar-top"><Link to="/dashboard" className="side-brand"><Brand/><button className="mobile-close icon-button" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={19}/></button></Link><span className="side-label">WORKSPACE</span><nav className="side-nav"><NavLink to="/dashboard" onClick={() => setMenuOpen(false)} className={active === 'dashboard' ? 'active' : ''}><LayoutDashboard size={18}/>Dashboard</NavLink><NavLink to="/applications" onClick={() => setMenuOpen(false)} className={active === 'applications' ? 'active' : ''}><BriefcaseBusiness size={18}/>My applications</NavLink></nav></div><div className="sidebar-bottom"><div className="help-link"><CircleHelp size={17}/><span>Keep your search moving.</span></div><div className="user-row"><span className="avatar">{initials(user?.name)}</span><span className="user-meta"><b>{user?.name}</b><small>{user?.email}</small></span><button className="icon-button logout" aria-label="Log out" title="Log out" onClick={logout}><LogOut size={17}/></button></div></div></aside>{menuOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}<main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14}/><b>{title}</b></div></div><div className="topbar-right"><span className="today-label"><span className="live-dot"/> Job search, organized</span><span className="avatar small-avatar">{initials(user?.name)}</span></div></header><div className="content-area">{children}</div></main></div>
}
function StatusBadge({ status }) { return <span className="status-badge" style={{ '--status': STATUS_COLORS[status] }}><i/>{status}</span> }
function Dashboard({ onAdd, rows, refreshKey }) {
  const { user } = useAuth(); const [stats, setStats] = useState(null); const [statsLoading, setStatsLoading] = useState(true); const [statsError, setStatsError] = useState(''); const [statsRetry, setStatsRetry] = useState(0)
  useEffect(() => { let active = true; setStatsLoading(true); setStatsError(''); dashboardService.stats(user.id).then((data) => { if (active) setStats(data) }).catch(() => { if (active) setStatsError('Dashboard statistics could not be loaded.') }).finally(() => { if (active) setStatsLoading(false) }); return () => { active = false } }, [user.id, rows, refreshKey, statsRetry])
  const statsCards = [
    { label: 'Total applications', value: stats?.totalApplications ?? '—', icon: BriefcaseBusiness, tone: 'blue' },
    ...STATUSES.map((status, index) => ({ label: status, value: stats?.statusCounts?.[status] ?? 0, icon: statusIcons[index], tone: `status-${index}` }))
  ]
  const chartData = STATUSES.map((status) => ({ name: status, value: stats?.statusCounts?.[status] || 0, color: STATUS_COLORS[status] }))
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  return <><section className="welcome-row"><div><span className="eyebrow">YOUR JOB SEARCH, IN FOCUS</span><h1>{greeting}, {user.name.split(' ')[0]}<span className="greeting-period">.</span></h1><p>Here’s where things stand. One step at a time.</p></div><button className="button primary" onClick={onAdd}><Plus size={18}/> Add application</button></section><section className="stats-grid">{statsCards.map((card, index) => { const Icon = card.icon; return <article key={card.label} className={`stat-card ${index === 0 ? 'stat-total' : ''}`}><div className={`stat-icon ${card.tone}`}><Icon size={17}/></div><span className="stat-label">{card.label}</span><strong className="stat-number">{card.value}</strong>{index === 0 && <span className="stat-foot">Across your search</span>}</article> })}</section><section className="dashboard-grid"><article className="surface chart-panel"><div className="section-heading"><div><h2>Application activity</h2><p>Your progress, across every stage</p></div><span className="chart-badge"><ChartNoAxesCombined size={15}/> Overview</span></div>{statsLoading ? <div className="chart-empty"><b>Loading your overview…</b><p>Your application activity will be ready in a moment.</p></div> : statsError ? <div className="chart-empty" role="alert"><b>{statsError}</b><button className="text-button" onClick={() => setStatsRetry((value) => value + 1)}>Try again <ChevronRight size={15}/></button></div> : stats?.totalApplications ? <div className="chart-content"><div className="donut-wrap"><Suspense fallback={<span className="chart-loading">Loading chart…</span>}><DashboardChart chartData={chartData}/></Suspense><div className="donut-center"><strong>{stats.totalApplications}</strong><span>total</span></div></div><div className="chart-legend">{STATUSES.map((status, i) => <div className="legend-row" key={status}><span className="legend-name"><i style={{background:STATUS_COLORS[status]}}/>{status}</span><strong>{stats.statusCounts[status]}</strong></div>)}</div></div> : <div className="chart-empty"><div className="empty-graphic"><ChartNoAxesCombined size={24}/></div><b>Your overview will take shape here</b><p>Add your first application to see a breakdown of your search.</p><button className="text-button" onClick={onAdd}>Add an application <ChevronRight size={15}/></button></div>}</article><article className="surface recent-panel"><div className="section-heading"><div><h2>Recent applications</h2><p>Your latest activity</p></div><Link to="/applications" className="view-all">View all <ArrowUpRight size={15}/></Link></div>{statsLoading ? <div className="recent-empty"><b>Loading recent applications…</b></div> : statsError ? <div className="recent-empty" role="alert"><b>Recent applications could not be loaded.</b><button className="text-button" onClick={() => setStatsRetry((value) => value + 1)}>Try again <ChevronRight size={15}/></button></div> : stats?.recentApplications?.length ? <div className="recent-list">{stats.recentApplications.slice(0, 5).map((row) => <div className="recent-row" key={row.id}><div className="company-mark">{row.company.slice(0,1)}</div><div className="recent-info"><b>{row.company}</b><span>{row.jobRole}</span></div><div className="recent-status"><StatusBadge status={row.status}/><small>{dateLabel(row.applicationDate)}</small></div></div>)}</div> : <div className="recent-empty"><span className="empty-graphic"><BriefcaseBusiness size={22}/></span><b>No applications yet</b><p>Start by adding a role you’re interested in.</p><button className="button secondary small-button" onClick={onAdd}><Plus size={15}/> Add application</button></div>}</article></section><div className="dashboard-note"><span className="note-icon"><Sparkles size={16}/></span><span><b>Small steps add up.</b> Keeping your applications current makes the next opportunity easier to spot.</span><ChevronRight size={16}/></div></>
}
function ApplicationsPage({ rows, onAdd, onEdit, onView, onDelete, refreshKey }) {
  const [search, setSearch] = useState(''); const [status, setStatus] = useState(''); const [filtered, setFiltered] = useState(rows); const [filterLoading, setFilterLoading] = useState(true); const [filterError, setFilterError] = useState(''); const [filterRetry, setFilterRetry] = useState(0)
  useEffect(() => { let alive = true; setFilterLoading(true); setFilterError(''); applicationService.list(rows.userId, { search, status }).then((data) => { if (alive) setFiltered(data) }).catch(() => { if (alive) { setFilterError('Applications could not be loaded.'); setFiltered([]) } }).finally(() => { if (alive) setFilterLoading(false) }); return () => { alive = false } }, [rows, search, status, refreshKey, filterRetry])
  const activeFilters = search || status
  return <><section className="page-heading"><div><span className="eyebrow">THE WHOLE PICTURE</span><h1>My applications</h1><p>Keep every opportunity, conversation, and next step together.</p></div><button className="button primary" onClick={onAdd}><Plus size={18}/> Add application</button></section><section className="surface applications-surface"><div className="filter-toolbar"><div className="search-field"><Search size={17}/><input aria-label="Search applications" placeholder="Search by company or job role..." value={search} onChange={(e) => setSearch(e.target.value)}/>{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={15}/></button>}</div><label className="status-filter"><SlidersHorizontal size={16}/><select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15}/></label>{activeFilters && <button className="clear-filters" onClick={() => { setSearch(''); setStatus('') }}>Clear filters</button>}<span className="results-count"><b>{filtered.length}</b> {filtered.length === 1 ? 'application' : 'applications'}</span></div>{filterError ? <div className="table-empty" role="alert"><b>Applications could not be loaded</b><p>{filterError}</p><button className="text-button" onClick={() => setFilterRetry((value) => value + 1)}>Try again <ChevronRight size={15}/></button></div> : filterLoading ? <div className="table-empty" role="status"><b>Loading applications…</b><p>Fetching your latest opportunities.</p></div> : filtered.length ? <><div className="table-scroll"><table className="application-table"><thead><tr><th>Company</th><th>Job role</th><th>Location</th><th>Applied date</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id}><td><div className="company-cell"><span className="company-mark">{row.company.slice(0,1)}</span><b>{row.company}</b></div></td><td className="role-cell">{row.jobRole}</td><td><span className="location-cell"><MapPin size={14}/>{row.location || '—'}</span></td><td className="date-cell">{dateLabel(row.applicationDate)}</td><td><StatusBadge status={row.status}/></td><td><div className="row-actions"><button className="icon-button" aria-label={`View ${row.company} application`} onClick={() => onView(row)}><Eye size={16}/></button><button className="icon-button" aria-label={`Edit ${row.company} application`} onClick={() => onEdit(row)}><Pencil size={15}/></button><button className="icon-button danger-icon" aria-label={`Delete ${row.company} application`} onClick={() => onDelete(row)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing <b>{filtered.length}</b> of <b>{rows.length}</b> applications</span><span>Sorted by newest first <ChevronDown size={14}/></span></div></> : <div className="table-empty"><span className="empty-graphic">{activeFilters ? <Search size={22}/> : <BriefcaseBusiness size={22}/>}</span><b>{activeFilters ? 'No applications match those filters' : 'Your list is ready when you are'}</b><p>{activeFilters ? 'Try a different search or clear your filters.' : 'Add your first opportunity and keep your search moving.'}</p>{activeFilters ? <button className="text-button" onClick={() => { setSearch(''); setStatus('') }}>Clear filters <ChevronRight size={15}/></button> : <button className="button primary small-button" onClick={onAdd}><Plus size={15}/> Add application</button>}</div>}</section></>
}
function Modal({ title, children, onClose, className = '' }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const previousFocus = document.activeElement
    const dialog = dialogRef.current
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const focusable = [...dialog.querySelectorAll(focusableSelector)]
    ;(focusable.find((element) => element.hasAttribute('autofocus')) || focusable[0] || dialog).focus()
    const handler = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const items = [...dialog.querySelectorAll(focusableSelector)].filter((element) => element.getClientRects().length)
        if (!items.length) { event.preventDefault(); dialog.focus(); return }
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', handler)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = previousOverflow; previousFocus?.focus?.() }
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section ref={dialogRef} tabIndex={-1} className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="modal-header"><div><span className="eyebrow">CAREERTRACK</span><h2 id="modal-title">{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></header>{children}</section></div>
}
function ApplicationForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || { company: '', jobRole: '', location: '', applicationDate: localDateValue(), status: 'Applied', jobLink: '', notes: '' }); const [errors, setErrors] = useState({}); const [busy, setBusy] = useState(false)
  function field(name, value) { setForm((prev) => ({ ...prev, [name]: value })); setErrors((prev) => ({ ...prev, [name]: '' })) }
  async function submit(e) { e.preventDefault(); const next = {}; if (!form.company.trim()) next.company = 'Company name is required.'; if (!form.jobRole.trim()) next.jobRole = 'Job role is required.'; if (!isValidDateValue(form.applicationDate)) next.applicationDate = 'Enter a valid application date.'; if (!STATUSES.includes(form.status)) next.status = 'Choose an approved status.'; if (form.jobLink) { try { const url = new URL(form.jobLink); if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) next.jobLink = 'Use a valid http or https URL.' } catch { next.jobLink = 'Use a valid http or https URL.' } } if (Object.keys(next).length) return setErrors(next); setBusy(true); try { await onSave({ ...form, company: form.company.trim(), jobRole: form.jobRole.trim(), location: form.location.trim(), jobLink: form.jobLink.trim(), notes: form.notes.trim() }) } finally { setBusy(false) } }
  return <Modal title={initial ? 'Edit application' : 'Add application'} onClose={onClose} className="form-modal"><form className="application-form" onSubmit={submit} noValidate><div className="form-grid"><label className="form-field">Company <i>*</i><input autoFocus value={form.company} placeholder="e.g. Northstar Labs" onChange={(e) => field('company', e.target.value)} aria-invalid={!!errors.company}/>{errors.company && <small className="field-error">{errors.company}</small>}</label><label className="form-field">Job role <i>*</i><input value={form.jobRole} placeholder="e.g. Product Designer" onChange={(e) => field('jobRole', e.target.value)} aria-invalid={!!errors.jobRole}/>{errors.jobRole && <small className="field-error">{errors.jobRole}</small>}</label><label className="form-field">Location <span>Optional</span><input value={form.location} placeholder="City, state or remote" onChange={(e) => field('location', e.target.value)}/></label><label className="form-field">Application date <i>*</i><input type="date" value={form.applicationDate} onChange={(e) => field('applicationDate', e.target.value)} aria-invalid={!!errors.applicationDate}/>{errors.applicationDate && <small className="field-error">{errors.applicationDate}</small>}</label><label className="form-field">Status <i>*</i><select value={form.status} onChange={(e) => field('status', e.target.value)}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-field">Job link <span>Optional</span><input type="url" value={form.jobLink} placeholder="https://company.com/role" onChange={(e) => field('jobLink', e.target.value)} aria-invalid={!!errors.jobLink}/>{errors.jobLink && <small className="field-error">{errors.jobLink}</small>}</label><label className="form-field full-field">Notes <span>Optional</span><textarea rows="3" value={form.notes} placeholder="Anything you’d like to remember…" onChange={(e) => field('notes', e.target.value)}/></label></div><div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : <><Plus size={17}/> Add application</>}</button></div></form></Modal>
}
function DetailsModal({ row, onClose, onEdit }) { return <Modal title="Application details" onClose={onClose} className="details-modal"><div className="detail-company"><span className="company-mark large-mark">{row.company.slice(0,1)}</span><div><h3>{row.company}</h3><p>{row.jobRole}</p></div><StatusBadge status={row.status}/></div><div className="detail-grid"><Detail label="Location" value={row.location || 'Not specified'} icon={MapPin}/><Detail label="Application date" value={dateLabel(row.applicationDate)} icon={CalendarDays}/><Detail label="Created" value={new Date(row.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} icon={Clock3}/><div className="detail-item"><span><ExternalLink size={15}/> Job link</span>{row.jobLink ? <a href={row.jobLink} target="_blank" rel="noopener noreferrer">Open job posting <ArrowUpRight size={14}/></a> : <b>Not provided</b>}</div></div><div className="detail-notes"><span><FileText size={15}/> Notes</span><p>{row.notes || 'No notes added yet.'}</p></div><footer className="modal-actions"><button className="button secondary" onClick={onClose}>Close</button><button className="button primary" onClick={() => onEdit(row)}><Pencil size={16}/> Edit application</button></footer></Modal> }
function Detail({ label, value, icon: Icon }) { return <div className="detail-item"><span><Icon size={15}/>{label}</span><b>{value}</b></div> }
function DeleteModal({ row, onClose, onConfirm, busy }) { return <Modal title="Delete application?" onClose={onClose} className="delete-modal"><div className="delete-icon"><Trash2 size={21}/></div><p className="delete-copy">Are you sure you want to delete your application for <b>{row.jobRole}</b> at <b>{row.company}</b>? This action cannot be undone.</p><div className="modal-actions"><button className="button secondary" onClick={onClose}>Cancel</button><button className="button destructive" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete application'}</button></div></Modal> }
function Toast({ toast, onClose }) { useEffect(() => { if (!toast) return; const timer = setTimeout(onClose, 3200); return () => clearTimeout(timer) }, [toast, onClose]); if (!toast) return null; return <div className={`toast ${toast.type || ''}`} role="status"><CircleCheck size={18}/><span>{toast.message}</span><button aria-label="Dismiss notification" onClick={onClose}><X size={16}/></button></div> }
function AppRoutes() {
  const { user } = useAuth(); const [rows, setRows] = useState([]); const [refreshKey, setRefreshKey] = useState(0); const [modal, setModal] = useState(null); const [toast, setToast] = useState(null); const [deleteBusy, setDeleteBusy] = useState(false)
  useEffect(() => { let active = true; if (user) applicationService.list(user.id).then((data) => { if (active) setRows(data) }).catch(() => { if (active) setRows([]) }); return () => { active = false } }, [user, refreshKey])
  const closeModal = useCallback(() => setModal(null), [])
  const notify = (message, type = '') => setToast({ message, type })
  async function saveApplication(payload) {
  try {
    if (modal.type === 'edit') {
      await applicationService.update(
        user.id,
        modal.row.id,
        payload
      )
    } else {
      await applicationService.create(user.id, payload)
    }

    setRefreshKey((n) => n + 1)
    closeModal()

    notify(
      modal.type === 'edit'
        ? 'Application updated'
        : 'Application added to your list'
    )
  } catch (error) {
    notify(
      error.message || 'Something went wrong. Please try again.',
      'error'
    )
  }
}
  async function deleteApplication() { if (deleteBusy) return; setDeleteBusy(true); try { await applicationService.remove(user.id, modal.row.id); setRefreshKey((n) => n + 1); closeModal(); notify('Application deleted') } catch { notify('Could not delete this application.', 'error') } finally { setDeleteBusy(false) } }
  const withUser = Object.assign([...rows], { userId: user?.id })
  return <><Routes><Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace/>}/><Route path="/login" element={<Guard publicOnly><Login/></Guard>}/><Route path="/register" element={<Guard publicOnly><Register/></Guard>}/><Route path="/dashboard" element={<Guard><AppLayout title="Dashboard" active="dashboard"><Dashboard rows={rows} refreshKey={refreshKey} onAdd={() => setModal({ type: 'create' })}/></AppLayout></Guard>}/><Route path="/applications" element={<Guard><AppLayout title="My applications" active="applications"><ApplicationsPage rows={withUser} refreshKey={refreshKey} onAdd={() => setModal({ type: 'create' })} onEdit={(row) => setModal({ type: 'edit', row })} onView={(row) => setModal({ type: 'view', row })} onDelete={(row) => setModal({ type: 'delete', row })}/></AppLayout></Guard>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>{modal?.type === 'create' || modal?.type === 'edit' ? <ApplicationForm key={`${modal.type}-${modal.row?.id || 'new'}`} initial={modal.row} onClose={closeModal} onSave={saveApplication}/> : null}{modal?.type === 'view' && <DetailsModal row={modal.row} onClose={closeModal} onEdit={(row) => setModal({ type: 'edit', row })}/>}{modal?.type === 'delete' && <DeleteModal row={modal.row} onClose={closeModal} onConfirm={deleteApplication} busy={deleteBusy}/>}<Toast toast={toast} onClose={() => setToast(null)}/></>
}
export default function App() { return <AuthProvider><AppRoutes/></AuthProvider> }
