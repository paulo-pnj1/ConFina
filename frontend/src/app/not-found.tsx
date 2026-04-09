import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
      <div className="text-center">
        <p className="text-8xl font-display font-black text-[#2A2A30] mb-4">404</p>
        <h1 className="font-display font-bold text-2xl text-[#F5F3EF] mb-2">Página não encontrada</h1>
        <p className="text-[#6B6B78] mb-8">A página que procura não existe ou foi movida.</p>
        <Link href="/dashboard" className="btn-gold px-8 py-3">
          Voltar ao Dashboard
        </Link>
      </div>
    </div>
  )
}
