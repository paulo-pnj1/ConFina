'use client'
import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html>
      <body className="bg-[#0A0A0B] min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-6xl mb-4">⚠️</p>
          <h1 className="font-display font-bold text-2xl text-[#F5F3EF] mb-2">Algo correu mal</h1>
          <p className="text-[#6B6B78] mb-8 max-w-md">
            Ocorreu um erro inesperado. Por favor tente novamente ou regresse ao dashboard.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              className="bg-[#C8A96E] text-black font-display font-bold px-6 py-2.5 rounded-xl hover:bg-[#E8D5A8] transition-colors"
              onClick={reset}
            >
              Tentar novamente
            </button>
            <a
              href="/dashboard"
              className="bg-transparent border border-[#2A2A30] text-[#E8E6E0] font-display font-semibold px-6 py-2.5 rounded-xl hover:border-[#C8A96E] transition-colors"
            >
              Ir ao Dashboard
            </a>
          </div>
          {error.digest && (
            <p className="text-xs text-[#6B6B78] mt-6 font-mono">Código: {error.digest}</p>
          )}
        </div>
      </body>
    </html>
  )
}
