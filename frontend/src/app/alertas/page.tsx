'use client'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, LiveBadge } from '@/components/ui'
import { cn } from '@/utils'
import { AlertTriangle, Clock, CheckCircle, Bell } from 'lucide-react'

const alerts = [
  { type: 'danger', icon: '🔴', title: 'Pedro Santos — Incumprimento', desc: 'Dívida de 22.000 Kz há 10 dias. Cliente com dívidas em 3 lojas da rede.', time: 'Há 2h' },
  { type: 'danger', icon: '🔴', title: 'Rede: Cliente de alto risco detectado', desc: 'Francisco Nunes (CI-089) tentou crédito. Score: 12. Dívidas em 4 lojas.', time: 'Há 3h' },
  { type: 'warning', icon: '🟡', title: 'Ana Joaquim — Pagamento vence amanhã', desc: 'Dívida de 4.500 Kz vence amanhã. Enviar lembrete ao cliente.', time: 'Há 5h' },
  { type: 'warning', icon: '🟡', title: 'Rosa Mendes — 8 dias em atraso', desc: 'Dívida de 11.200 Kz com 8 dias de atraso. Score reduziu de 68 para 60.', time: 'Há 1 dia' },
  { type: 'warning', icon: '🟡', title: 'Vence hoje: Luciana Gomes', desc: 'Dívida de 7.300 Kz vence hoje. Confirmar pagamento.', time: 'Hoje, 08:00' },
  { type: 'success', icon: '🟢', title: 'Manuel Kinjango — Pagamento confirmado', desc: 'Pagamento de 8.500 Kz confirmado. Score subiu de 78 para 82.', time: 'Há 1 dia' },
  { type: 'success', icon: '🟢', title: 'Carlos Figueiredo — Em dia', desc: 'Pagamento parcial de 5.000 Kz registado. Próxima parcela: 20 Abr.', time: 'Há 2 dias' },
]

export default function AlertasPage() {
  return (
    <AppLayout>
      <TopBar title="Alertas" subtitle="Notificações e avisos do sistema" actions={<LiveBadge />} />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Críticos" value={<span className="text-red-400">3</span>} />
        <MetricCard label="Em atraso" value={<span className="text-amber-400">5</span>} />
        <MetricCard label="Vence hoje" value={<span className="text-[#C8A96E]">2</span>} />
        <MetricCard label="Resolvidos hoje" value={<span className="text-green-400">4</span>} />
      </div>
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Alertas recentes</h3>
          </div>
          <div className="divide-y divide-[#2A2A30]">
            {alerts.map((a, i) => (
              <div key={i} className={cn('flex items-start gap-3 px-5 py-4 hover:bg-[#1C1C20] transition-colors',
                'border-l-2', a.type === 'danger' ? 'border-red-500' : a.type === 'warning' ? 'border-amber-500' : 'border-green-500'
              )}>
                <div className={cn('w-2 h-2 rounded-full mt-2 flex-shrink-0',
                  a.type === 'danger' ? 'bg-red-500' : a.type === 'warning' ? 'bg-amber-500' : 'bg-green-500'
                )} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#E8E6E0]">{a.title}</p>
                  <p className="text-xs text-[#A0A0B0] mt-0.5 leading-relaxed">{a.desc}</p>
                  <p className="text-xs text-[#6B6B78] mt-1.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-display font-bold text-[#F5F3EF] mb-4">Configurações</h3>
          {[
            { label: 'Alertas por SMS', sub: 'Receber SMS para cada alerta', on: true },
            { label: 'WhatsApp', sub: 'Notificações pelo WhatsApp', on: true },
            { label: 'Alertas da rede', sub: 'Clientes com dívidas noutras lojas', on: true },
            { label: 'Alertas de score', sub: 'Quando score cai abruptamente', on: false },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between py-3 border-b border-[#2A2A30] last:border-none">
              <div>
                <p className="text-sm font-medium text-[#E8E6E0]">{s.label}</p>
                <p className="text-xs text-[#6B6B78]">{s.sub}</p>
              </div>
              <div className={cn('w-9 h-5 rounded-full relative cursor-pointer transition-colors', s.on ? 'bg-[#C8A96E]' : 'bg-[#2A2A30]')}>
                <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform', s.on ? 'right-0.5' : 'left-0.5')} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  )
}
