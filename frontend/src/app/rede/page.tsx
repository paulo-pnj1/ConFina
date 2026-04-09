'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, ScorePill, Avatar, RiskBadge, LiveBadge, Spinner } from '@/components/ui'
import { useNetworkSearch, useNetworkStats } from '@/hooks'
import { formatKz, cn } from '@/utils'
import { Search, AlertTriangle, Network } from 'lucide-react'

export default function RedePage() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const { data: results, isLoading } = useNetworkSearch(searched)
  const { data: stats } = useNetworkStats()

  return (
    <AppLayout>
      <TopBar
        title="Rede de Reputação"
        subtitle="Consulte qualquer cliente antes de conceder crédito"
        actions={<LiveBadge />}
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Lojas na rede" value={<span className="text-[#C8A96E]">12.847</span>} />
        <MetricCard label="Clientes rastreados" value="340k" />
        <MetricCard label="Alertas este mês" value={<span className="text-amber-400">4.218</span>} />
        <MetricCard label="Taxa de recuperação" value={<span className="text-green-400">87%</span>} />
      </div>

      {/* Search */}
      <div className="card p-6 mb-5">
        <h3 className="font-display font-bold text-[#F5F3EF] mb-2">Consultar cliente na rede</h3>
        <p className="text-sm text-[#A0A0B0] mb-5">Pesquise pelo nome, telefone ou ID global antes de dar fiado.</p>
        <div className="flex gap-3">
          <div className="search-bar flex-1">
            <Search size={15} className="text-[#6B6B78] flex-shrink-0" />
            <input
              placeholder="Nome, telefone ou ID do cliente..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && setSearched(query)}
            />
          </div>
          <button className="btn-gold px-6" onClick={() => setSearched(query)}>Consultar rede</button>
        </div>

        {/* Results */}
        {isLoading && searched && (
          <div className="mt-5 flex justify-center"><Spinner /></div>
        )}
        {results && results.length === 0 && searched && (
          <div className="mt-5 text-center text-sm text-[#6B6B78]">Nenhum cliente encontrado para "{searched}"</div>
        )}
        {results && results.length > 0 && (
          <div className="mt-5 space-y-3">
            {results.map((customer) => (
              <div key={customer.id} className="bg-[#1C1C20] border border-[#2A2A30] rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <Avatar name={customer.fullName} size="lg" />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div>
                        <p className="font-display font-bold text-lg text-[#F5F3EF]">{customer.fullName}</p>
                        <p className="text-sm text-[#6B6B78]">{customer.neighborhood} · {customer.phone}</p>
                      </div>
                      {customer.riskScore && <ScorePill score={customer.riskScore.score} size="md" />}
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="bg-[#141416] rounded-xl p-3">
                        <p className="text-xs text-[#6B6B78] mb-0.5">Lojas com dívida</p>
                        <p className="font-display font-bold text-xl text-red-400">{customer.networkDebtCount}</p>
                      </div>
                      <div className="bg-[#141416] rounded-xl p-3">
                        <p className="text-xs text-[#6B6B78] mb-0.5">Total em dívida</p>
                        <p className="font-display font-bold text-xl text-[#F5F3EF]">{formatKz(customer.networkTotalDebt)}</p>
                      </div>
                      <div className="bg-[#141416] rounded-xl p-3">
                        <p className="text-xs text-[#6B6B78] mb-0.5">Risco</p>
                        {customer.riskScore && <RiskBadge level={customer.riskScore.riskLevel} />}
                      </div>
                    </div>
                    {customer.storesWithDebt.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-[#6B6B78]">Lojas:</span>
                        {customer.storesWithDebt.map(s => (
                          <span key={s} className="badge badge-red">{s}</span>
                        ))}
                      </div>
                    )}
                    {customer.networkDebtCount > 0 && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-red-400 font-semibold">
                        <AlertTriangle size={14} />
                        Alto risco — Não recomendado conceder crédito
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Network risk alerts */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A30]">
          <h3 className="font-display font-bold text-[#F5F3EF]">Alertas recentes da rede</h3>
          <span className="badge badge-red">Ao vivo</span>
        </div>
        {[
          { name: 'Francisco Nunes', bairro: 'Cazenga', score: 12, lojas: 4, divida: '78.000 Kz', time: 'Há 1h' },
          { name: 'Beatriz Cardoso', bairro: 'Sambizanga', score: 18, lojas: 2, divida: '32.000 Kz', time: 'Há 3h' },
          { name: 'Henrique Lima', bairro: 'Viana', score: 15, lojas: 5, divida: '95.000 Kz', time: 'Há 1 dia' },
        ].map((a) => (
          <div key={a.name} className="flex items-center gap-4 px-5 py-4 border-b border-[#2A2A30] last:border-none hover:bg-[#1C1C20] transition-colors">
            <Avatar name={a.name} size="sm" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#E8E6E0]">{a.name}</p>
              <p className="text-xs text-[#6B6B78]">{a.bairro}</p>
            </div>
            <ScorePill score={a.score} />
            <span className="text-sm text-red-400 font-semibold">{a.lojas} lojas</span>
            <span className="text-sm text-[#E8E6E0] font-medium">{a.divida}</span>
            <span className="text-xs text-[#6B6B78]">{a.time}</span>
          </div>
        ))}
      </div>
    </AppLayout>
  )
}
