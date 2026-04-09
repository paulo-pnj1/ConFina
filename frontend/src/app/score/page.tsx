'use client'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, ScorePill, Avatar, RiskBadge, ScoreBar, Spinner } from '@/components/ui'
import { useScoreLeaderboard, useNetworkStats } from '@/hooks'
import { formatDate, getRiskLabel, cn } from '@/utils'
import { SCORE_CONSTANTS } from './constants'

const factors = [
  { icon: '✅', label: 'Pagamento pontual', impact: '+5 por pagamento', value: '+5', color: 'text-green-400' },
  { icon: '⏱️', label: 'Pagamento em atraso', impact: '-10 por atraso', value: '-10', color: 'text-amber-400' },
  { icon: '❌', label: 'Incumprimento', impact: '-30 por dívida não paga', value: '-30', color: 'text-red-400' },
  { icon: '🤝', label: 'Kixikila completa', impact: '+20 por ciclo concluído', value: '+20', color: 'text-green-400' },
  { icon: '💰', label: 'Microcrédito pago', impact: '+25 por empréstimo quitado', value: '+25', color: 'text-green-400' },
  { icon: '🚨', label: 'Dívidas na rede', impact: '-15 por loja com atraso', value: '-15', color: 'text-red-400' },
]

export default function ScorePage() {
  const { data: leaderboard, isLoading } = useScoreLeaderboard()
  const { data: netStats } = useNetworkStats()

  return (
    <AppLayout>
      <TopBar title="Score Engine" subtitle="Sistema automático de confiança" />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Score médio" value={<span className="text-amber-400">{netStats?.averageScore ?? '—'}</span>} />
        <MetricCard label="Confiáveis" value={<span className="text-green-400">{netStats?.byRisk?.find((r:any) => r.riskLevel === 'TRUSTED')?._count ?? 0}</span>} />
        <MetricCard label="Alto risco" value={<span className="text-red-400">{netStats?.byRisk?.find((r:any) => r.riskLevel === 'HIGH')?._count ?? 0}</span>} />
        <MetricCard label="Total clientes" value={netStats?.totalCustomers ?? 0} />
      </div>
      <div className="grid grid-cols-2 gap-5">
        {/* Factors */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-[#F5F3EF] mb-4">Factores do score</h3>
          <div className="space-y-0">
            {factors.map((f) => (
              <div key={f.label} className="flex items-center gap-3 py-3 border-b border-[#2A2A30] last:border-none">
                <div className="w-9 h-9 bg-[#1C1C20] rounded-lg flex items-center justify-center text-base flex-shrink-0">{f.icon}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#E8E6E0]">{f.label}</p>
                  <p className={cn('text-xs', f.color)}>{f.impact}</p>
                </div>
                <span className={cn('font-display font-bold text-sm', f.color)}>{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Scores dos clientes</h3>
          </div>
          {isLoading ? (
            <div className="p-5 flex justify-center"><Spinner /></div>
          ) : (
            <div className="overflow-y-auto max-h-96">
              {leaderboard?.map((item: any, i: number) => (
                <div key={item.customer.id} className="flex items-center gap-3 px-5 py-3.5 border-b border-[#2A2A30] last:border-none hover:bg-[#1C1C20] transition-colors">
                  <span className="text-xs text-[#6B6B78] font-display font-bold w-5">#{i + 1}</span>
                  <Avatar name={item.customer.fullName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#E8E6E0] truncate">{item.customer.fullName}</p>
                    <p className="text-xs text-[#6B6B78]">{item.customer.neighborhood}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <ScorePill score={item.score} />
                    <div className="w-20"><ScoreBar score={item.score} /></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
