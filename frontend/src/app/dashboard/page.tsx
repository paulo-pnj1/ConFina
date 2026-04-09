'use client'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, ScorePill, DebtStatusBadge, Avatar, LiveBadge, Spinner, EmptyState } from '@/components/ui'
import { useDashboardStats, useDebts, useScore, useCustomers } from '@/hooks'
import { formatKz, formatDate, daysUntil, cn } from '@/utils'
import { DollarSign, AlertTriangle, CheckCircle, Clock, Plus, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

const chartData = [
  { month: 'Jan', concedido: 55, recuperado: 32 },
  { month: 'Fev', concedido: 70, recuperado: 55 },
  { month: 'Mar', concedido: 45, recuperado: 40 },
  { month: 'Abr', concedido: 90, recuperado: 65 },
  { month: 'Mai', concedido: 60, recuperado: 50 },
  { month: 'Jun', concedido: 80, recuperado: 72 },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-[#1C1C20] border border-[#2A2A30] rounded-xl p-3 text-xs">
        <p className="text-[#A0A0B0] mb-1 font-display font-bold">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name === 'concedido' ? 'Concedido' : 'Recuperado'}: {p.value}k Kz
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: debtsData, isLoading: debtsLoading } = useDebts({ limit: 5 })
  const { data: customersData } = useCustomers({ limit: 4, riskLevel: 'HIGH' })

  return (
    <AppLayout>
      <TopBar
        title="Dashboard"
        subtitle={`Mercearia São João · ${new Date().toLocaleDateString('pt-AO', { month: 'long', year: 'numeric' })}`}
        actions={
          <Link href="/fiado/novo" className="btn-gold flex items-center gap-2">
            <Plus size={16} /> Novo fiado
          </Link>
        }
      />

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="metric-card"><div className="skeleton h-6 w-24 mb-2" /><div className="skeleton h-8 w-16" /></div>
          ))
        ) : (
          <>
            <MetricCard
              label="Total em dívida"
              value={formatKz(stats?.totalAmountActive ?? 0)}
              sub={`${stats?.totalActive ?? 0} créditos activos`}
              subColor="text-[#6B6B78]"
            />
            <MetricCard
              label="Créditos activos"
              value={stats?.totalActive ?? 0}
              sub="↑ 3 novos esta semana"
              subColor="text-green-400"
            />
            <MetricCard
              label="Em atraso"
              value={<span className="text-red-400">{stats?.totalOverdue ?? 0}</span>}
              sub={`${stats?.totalDefaulted ?? 0} em incumprimento`}
              subColor="text-red-400"
            />
            <MetricCard
              label="Pagos este mês"
              value={<span className="text-green-400">{stats?.totalPaid ?? 0}</span>}
              sub="Taxa de recuperação: 87%"
              subColor="text-green-400"
            />
          </>
        )}
      </div>

      {/* Chart + Alerts */}
      <div className="grid grid-cols-3 gap-5 mb-5">
        {/* Chart */}
        <div className="col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-[#F5F3EF]">Créditos concedidos vs recuperados</h3>
            <span className="badge badge-gray">2026</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A30" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6B6B78', fontSize: 11, fontFamily: 'var(--font-syne)' }} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="concedido" fill="#C8A96E" opacity={0.8} radius={[4, 4, 0, 0]} />
              <Bar dataKey="recuperado" fill="#4CAF7D" opacity={0.7} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-5 mt-3">
            {[{ color: 'bg-[#C8A96E]', label: 'Concedido' }, { color: 'bg-green-500', label: 'Recuperado' }].map(l => (
              <div key={l.label} className="flex items-center gap-2 text-xs text-[#6B6B78]">
                <div className={cn('w-2.5 h-2.5 rounded-sm', l.color)} />{l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-[#F5F3EF]">Alertas</h3>
            <LiveBadge />
          </div>
          <div className="space-y-2.5">
            {[
              { color: 'bg-red-500', text: 'Pedro Santos — dívida em 3 lojas. Score: 21' },
              { color: 'bg-amber-500', text: 'Ana Joaquim — vence amanhã. 4.500 Kz' },
              { color: 'bg-green-500', text: 'Manuel Kinjango — pagou em dia. Score: 82' },
              { color: 'bg-amber-500', text: 'Rosa Mendes — 8 dias em atraso' },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-2.5 bg-[#1C1C20] rounded-xl p-3">
                <div className={cn('w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0', a.color)} />
                <p className="text-xs text-[#A0A0B0] leading-relaxed">{a.text}</p>
              </div>
            ))}
          </div>
          <Link href="/alertas" className="btn-ghost text-xs mt-4 block text-center">
            Ver todos os alertas →
          </Link>
        </div>
      </div>

      {/* Recent debts + Score dist */}
      <div className="grid grid-cols-2 gap-5">
        {/* Recent debts table */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Créditos recentes</h3>
            <Link href="/fiado" className="btn-ghost text-xs">Ver todos →</Link>
          </div>
          {debtsLoading ? (
            <div className="p-5"><Spinner /></div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  {['Cliente', 'Valor', 'Estado'].map(h => (
                    <th key={h} className="table-header text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {debtsData?.items?.slice(0, 5).map((debt) => (
                  <tr key={debt.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={debt.customer?.fullName ?? '?'} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-[#E8E6E0]">{debt.customer?.fullName}</p>
                          <p className="text-xs text-[#6B6B78]">{debt.customer?.neighborhood}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell font-medium">{formatKz(debt.amount)}</td>
                    <td className="table-cell"><DebtStatusBadge status={debt.status} /></td>
                  </tr>
                ))}
                {!debtsData?.items?.length && (
                  <tr><td colSpan={3} className="table-cell text-center text-[#6B6B78]">Sem créditos registados</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Score distribution */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-[#F5F3EF] mb-5">Distribuição de scores</h3>
          <div className="space-y-4">
            {[
              { label: 'Confiável (75–100)', color: 'bg-green-500', pct: 47, count: 18 },
              { label: 'Médio risco (45–74)', color: 'bg-amber-500', pct: 34, count: 13 },
              { label: 'Alto risco (20–44)', color: 'bg-red-500', pct: 13, count: 5 },
              { label: 'Incumprimento (0–19)', color: 'bg-red-700', pct: 6, count: 2 },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-[#A0A0B0]">{r.label}</span>
                  <span className="text-xs font-display font-bold text-[#E8E6E0]">{r.count}</span>
                </div>
                <div className="h-1.5 bg-[#2A2A30] rounded-full overflow-hidden">
                  <div className={cn('h-full rounded-full', r.color)} style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-[#2A2A30]">
            <div className="bg-[#1C1C20] rounded-xl p-3 text-center">
              <p className="text-xs text-[#6B6B78] mb-1">Score médio</p>
              <p className="font-display font-bold text-xl text-amber-400">67</p>
            </div>
            <div className="bg-[#1C1C20] rounded-xl p-3 text-center">
              <p className="text-xs text-[#6B6B78] mb-1">Total clientes</p>
              <p className="font-display font-bold text-xl text-[#F5F3EF]">38</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
