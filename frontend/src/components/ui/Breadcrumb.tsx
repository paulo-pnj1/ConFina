'use client'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/utils'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn('flex items-center gap-1.5 text-sm mb-4', className)}>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={13} className="text-[#2A2A30]" />}
          {item.href && i < items.length - 1 ? (
            <Link href={item.href} className="text-[#6B6B78] hover:text-[#C8A96E] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className={cn(i === items.length - 1 ? 'text-[#E8E6E0] font-medium' : 'text-[#6B6B78]')}>
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}
