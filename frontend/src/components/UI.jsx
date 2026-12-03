import clsx from 'clsx'

const RISK_STYLES = {
  LOW: 'risk-badge-low',
  MEDIUM: 'risk-badge-medium',
  HIGH: 'risk-badge-high',
  CRITICAL: 'risk-badge-critical',
}

const STATUS_STYLES = {
  COMPLIANT: 'status-compliant',
  DUE_SOON: 'status-due-soon',
  OVERDUE: 'status-overdue',
  CRITICAL: 'status-critical',
  OPEN: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  IN_PROGRESS: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  COMPLETED: 'bg-green-500/20 text-green-400 border border-green-500/30',
  OVERDUE_ACTION: 'risk-badge-critical',
  ACTIVE: 'status-compliant',
  SCHEDULED: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  RESOLVED: 'bg-green-500/20 text-green-400 border border-green-500/30',
  ESCALATED: 'risk-badge-critical',
}

export function RiskBadge({ level, className }) {
  const style = RISK_STYLES[level?.toUpperCase()] || 'risk-badge-medium'
  return (
    <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full', style, className)}>
      {level}
    </span>
  )
}

export function StatusBadge({ status, className }) {
  const key = status?.toUpperCase().replace(/ /g, '_')
  const style = STATUS_STYLES[key] || 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
  return (
    <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full', style, className)}>
      {status?.replace(/_/g, ' ')}
    </span>
  )
}

export function AITag({ children, className }) {
  return <span className={clsx('ai-tag', className)}>{children || '⚡ AI'}</span>
}

export function DemoBadge() {
  return <span className="demo-badge">SIMULATED DATA</span>
}

export function KPICard({ title, value, subtitle, icon: Icon, trend, color = 'blue', onClick, badge }) {
  const colorMap = {
    blue: 'text-blue-400 bg-blue-500/10',
    red: 'text-red-400 bg-red-500/10',
    green: 'text-green-400 bg-green-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
    cyan: 'text-cyan-400 bg-cyan-500/10',
  }
  return (
    <div
      className={clsx('card card-hover p-5', onClick && 'cursor-pointer')}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        {Icon && (
          <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center', colorMap[color] || colorMap.blue)}>
            <Icon size={20} />
          </div>
        )}
        {badge && <span className="ml-auto">{badge}</span>}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{title}</div>
      {subtitle && <div className="text-slate-500 text-xs mt-1">{subtitle}</div>}
      {trend && (
        <div className={clsx('text-xs mt-2 font-medium', trend > 0 ? 'text-red-400' : 'text-green-400')}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last week
        </div>
      )}
    </div>
  )
}

export function LoadingSpinner({ size = 'md' }) {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size]
  return (
    <div className={clsx('rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin', s)} />
  )
}

export function LoadingPage() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="text-slate-400 text-sm mt-4">Loading data...</p>
      </div>
    </div>
  )
}

export function ErrorBanner({ message }) {
  return (
    <div className="mx-6 my-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
      <span className="text-base">⚠</span>
      {message || 'Failed to load data. Check that the backend server is running.'}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-white">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-slate-400 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function SectionCard({ title, subtitle, children, action, badge }) {
  return (
    <div className="card p-5">
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
              {badge}
            </div>
            {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {Icon && <Icon size={32} className="text-slate-600 mb-3" />}
      <p className="text-slate-400 font-medium">{title}</p>
      {subtitle && <p className="text-slate-600 text-sm mt-1">{subtitle}</p>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className={clsx('relative card p-6 w-full shadow-xl', sizes[size])}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ScoreGauge({ score, size = 80 }) {
  const pct = Math.min(100, Math.max(0, score))
  const color = pct >= 75 ? '#dc2626' : pct >= 50 ? '#ef4444' : pct >= 25 ? '#f59e0b' : '#22c55e'
  const r = size * 0.38
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e3a5f" strokeWidth="6" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.5s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-white font-bold text-base leading-none">{Math.round(pct)}</span>
        <span className="text-slate-500 text-xs leading-none mt-0.5">/ 100</span>
      </div>
    </div>
  )
}

export function RiskMeter({ score }) {
  const level = score >= 75 ? 'CRITICAL' : score >= 50 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW'
  const colorMap = { LOW: 'bg-green-500', MEDIUM: 'bg-amber-500', HIGH: 'bg-red-500', CRITICAL: 'bg-red-600' }
  const textMap = { LOW: 'text-green-400', MEDIUM: 'text-amber-400', HIGH: 'text-red-400', CRITICAL: 'text-red-300' }

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-[#1e3a5f] rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all', colorMap[level])}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={clsx('text-xs font-semibold w-16 text-right', textMap[level])}>{level}</span>
    </div>
  )
}

export function SearchFilter({ value, onChange, placeholder }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || 'Search...'}
      className="input-field w-48"
    />
  )
}
