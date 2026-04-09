'use client'
import { use } from 'react'
import { useRouter } from 'next/navigation'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import {
  Avatar, ScorePill, RiskBadge, DebtStatusBadge,
  MetricCard, ScoreBar, Spinner, EmptyState, LiveBadge,
} from '@/components/ui'
import { useCustomer, useScore, useCreateDebt, useCreatePayment } from '@/hooks'
import { formatKz, formatDate, formatRelative, daysUntil, cn } from '@/utils'
import {
  ArrowLeft, Phone, MapPin, Hash, Calendar,
  Shield, TrendingUp, CreditCard, RefreshCw,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: customer, isLoading } = useCustomer(id)
  const { data: score } = useScore(id)

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-80">
          <Spinner className="w-8 h-8" />
        </div>
      </AppLayout>
    )
  }

  if (!customer) {
    return (
      <AppLayout>
        <EmptyState
          icon="👤"
          title="Cliente não encontrado"
          description="Este cliente não existe ou foi removido."
          action={<Link href="/clientes" className="btn-gold">← Voltar aos clientes</Link>}
        />
      </AppLayout>
    )
  }

  const activeDebts = customer.debts?.filter(d => d.status !== 'PAID') ?? []
  const paidDebts = customer.debts?.filter(d => d.status === 'PAID') ?? []

  return (
    <AppLayout>
      <div className="mb-5">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-[#6B6B78] hover:text-[#C8A96E] transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Voltar
        </button>
      </div>

      {/* Header */}
      <div className="card p-6 mb-5">
        <div className="flex items-start gap-5">
          <Avatar name={customer.fullName} size="lg" className="flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="font-display font-bold text-2xl text-[#F5F3EF]">{customer.fullName}</h1>
              {score && <ScorePill score={score.score} size="md" />}
              {score && <RiskBadge level={score.riskLevel} />}
              {customer.isBlacklisted && (
                <span className="badge badge-red">🚫 Lista negra</span>
              )}
            </div>
            <div className="flex items-center gap-5 text-sm text-[#6B6B78] flex-wrap">
              <span className="flex items-center gap-1.5"><Phone size={13} />{customer.phone}</span>
              <span className="flex items-center gap-1.5"><MapPin size={13} />{customer.neighborhood}, {customer.city}</span>
              <span className="flex items-center gap-1.5"><Hash size={13} />{customer.globalId}</span>
              <span className="flex items-center gap-1.5"><Calendar size={13} />Cliente desde {formatDate(customer.createdAt)}</span>
            </div>
            {customer.notes && (
              <div className="mt-3 bg-[#1C1C20] rounded-xl px-4 py-3">
                <p className="text-xs text-[#6B6B78] mb-1">Notas internas</p>
                <p className="text-sm text-[#A0A0B0]">{customer.notes}</p>
              </div>
            )}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Link href={`/fiado?customerId=${id}`} className="btn-gold flex items-center gap-2 text-sm">
              <CreditCard size={15} /> Novo fiado
            </Link>
            <Link href={`/rede?search=${customer.phone}`} className="btn-outline flex items-center gap-2 text-sm">
              <RefreshCw size={15} /> Ver na rede
            </Link>
          </div>
        </div>
      </div>

      {/* Score + Metrics */}
      <div className="grid grid-cols-5 gap-4 mb-5">
        <MetricCard label="Score actual" value={
          <span className={score?.score >= 75 ? 'text-green-400' : score?.score >= 45 ? 'text-amber-400' : 'text-red-400'}>
            {score?.score ?? '—'}
          </span>
        } />
        <MetricCard label="Dívidas pagas" value={<span className="text-green-400">{score?.totalPaid ?? 0}</span>} />
        <MetricCard label="Em atraso" value={<span className="text-amber-400">{score?.totalOverdue ?? 0}</span>} />
        <MetricCard label="Incumprimento" value={<span className="text-red-400">{score?.totalDefaulted ?? 0}</span>} />
        <MetricCard label="Streak pontual" value={<span className="text-[#C8A96E]">{score?.paymentStreak ?? 0}×</span>} />
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Active debts */}
        <div className="col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Dívidas activas</h3>
            <span className="badge badge-amber">{activeDebts.length}</span>
          </div>
          {activeDebts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B6B78]">Sem dívidas activas</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  {['Valor', 'Restante', 'Vencimento', 'Parcelas', 'Estado'].map(h => (
                    <th key={h} className="table-header text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeDebts.map(debt => {
                  const days = daysUntil(debt.dueDate)
                  return (
                    <tr key={debt.id} className="table-row">
                      <td className="table-cell font-medium">{formatKz(debt.amount)}</td>
                      <td className="table-cell text-amber-400 font-medium">{formatKz(debt.remainingAmount)}</td>
                      <td className="table-cell">
                        <p className="text-sm">{formatDate(debt.dueDate)}</p>
                        <p className={cn('text-xs', days < 0 ? 'text-red-400' : days <= 3 ? 'text-amber-400' : 'text-[#6B6B78]')}>
                          {days < 0 ? `${Math.abs(days)}d atraso` : days === 0 ? 'Hoje' : `${days}d`}
                        </p>
                      </td>
                      <td className="table-cell text-sm text-[#A0A0B0]">
                        {debt.paidInstallments}/{debt.totalInstallments}
                      </td>
                      <td className="table-cell"><DebtStatusBadge status={debt.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Score history */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-[#F5F3EF] mb-4">Histórico de score</h3>
          {score?.scoreHistory?.length ? (
            <div className="space-y-3">
              {score.scoreHistory.map((h: any) => (
                <div key={h.id} className="flex items-center justify-between py-2.5 border-b border-[#2A2A30] last:border-none">
                  <div>
                    <p className="text-sm font-medium text-[#E8E6E0]">{h.score}</p>
                    <p className="text-xs text-[#6B6B78]">{formatRelative(h.createdAt)}</p>
                  </div>
                  <span className={cn('text-sm font-display font-bold',
                    h.delta > 0 ? 'text-green-400' : h.delta < 0 ? 'text-red-400' : 'text-[#6B6B78]'
                  )}>
                    {h.delta > 0 ? '+' : ''}{h.delta}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#6B6B78]">Sem histórico disponível</p>
          )}

          {score && (
            <div className="mt-4 pt-4 border-t border-[#2A2A30]">
              <p className="text-xs text-[#6B6B78] mb-2">Score actual</p>
              <ScoreBar score={score.score} showLabel />
            </div>
          )}
        </div>
      </div>

      {/* Paid debts */}
      {paidDebts.length > 0 && (
        <div className="card overflow-hidden mt-5">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Dívidas pagas</h3>
            <span className="badge badge-green">{paidDebts.length}</span>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                {['Valor', 'Pago em', 'Parcelas', 'Loja'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paidDebts.slice(0, 5).map(debt => (
                <tr key={debt.id} className="table-row">
                  <td className="table-cell font-medium">{formatKz(debt.amount)}</td>
                  <td className="table-cell text-green-400 text-sm">
                    {debt.paidAt ? formatDate(debt.paidAt) : '—'}
                  </td>
                  <td className="table-cell text-sm text-[#A0A0B0]">
                    {debt.totalInstallments}/{debt.totalInstallments}
                  </td>
                  <td className="table-cell text-sm text-[#6B6B78]">Esta loja</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  )
}
