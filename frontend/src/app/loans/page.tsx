'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Avatar, ScorePill, Spinner, EmptyState } from '@/components/ui'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { loanService } from '@/services'
import { formatKz, formatDate, daysUntil, cn } from '@/utils'
import { Plus, X, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Loan } from '@/types'

const STATUS_COLORS: Record<string,string> = { PENDING:'badge-gray', ACTIVE:'badge-blue', PAID:'badge-green', DEFAULTED:'badge-red' }
const STATUS_LABELS: Record<string,string> = { PENDING:'Pendente', ACTIVE:'Activo', PAID:'Pago', DEFAULTED:'Incumprimento' }

type ModalMode = 'create' | 'repay' | 'default' | null

export default function LoansPage() {
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<Loan | null>(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey:['loans'], queryFn: ()=>loanService.list() })
  const { register, handleSubmit, reset } = useForm()

  const createMut = useMutation({
    mutationFn: loanService.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['loans'] }); toast.success('Microcrédito aprovado!'); reset(); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro — verifique se o score do cliente é ≥ 45'),
  })
  const repayMut = useMutation({
    mutationFn: loanService.repay,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['loans'] }); toast.success('✅ Empréstimo marcado como pago! Score actualizado.'); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro'),
  })
  const defaultMut = useMutation({
    mutationFn: loanService.markDefaulted,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['loans'] }); toast.error('Empréstimo marcado como incumprimento. Score penalizado.'); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro'),
  })

  const loans: Loan[] = data?.items ?? []
  const closeModal = () => { setModal(null); setSelected(null); reset() }

  return (
    <AppLayout>
      <TopBar title="Microcrédito" subtitle="Gestão de empréstimos"
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>{ reset(); setModal('create') }}><Plus size={16}/>Novo empréstimo</button>}
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Activos" value={loans.filter(l=>l.status==='ACTIVE').length}/>
        <MetricCard label="Total emprestado" value={formatKz(loans.reduce((s,l)=>s+Number(l.principal),0))}/>
        <MetricCard label="Pagos" value={<span className="text-green-400">{loans.filter(l=>l.status==='PAID').length}</span>}/>
        <MetricCard label="Incumprimento" value={<span className="text-red-400">{loans.filter(l=>l.status==='DEFAULTED').length}</span>}/>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr>{['Cliente','Principal','Total c/ juros','Taxa','Vencimento','Estado','Acções'].map(h=><th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="table-cell text-center py-10"><Spinner className="mx-auto"/></td></tr>
            ) : !loans.length ? (
              <tr><td colSpan={7} className="py-10"><EmptyState icon="💰" title="Sem empréstimos" description="Score mínimo 45 para aprovar microcrédito."/></td></tr>
            ) : loans.map(loan=>{
              const days = daysUntil(loan.dueDate)
              return (
                <tr key={loan.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={loan.customer?.fullName??'?'} size="sm"/>
                      <div><p className="text-sm font-medium">{loan.customer?.fullName}</p><p className="text-xs text-[#6B6B78]">{loan.customer?.phone}</p></div>
                    </div>
                  </td>
                  <td className="table-cell font-medium">{formatKz(loan.principal)}</td>
                  <td className="table-cell text-amber-400 font-medium">{formatKz(loan.totalAmount)}</td>
                  <td className="table-cell text-sm text-[#A0A0B0]">{Number(loan.interestRate)}%</td>
                  <td className="table-cell">
                    <p className="text-sm">{formatDate(loan.dueDate)}</p>
                    {loan.status==='ACTIVE'&&<p className={cn('text-xs',days<0?'text-red-400':days<=7?'text-amber-400':'text-[#6B6B78]')}>{days<0?`${Math.abs(days)}d atraso`:`${days}d`}</p>}
                  </td>
                  <td className="table-cell"><span className={cn('badge',STATUS_COLORS[loan.status])}>{STATUS_LABELS[loan.status]}</span></td>
                  <td className="table-cell">
                    {loan.status==='ACTIVE' && (
                      <div className="flex items-center gap-2">
                        <button className="text-xs text-green-400 hover:underline font-medium" onClick={()=>{setSelected(loan);setModal('repay')}}>Pago</button>
                        <button className="text-xs text-red-400 hover:underline font-medium" onClick={()=>{setSelected(loan);setModal('default')}}>Default</button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* CREATE MODAL */}
      {modal==='create' && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-lg" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Novo microcrédito</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-4">
              <AlertTriangle size={15} className="text-amber-400 flex-shrink-0"/>
              <p className="text-xs text-amber-400">Score mínimo de <strong>45/100</strong> obrigatório para aprovação.</p>
            </div>
            <form onSubmit={handleSubmit(v=>createMut.mutate({...v,principal:Number(v.principal),interestRate:Number(v.interestRate)}))} className="space-y-4">
              <div><label className="form-label">ID do cliente *</label><input className="form-input" placeholder="UUID do cliente" {...register('customerId',{required:true})}/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Principal (Kz) *</label><input type="number" className="form-input" placeholder="Ex: 50000" {...register('principal',{required:true,min:1000})}/></div>
                <div><label className="form-label">Taxa de juro (%)</label><input type="number" className="form-input" placeholder="Ex: 5" step="0.1" {...register('interestRate',{required:true,min:0,max:30})}/></div>
              </div>
              <div><label className="form-label">Data de vencimento *</label><input type="date" className="form-input" {...register('dueDate',{required:true})}/></div>
              <div><label className="form-label">Notas</label><input className="form-input" placeholder="Motivo do empréstimo..." {...register('notes')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createMut.isPending}>
                  {createMut.isPending?<Spinner className="mx-auto"/>:'Aprovar empréstimo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPAY / DEFAULT CONFIRM */}
      {(modal==='repay'||modal==='default') && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-sm" onClick={e=>e.stopPropagation()}>
            <div className="flex items-start gap-3 mb-5">
              {modal==='repay'
                ? <CheckCircle size={22} className="text-green-400 flex-shrink-0 mt-0.5"/>
                : <XCircle size={22} className="text-red-400 flex-shrink-0 mt-0.5"/>}
              <div>
                <h3 className="font-display font-bold text-lg text-[#F5F3EF]">
                  {modal==='repay'?'Marcar como pago':'Marcar como incumprimento'}
                </h3>
                <p className="text-sm text-[#A0A0B0] mt-1">
                  {selected.customer?.fullName} — {formatKz(selected.totalAmount)}
                  {modal==='repay' ? ' · Score +25' : ' · Score −35, alerta na rede'}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
              <button
                className={modal==='repay'?'btn-gold flex-1':'flex-1 bg-red-500/15 text-red-400 border border-red-500/20 font-display font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-red-500/25 transition-all'}
                onClick={()=> modal==='repay' ? repayMut.mutate(selected.id) : defaultMut.mutate(selected.id)}
                disabled={repayMut.isPending||defaultMut.isPending}>
                {repayMut.isPending||defaultMut.isPending?<Spinner className="mx-auto"/>:'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
