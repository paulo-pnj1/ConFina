'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth.store'
import { Spinner } from '@/components/ui'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { login, isLoading } = useAuthStore()
  const [showPwd, setShowPwd] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (values: any) => {
    try {
      await login({ phone: values.phone, password: values.password })
      toast.success('Bem-vindo de volta!')
      router.push('/dashboard')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Credenciais inválidas')
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center p-6">
      {/* Grid bg */}
      <div className="fixed inset-0 opacity-20 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#2A2A30 1px,transparent 1px),linear-gradient(90deg,#2A2A30 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-10 h-10 bg-[#C8A96E] rounded-xl flex items-center justify-center font-display font-black text-black">CI</div>
          <span className="font-display font-bold text-[#F5F3EF] text-lg">Crédito Invisível</span>
        </div>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl text-[#F5F3EF] mb-1">Bem-vindo de volta</h1>
          <p className="text-sm text-[#A0A0B0] mb-7 font-light">Entre na sua conta para gerir os créditos da loja.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Número de telefone</label>
              <input className="form-input" placeholder="9xx xxx xxx" {...register('phone', { required: 'Obrigatório' })} />
              {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone.message as string}</p>}
            </div>
            <div>
              <label className="form-label">Palavra-passe</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-input pr-10"
                  placeholder="••••••••"
                  {...register('password', { required: 'Obrigatório', minLength: { value: 6, message: 'Mínimo 6 caracteres' } })}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B78] hover:text-[#A0A0B0]" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message as string}</p>}
            </div>
            <div className="flex justify-end">
              <a href="#" className="text-xs text-[#C8A96E] hover:underline">Esqueceu a palavra-passe?</a>
            </div>
            <button type="submit" className="btn-gold w-full py-3 text-base" disabled={isLoading}>
              {isLoading ? <Spinner className="mx-auto" /> : 'Entrar na conta'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#2A2A30]" />
            <span className="text-xs text-[#6B6B78]">ou</span>
            <div className="flex-1 h-px bg-[#2A2A30]" />
          </div>

          <Link href="/dashboard" className="btn-outline w-full text-center block py-2.5">
            Ver demo sem conta
          </Link>
        </div>

        <p className="text-center text-sm text-[#6B6B78] mt-6">
          Não tem conta?{' '}
          <Link href="/register" className="text-[#C8A96E] hover:underline">Registar loja gratuitamente</Link>
        </p>
      </div>
    </div>
  )
}
