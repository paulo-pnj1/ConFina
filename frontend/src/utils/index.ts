import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { RiskLevel } from '@/types'

// ── Tailwind class merger ─────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ── Currency ─────────────────────────────────────────────────────────────────
export function formatKz(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num) + ' Kz'
}

// ── Dates ─────────────────────────────────────────────────────────────────────
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-AO', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(date))
}

export function formatRelative(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return 'Agora mesmo'
  if (diff < 3600) return `Há ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Há ${Math.floor(diff / 3600)}h`
  if (diff < 604800) return `Há ${Math.floor(diff / 86400)} dias`
  return formatDate(date)
}

export function daysUntil(date: string | Date): number {
  const d = new Date(date)
  const now = new Date()
  return Math.ceil((d.getTime() - now.getTime()) / 86400000)
}

// ── Score helpers ─────────────────────────────────────────────────────────────
export function getRiskColor(level: RiskLevel | undefined): string {
  switch (level) {
    case 'TRUSTED':   return 'text-green-400'
    case 'MEDIUM':    return 'text-amber-400'
    case 'HIGH':      return 'text-red-400'
    case 'DEFAULTED': return 'text-red-600'
    default:          return 'text-gray-400'
  }
}

export function getRiskBg(level: RiskLevel | undefined): string {
  switch (level) {
    case 'TRUSTED':   return 'bg-green-500/15 text-green-400'
    case 'MEDIUM':    return 'bg-amber-500/15 text-amber-400'
    case 'HIGH':      return 'bg-red-500/15 text-red-400'
    case 'DEFAULTED': return 'bg-red-900/30 text-red-500'
    default:          return 'bg-gray-500/15 text-gray-400'
  }
}

export function getRiskLabel(level: RiskLevel | undefined): string {
  switch (level) {
    case 'TRUSTED':   return 'Confiável'
    case 'MEDIUM':    return 'Médio risco'
    case 'HIGH':      return 'Alto risco'
    case 'DEFAULTED': return 'Incumprimento'
    default:          return 'Sem dados'
  }
}

export function getScoreColor(score: number): string {
  if (score >= 75) return 'text-green-400'
  if (score >= 45) return 'text-amber-400'
  if (score >= 20) return 'text-red-400'
  return 'text-red-600'
}

export function getScoreBarColor(score: number): string {
  if (score >= 75) return 'bg-green-500'
  if (score >= 45) return 'bg-amber-500'
  return 'bg-red-500'
}

// ── Debt status ───────────────────────────────────────────────────────────────
export function getDebtStatusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'A pagar',
    PAID: 'Pago',
    OVERDUE: 'Em atraso',
    DEFAULTED: 'Incumprimento',
  }
  return map[status] || status
}

export function getDebtStatusBg(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'bg-blue-500/15 text-blue-400',
    PAID: 'bg-green-500/15 text-green-400',
    OVERDUE: 'bg-amber-500/15 text-amber-400',
    DEFAULTED: 'bg-red-500/15 text-red-400',
  }
  return map[status] || 'bg-gray-500/15 text-gray-400'
}

// ── Initials ──────────────────────────────────────────────────────────────────
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}
