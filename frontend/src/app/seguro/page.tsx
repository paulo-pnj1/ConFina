'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Spinner, EmptyState } from '@/components/ui'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { insuranceService } from '@/services'
import { formatKz, formatDate, cn } from '@/utils'
import { Shield, Check, X, AlertTriangle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const PLANS = [
  { type:'BASIC', label:'Básico', coverage:30, rate:'2%', color:'badge-gray',
    features:['Score do cliente incluído','Alertas automáticos','Fundo comunitário básico','Prazo até 30 dias'], featured:false },
  { type:'INTERMEDIATE', label:'Intermédio', coverage:60, rate:'4%', color:'badge-blue',
    features:['Tudo do Básico','Análise de risco','Parcelamento protegido','Suporte prioritário','Prazo até 60 dias'], featured:true },
  { type:'PREMIUM', label:'Premium', coverage:100, rate:'8%', color:'badge-gold',
    features:['Tudo do Intermédio','Parceria seguradora','Integração bancária','Gestor dedicado'], featured:false },
]

export default function SeguroPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [showClaim, setShowClaim] = useState<string|null>(null)
  const [selectedPlan, setSelectedPlan] = useState<'BASIC'|'INTERMEDIATE'|'PREMIUM'>('INTERMEDIATE')
  const qc = useQueryClient()

  const { data: policies, isLoading } = useQuery({ queryKey:['insurance'], queryFn: insuranceService.list })
  const { register, handleSubmit, reset } = useForm()

  const createMut = useMutation({
    mutationFn: ({ debtId, type }: any) => insuranceService.create(debtId, type),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['insurance'] }); toast.success('Apólice criada!'); reset(); setShowCreate(false) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao criar apólice'),
  })
  const claimMut = useMutation({
    mutationFn: (id: string) => insuranceService.claim(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['insurance'] }); toast.success('Sinistro acionado com sucesso!'); setShowClaim(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao acionar sinistro'),
  })

  const onCreate = (values: any) => createMut.mutate({ debtId: values.debtId, type: selectedPlan })

  const active = policies?.filter((p:any) => p.status === 'ACTIVE')?.length ?? 0
  const claimed = policies?.filter((p:any) => p.status === 'CLAIMED')?.length ?? 0

  return (
    <AppLayout>
      <TopBar title="Seguro de Crédito" subtitle="Proteja os seus fiados"
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>setShowCreate(true)}><Shield size={15}/>Activar seguro</button>}
      />

      <div className="grid grid-cols-4 gap-4 mb-7">
        <MetricCard label="Apólices activas" value={<span className="text-[#C8A96E]">{active}</span>}/>
        <MetricCard label="Sinistros pagos" value={<span className="text-green-400">{claimed}</span>}/>
        <MetricCard label="Total apólices" value={policies?.length??0}/>
        <MetricCard label="Cobertura média" value="60%"/>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-3 gap-5 mb-7">
        {PLANS.map(plan => (
          <div key={plan.type} className={cn('card p-6 flex flex-col gap-3 relative transition-all', plan.featured&&'border-[#C8A96E]')}>
            {plan.featured && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#C8A96E] text-black text-xs font-display font-bold px-4 py-1 rounded-full">Mais popular</div>}
            <div>
              <p className="text-xs text-[#6B6B78] uppercase tracking-widest font-bold mb-1">{plan.label}</p>
              <p className={cn('font-display font-bold text-5xl', plan.featured?'text-[#C8A96E]':'text-[#F5F3EF]')}>{plan.coverage}%</p>
              <p className="text-xs text-[#6B6B78] mt-0.5">cobertura · taxa {plan.rate}</p>
            </div>
            <ul className="space-y-2 flex-1">
              {plan.features.map(f=>(
                <li key={f} className="flex items-center gap-2 text-sm text-[#A0A0B0]">
                  <div className="w-4 h-4 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0"><Check size={9} className="text-green-400"/></div>{f}
                </li>
              ))}
            </ul>
            <button
              className={plan.featured?'btn-gold mt-2':'btn-outline mt-2'}
              onClick={()=>{ setSelectedPlan(plan.type as any); setShowCreate(true) }}>
              Activar {plan.label}
            </button>
          </div>
        ))}
      </div>

      {/* Policies table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2A2A30]">
          <h3 className="font-display font-bold text-[#F5F3EF]">Apólices activas</h3>
        </div>
        {isLoading ? (
          <div className="p-8 flex justify-center"><Spinner/></div>
        ) : !policies?.length ? (
          <EmptyState icon="🛡️" title="Sem apólices" description="Active o seguro ao criar um fiado ou aqui."/>
        ) : (
          <table className="w-full">
            <thead><tr>{['Cliente','Tipo','Cobertura','Prémio','Estado',''].map(h=><th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
            <tbody>
              {policies.map((p:any)=>(
                <tr key={p.id} className="table-row">
                  <td className="table-cell text-sm">{p.debt?.customer?.fullName||'—'}</td>
                  <td className="table-cell"><span className="badge badge-gold">{p.type}</span></td>
                  <td className="table-cell font-medium text-[#C8A96E]">{Number(p.coveragePercentage)}%</td>
                  <td className="table-cell">{formatKz(p.premium)}</td>
                  <td className="table-cell">
                    <span className={cn('badge', p.status==='ACTIVE'?'badge-green':p.status==='CLAIMED'?'badge-amber':'badge-gray')}>{p.status}</span>
                  </td>
                  <td className="table-cell">
                    {p.status==='ACTIVE' && (
                      <button className="text-xs text-amber-400 hover:underline" onClick={()=>setShowClaim(p.id)}>Acionar sinistro</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={()=>setShowCreate(false)}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Activar seguro de crédito</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={()=>setShowCreate(false)}><X size={16}/></button>
            </div>
            <div className="bg-[#1C1C20] rounded-xl p-3 mb-4">
              <p className="text-xs text-[#6B6B78] mb-1">Plano seleccionado</p>
              <p className="font-display font-bold text-[#C8A96E]">{PLANS.find(p=>p.type===selectedPlan)?.label} — {PLANS.find(p=>p.type===selectedPlan)?.coverage}% cobertura</p>
            </div>
            <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
              <div><label className="form-label">ID da dívida *</label><input className="form-input" placeholder="ID do fiado a segurar" {...register('debtId',{required:true})}/></div>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                <p className="text-xs text-amber-400"><AlertTriangle size={12} className="inline mr-1"/>Taxa de {PLANS.find(p=>p.type===selectedPlan)?.rate} do valor da dívida será cobrada como prémio.</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={()=>setShowCreate(false)}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createMut.isPending}>
                  {createMut.isPending?<Spinner className="mx-auto"/>:'Activar apólice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLAIM CONFIRM */}
      {showClaim && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={()=>setShowClaim(null)}>
          <div className="card p-6 w-full max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-[#F5F3EF] mb-3">Acionar sinistro</h3>
            <p className="text-sm text-[#A0A0B0] mb-5">Confirmas que o cliente entrou em incumprimento e queres acionar o seguro para recuperar o valor coberto?</p>
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={()=>setShowClaim(null)}>Cancelar</button>
              <button className="btn-gold flex-1" onClick={()=>claimMut.mutate(showClaim)} disabled={claimMut.isPending}>
                {claimMut.isPending?<Spinner className="mx-auto"/>:'Confirmar sinistro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
