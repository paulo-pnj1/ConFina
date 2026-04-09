'use client'
import { cn, getInitials, getRiskBg, getRiskLabel, getDebtStatusBg, getDebtStatusLabel, getScoreColor } from '@/utils'
import { RiskLevel } from '@/types'
import { Loader2 } from 'lucide-react'

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('animate-spin text-[#C8A96E]', className)} size={20} />
}

// ── Avatar ────────────────────────────────────────────────────────────────────
const avatarColors = [
  'avatar-green', 'avatar-amber', 'avatar-blue', 'avatar-gold', 'avatar-red',
]
export function Avatar({
  name, size = 'md', className,
}: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const colorIndex = name.charCodeAt(0) % avatarColors.length
  const sizeClass = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base' }[size]
  return (
    <div className={cn('avatar', avatarColors[colorIndex], sizeClass, className)}>
      {getInitials(name)}
    </div>
  )
}

// ── Score Pill ────────────────────────────────────────────────────────────────
export function ScorePill({ score, size = 'sm' }: { score: number; size?: 'sm' | 'md' }) {
  const color = score >= 75 ? 'score-pill-green' : score >= 45 ? 'score-pill-amber' : 'score-pill-red'
  const sizeClass = size === 'md' ? 'text-sm px-4 py-1.5' : ''
  return <span className={cn('score-pill', color, sizeClass)}>{score}</span>
}

// ── Risk Badge ────────────────────────────────────────────────────────────────
export function RiskBadge({ level }: { level: RiskLevel }) {
  return <span className={cn('badge', getRiskBg(level))}>{getRiskLabel(level)}</span>
}

// ── Debt Status Badge ─────────────────────────────────────────────────────────
export function DebtStatusBadge({ status }: { status: string }) {
  return <span className={cn('badge', getDebtStatusBg(status))}>{getDebtStatusLabel(status)}</span>
}

// ── Metric Card ───────────────────────────────────────────────────────────────
export function MetricCard({
  label, value, sub, subColor, className,
}: { label: string; value: React.ReactNode; sub?: string; subColor?: string; className?: string }) {
  return (
    <div className={cn('metric-card', className)}>
      <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-semibold mb-2">{label}</p>
      <p className="font-display font-bold text-2xl text-[#F5F3EF] leading-none">{value}</p>
      {sub && <p className={cn('text-xs mt-1.5', subColor || 'text-[#6B6B78]')}>{sub}</p>}
    </div>
  )
}

// ── Section Header ────────────────────────────────────────────────────────────
export function SectionHeader({
  label, title, description,
}: { label?: string; title: string; description?: string }) {
  return (
    <div className="mb-8">
      {label && <p className="section-label mb-2">{label}</p>}
      <h2 className="font-display font-bold text-3xl text-[#F5F3EF] tracking-tight mb-2">{title}</h2>
      {description && <p className="text-[#A0A0B0] text-base font-light max-w-xl">{description}</p>}
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({
  icon, title, description, action,
}: { icon?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {icon && <div className="text-5xl mb-4">{icon}</div>}
      <p className="font-display font-bold text-lg text-[#F5F3EF] mb-1">{title}</p>
      {description && <p className="text-sm text-[#6B6B78] max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ── Live Badge ────────────────────────────────────────────────────────────────
export function LiveBadge() {
  return (
    <span className="flex items-center gap-1.5 text-xs text-green-400 font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-[pulseDot_1.5s_infinite]" />
      Ao vivo
    </span>
  )
}

// ── Score Bar ─────────────────────────────────────────────────────────────────
export function ScoreBar({ score, showLabel = false }: { score: number; showLabel?: boolean }) {
  const color = score >= 75 ? 'bg-green-500' : score >= 45 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="flex items-center gap-3 w-full">
      <div className="flex-1 h-1.5 bg-[#2A2A30] rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all duration-700', color)}
          style={{ width: `${score}%` }} />
      </div>
      {showLabel && (
        <span className={cn('text-xs font-display font-bold w-8 text-right', getScoreColor(score))}>{score}</span>
      )}
    </div>
  )
}

// ── Tab bar ───────────────────────────────────────────────────────────────────
export function TabBar({
  tabs, active, onChange,
}: { tabs: { key: string; label: string; count?: number }[]; active: string; onChange: (key: string) => void }) {
  return (
    <div className="flex gap-0 bg-[#141416] border border-[#2A2A30] rounded-xl overflow-hidden w-fit">
      {tabs.map((tab, i) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            'px-4 py-2.5 text-xs font-display font-bold transition-all duration-150',
            i > 0 && 'border-l border-[#2A2A30]',
            active === tab.key ? 'bg-[#C8A96E] text-black' : 'text-[#6B6B78] hover:text-[#E8E6E0] hover:bg-[#1C1C20]',
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={cn('ml-1.5 px-1.5 py-0.5 rounded text-[10px]',
              active === tab.key ? 'bg-black/20' : 'bg-[#2A2A30]'
            )}>{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
