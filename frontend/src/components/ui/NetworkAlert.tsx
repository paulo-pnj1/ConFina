'use client'
import { AlertTriangle, X, ExternalLink } from 'lucide-react'
import { cn } from '@/utils'
import { NetworkResult } from '@/types'
import { formatKz } from '@/utils'
import Link from 'next/link'

interface NetworkAlertProps {
  customer: NetworkResult
  onDismiss?: () => void
}

export function NetworkAlert({ customer, onDismiss }: NetworkAlertProps) {
  const isHighRisk = (customer.riskScore?.score ?? 100) < 45
  const hasNetworkDebts = customer.networkDebtCount > 0

  if (!isHighRisk && !hasNetworkDebts) return null

  return (
    <div className={cn(
      'border rounded-2xl p-4 mb-4',
      hasNetworkDebts ? 'bg-red-500/10 border-red-500/30' : 'bg-amber-500/10 border-amber-500/30',
    )}>
      <div className="flex items-start gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
          hasNetworkDebts ? 'bg-red-500/20' : 'bg-amber-500/20'
        )}>
          <AlertTriangle size={16} className={hasNetworkDebts ? 'text-red-400' : 'text-amber-400'} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className={cn('font-display font-bold text-sm',
              hasNetworkDebts ? 'text-red-400' : 'text-amber-400'
            )}>
              {hasNetworkDebts ? '⚠️ Cliente com dívidas na rede' : '⚠️ Cliente de médio risco'}
            </p>
            {customer.riskScore && (
              <span className="text-xs text-[#6B6B78]">Score: {customer.riskScore.score}/100</span>
            )}
          </div>

          {hasNetworkDebts && (
            <div className="space-y-1">
              <p className="text-xs text-[#A0A0B0]">
                Este cliente tem dívidas activas em <strong className="text-[#E8E6E0]">{customer.networkDebtCount} {customer.networkDebtCount === 1 ? 'loja' : 'lojas'}</strong> da rede
                {customer.networkTotalDebt > 0 && ` (total: ${formatKz(customer.networkTotalDebt)})`}.
              </p>
              {customer.storesWithDebt.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                  {customer.storesWithDebt.map(s => (
                    <span key={s} className="badge badge-red text-[10px]">{s}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 mt-2">
            <Link
              href={`/rede?search=${customer.phone}`}
              className="text-xs text-[#C8A96E] hover:underline flex items-center gap-1"
            >
              Ver na rede <ExternalLink size={11} />
            </Link>
            {hasNetworkDebts && (
              <span className="text-xs font-bold text-red-400">Não recomendado conceder crédito</span>
            )}
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-[#6B6B78] hover:text-[#A0A0B0] transition-colors flex-shrink-0"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
