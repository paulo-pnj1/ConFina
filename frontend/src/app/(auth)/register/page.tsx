'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth.store'
import { Spinner } from '@/components/ui'
import { cn } from '@/utils'
import { Check } from 'lucide-react'

const STORE_TYPES = [
  { value: 'mercearia', label: 'Mercearia / Mini-mercado', icon: '🛒' },
  { value: 'restaurante', label: 'Restaurante / Cantina', icon: '🍽️' },
  { value: 'roupa', label: 'Loja de roupa', icon: '👗' },
  { value: 'farmacia', label: 'Farmácia / Saúde', icon: '💊' },
  { value: 'oficina', label: 'Oficina / Serviços', icon: '🔧' },
  { value: 'outro', label: 'Outro tipo', icon: '🏪' },
]

export default function RegisterPage() {
  const router = useRouter()
  const { register: authRegister, isLoading } = useAuthStore()
  const [step, setStep] = useState(0)
  const [storeType, setStoreType] = useState('mercearia')
  const { register, handleSubmit, getValues, formState: { errors } } = useForm()

  const steps = [
    { label: 'Tipo de negócio' },
    { label: 'Dados da loja' },
    { label: 'Conta de acesso' },
  ]

  const onSubmit = async (values: any) => {
    try {
      await authRegister({
        name: values.name,
        phone: values.phone,
        password: values.password,
        storeName: values.storeName,
        storeType,
        neighborhood: values.neighborhood,
        city: values.city || 'Luanda',
      })
      toast.success('Conta criada com sucesso! Bem-vindo ao Crédito Invisível!')
      router.push('/dashboard')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao criar conta')
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center p-6">
      <div className="fixed inset-0 opacity-20 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#2A2A30 1px,transparent 1px),linear-gradient(90deg,#2A2A30 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="w-full max-w-lg relative">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 bg-[#C8A96E] rounded-xl flex items-center justify-center font-display font-black text-black">CI</div>
          <span className="font-display font-bold text-[#F5F3EF] text-lg">Crédito Invisível</span>
        </div>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl text-[#F5F3EF] mb-1">Registar a sua loja</h1>
          <p className="text-sm text-[#A0A0B0] mb-6 font-light">Gratuitamente. Em menos de 2 minutos.</p>

          {/* Steps indicator */}
          <div className="flex items-center gap-2 mb-7">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2 flex-1 last:flex-none">
                <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0 transition-all',
                  i < step ? 'bg-green-500 text-white' : i === step ? 'bg-[#C8A96E] text-black' : 'bg-[#2A2A30] text-[#6B6B78]'
                )}>
                  {i < step ? <Check size={12} /> : i + 1}
                </div>
                <span className={cn('text-xs font-medium', i === step ? 'text-[#E8E6E0]' : 'text-[#6B6B78]')}>{s.label}</span>
                {i < steps.length - 1 && <div className={cn('flex-1 h-px', i < step ? 'bg-green-500/40' : 'bg-[#2A2A30]')} />}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 0: Store type */}
            {step === 0 && (
              <div>
                <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-bold mb-3">Tipo de negócio</p>
                <div className="grid grid-cols-2 gap-2.5 mb-6">
                  {STORE_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.value}
                      onClick={() => setStoreType(t.value)}
                      className={cn('border rounded-xl p-3.5 text-left transition-all',
                        storeType === t.value ? 'border-[#C8A96E] bg-[#C8A96E]/10' : 'border-[#2A2A30] hover:border-[#3A3A42]'
                      )}
                    >
                      <div className="text-2xl mb-1.5">{t.icon}</div>
                      <div className={cn('text-xs font-display font-bold', storeType === t.value ? 'text-[#C8A96E]' : 'text-[#E8E6E0]')}>{t.label}</div>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn-gold w-full py-3" onClick={() => setStep(1)}>Continuar →</button>
              </div>
            )}

            {/* Step 1: Store data */}
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-bold mb-3">Dados da loja</p>
                <div>
                  <label className="form-label">Nome da loja</label>
                  <input className="form-input" placeholder="Ex: Mercearia São João" {...register('storeName', { required: true })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">Bairro</label>
                    <input className="form-input" placeholder="Ex: Rangel" {...register('neighborhood', { required: true })} />
                  </div>
                  <div>
                    <label className="form-label">Cidade</label>
                    <select className="form-select" {...register('city')}>
                      <option>Luanda</option><option>Benguela</option><option>Huambo</option><option>Outra</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" className="btn-outline flex-1 py-2.5" onClick={() => setStep(0)}>← Voltar</button>
                  <button type="button" className="btn-gold flex-[2] py-2.5" onClick={() => setStep(2)}>Continuar →</button>
                </div>
              </div>
            )}

            {/* Step 2: Account */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-bold mb-3">Conta de acesso</p>
                <div>
                  <label className="form-label">Nome do responsável</label>
                  <input className="form-input" placeholder="Nome completo" {...register('name', { required: true })} />
                </div>
                <div>
                  <label className="form-label">Número de telefone</label>
                  <input className="form-input" placeholder="9xx xxx xxx" {...register('phone', { required: true })} />
                  <p className="text-xs text-[#6B6B78] mt-1">Será o seu nome de utilizador</p>
                </div>
                <div>
                  <label className="form-label">Palavra-passe</label>
                  <input type="password" className="form-input" placeholder="Mínimo 8 caracteres" {...register('password', { required: true, minLength: 8 })} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" className="btn-outline flex-1 py-2.5" onClick={() => setStep(1)}>← Voltar</button>
                  <button type="submit" className="btn-gold flex-[2] py-2.5" disabled={isLoading}>
                    {isLoading ? <Spinner className="mx-auto" /> : 'Criar conta gratuitamente'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        <p className="text-center text-sm text-[#6B6B78] mt-6">
          Já tem conta?{' '}
          <Link href="/login" className="text-[#C8A96E] hover:underline">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
