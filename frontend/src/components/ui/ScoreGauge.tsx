'use client'
import { cn, getScoreColor, getRiskLabel } from '@/utils'
import { RiskLevel } from '@/types'

interface ScoreGaugeProps {
  score: number
  riskLevel?: RiskLevel
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

const SIZES = {
  sm:  { svg: 80,  r: 32, stroke: 8,  textSize: 'text-xl',  labelSize: 'text-[10px]' },
  md:  { svg: 120, r: 48, stroke: 10, textSize: 'text-3xl', labelSize: 'text-xs' },
  lg:  { svg: 160, r: 64, stroke: 12, textSize: 'text-5xl', labelSize: 'text-sm' },
}

const STROKE_COLORS: Record<string, string> = {
  TRUSTED:   '#4CAF7D',
  MEDIUM:    '#E09A3A',
  HIGH:      '#E05555',
  DEFAULTED: '#C43B3B',
}

export function ScoreGauge({ score, riskLevel, size = 'md', showLabel = true, className }: ScoreGaugeProps) {
  const { svg, r, stroke, textSize, labelSize } = SIZES[size]
  const cx = svg / 2
  const cy = svg / 2
  const circumference = 2 * Math.PI * r
  // We use 270° of the circle (¾ arc), starting from bottom-left
  const arcLength = circumference * 0.75
  const fillLength = arcLength * (Math.min(100, Math.max(0, score)) / 100)
  const strokeColor = riskLevel ? STROKE_COLORS[riskLevel] : '#C8A96E'

  return (
    <div className={cn('relative flex flex-col items-center', className)}>
      <svg width={svg} height={svg} viewBox={`0 0 ${svg} ${svg}`} className="rotate-[135deg]">
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#2A2A30"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Fill */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeDasharray={`${fillLength} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
      </svg>
      {/* Score number */}
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: size === 'lg' ? '12px' : size === 'md' ? '8px' : '4px' }}>
        <span className={cn('font-display font-black leading-none', textSize, getScoreColor(score))}>{score}</span>
        {showLabel && riskLevel && (
          <span className={cn('text-[#6B6B78] font-medium mt-0.5', labelSize)}>
            {getRiskLabel(riskLevel)}
          </span>
        )}
      </div>
    </div>
  )
}
