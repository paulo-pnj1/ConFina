'use client'
import { useState, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/utils'
import { useDebounce } from '@/hooks/useDebounce'

interface SearchInputProps {
  placeholder?: string
  onSearch: (value: string) => void
  className?: string
  debounceMs?: number
  autoFocus?: boolean
}

export function SearchInput({
  placeholder = 'Pesquisar...',
  onSearch,
  className,
  debounceMs = 400,
  autoFocus = false,
}: SearchInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const debounced = useDebounce(value, debounceMs)

  // Fire search when debounced value changes
  useState(() => {
    onSearch(debounced)
  })

  const clear = () => {
    setValue('')
    onSearch('')
    inputRef.current?.focus()
  }

  return (
    <div className={cn('search-bar', className)}>
      <Search size={15} className="text-[#6B6B78] flex-shrink-0" />
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
      />
      {value && (
        <button onClick={clear} className="text-[#6B6B78] hover:text-[#E8E6E0] transition-colors flex-shrink-0">
          <X size={14} />
        </button>
      )}
    </div>
  )
}
