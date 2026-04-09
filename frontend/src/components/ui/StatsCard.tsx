'use client'
import { cn, getScoreColor } from '@/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: string | number | React.ReactNode
  delta?: number        // positive = up, negative = down
  deltaLabel?: string
  sparkline?: number[]  // last N values for mini chart
  className?: string
  onClick?: () => void
}

export function StatsCard({ label, value, delta, deltaLabel, sparkline, className, onClick }: StatsCardProps) {
  const isUp = delta !== undefined && delta > 0
  const isDown = delta !== undefined && delta < 0
  const isFlat = delta === 0

  return (
    <div
      className={cn('metric-card', onClick && 'cursor-pointer hover:border-[#C8A96E]/40 transition-all', className)}
      onClick={onClick}
    >
      <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-semibold mb-2">{label}</p>

      <div className="flex items-end justify-between gap-2">
        <p className="font-display font-bold text-2xl text-[#F5F3EF] leading-none">{value}</p>

        {/* Sparkline */}
        {sparkline && sparkline.length > 1 && (
          <div className="flex items-end gap-0.5 h-8 flex-shrink-0">
            {sparkline.map((v, i) => {
              const max = Math.max(...sparkline)
              const min = Math.min(...sparkline)
              const range = max - min || 1
              const height = Math.max(4, Math.round(((v - min) / range) * 28))
              const isLast = i === sparkline.length - 1
              return (
                <div
                  key={i}
                  className={cn('w-1 rounded-sm', isLast ? 'bg-[#C8A96E]' : 'bg-[#2A2A30]')}
                  style={{ height }}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* Delta */}
      {delta !== undefined && (
        <div className={cn('flex items-center gap-1 mt-1.5 text-xs font-semibold',
          isUp ? 'text-green-400' : isDown ? 'text-red-400' : 'text-[#6B6B78]'
        )}>
          {isUp && <TrendingUp size={12} />}
          {isDown && <TrendingDown size={12} />}
          {isFlat && <Minus size={12} />}
          <span>
            {isUp ? '+' : ''}{delta}{deltaLabel || ''}
          </span>
        </div>
      )}
    </div>
  )
}
