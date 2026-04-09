'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Avatar, DebtStatusBadge, TabBar, Spinner, EmptyState } from '@/components/ui'
import { useDebts, useDashboardStats, useCreateDebt, useCreatePayment } from '@/hooks'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { debtService } from '@/services'
import { formatKz, formatDate, daysUntil, cn } from '@/utils'
import { Plus, X, Shield, Pencil, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Debt } from '@/types'

const STATUS_TABS = [
  { key:'all', label:'Todos' },
  { key:'PENDING', label:'A pagar' },
  { key:'OVERDUE', label:'Em atraso' },
  { key:'DEFAULTED', label:'Incumprimento' },
  { key:'PAID', label:'Pagos' },
]

type ModalMode = 'create' | 'edit' | 'pay' | null

export default function FiadoPage() {
  const [statusTab, setStatusTab] = useState('all')
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<Debt | null>(null)
  const qc = useQueryClient()

  const { data: stats } = useDashboardStats()
  const { data, isLoading } = useDebts({ status: statusTab !== 'all' ? statusTab : undefined, limit: 30 })
  const createDebt = useCreateDebt()
  const createPayment = useCreatePayment()
  const updateDebt = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => debtService.update(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['debts'] }); toast.success('Fiado actualizado!'); closeModal() },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro'),
  })

  const { register: regDebt, handleSubmit: handleDebt, reset: resetDebt, setValue: setDebtVal } = useForm()
  const { register: regPay, handleSubmit: handlePay, reset: resetPay } = useForm()
  const { register: regEdit, handleSubmit: handleEdit, reset: resetEdit, setValue: setEditVal } = useForm()

  const closeModal = () => { setModal(null); setSelected(null); resetDebt(); resetPay(); resetEdit() }
  const openEdit = (debt: Debt, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelected(debt)
    setEditVal('description', debt.description || '')
    setEditVal('dueDate', debt.dueDate ? debt.dueDate.split('T')[0] : '')
    setModal('edit')
  }
  const openPay = (debt: Debt, e: React.MouseEvent) => { e.stopPropagation(); setSelected(debt); setModal('pay') }

  const onCreateDebt = async (values: any) => {
    try {
      const result = await createDebt.mutateAsync({
        ...values, amount: Number(values.amount),
        totalInstallments: Number(values.totalInstallments) || 1,
        isInsured: values.isInsured === 'true',
      })
      if (result.riskWarning) toast.warning(`⚠️ Cliente de alto risco — score abaixo de 45`)
      else toast.success('Fiado registado!')
      closeModal()
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Erro ao registar fiado') }
  }

  const onPayment = async (values: any) => {
    if (!selected) return
    try {
      const result = await createPayment.mutateAsync({ debtId: selected.id, amount: Number(values.amount), method: values.method || 'cash' })
      toast.success(result.isFullyPaid ? '✅ Dívida totalmente paga!' : `Pagamento de ${formatKz(values.amount)} registado`)
      closeModal()
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Erro ao registar pagamento') }
  }

  const onEditDebt = (values: any) => {
    if (!selected) return
    updateDebt.mutate({ id: selected.id, payload: values })
  }

  return (
    <AppLayout>
      <TopBar title="Fiado" subtitle="Gestão de crédito concedido"
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>{ resetDebt(); setModal('create') }}><Plus size={16}/>Novo fiado</button>}
      />

      <div className="grid grid-cols-4 gap-4 mb-5">
        <MetricCard label="Total em aberto" value={formatKz(stats?.totalAmountActive??0)}/>
        <MetricCard label="Activos" value={stats?.totalActive??0}/>
        <MetricCard label="Em atraso" value={<span className="text-amber-400">{stats?.totalOverdue??0}</span>}/>
        <MetricCard label="Incumprimento" value={<span className="text-red-400">{stats?.totalDefaulted??0}</span>}/>
      </div>

      <TabBar tabs={STATUS_TABS} active={statusTab} onChange={setStatusTab}/>
      <div className="mt-4"/>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr>
            {['Cliente','Valor','Restante','Vencimento','Parcelas','Seguro','Estado',''].map(h=>(
              <th key={h} className="table-header text-left">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={8} className="table-cell text-center py-10"><Spinner className="mx-auto"/></td></tr>
            ) : !data?.items?.length ? (
              <tr><td colSpan={8} className="py-10"><EmptyState icon="💳" title="Sem fiados" description="Nenhum crédito com estes filtros."/></td></tr>
            ) : data.items.map(debt=>{
              const days = daysUntil(debt.dueDate)
              return (
                <tr key={debt.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={debt.customer?.fullName??'?'} size="sm"/>
                      <div>
                        <p className="text-sm font-medium">{debt.customer?.fullName}</p>
                        <p className="text-xs text-[#6B6B78]">{debt.customer?.neighborhood}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell font-medium">{formatKz(debt.amount)}</td>
                  <td className="table-cell text-amber-400 font-medium">{formatKz(debt.remainingAmount)}</td>
                  <td className="table-cell">
                    <p className="text-sm">{formatDate(debt.dueDate)}</p>
                    <p className={cn('text-xs',days<0?'text-red-400':days<=3?'text-amber-400':'text-[#6B6B78]')}>
                      {days<0?`${Math.abs(days)}d atraso`:days===0?'Hoje':`${days}d`}
                    </p>
                  </td>
                  <td className="table-cell text-sm text-[#A0A0B0]">{debt.paidInstallments}/{debt.totalInstallments}</td>
                  <td className="table-cell">{debt.isInsured?<span className="badge badge-gold"><Shield size={10} className="mr-1"/>Sim</span>:<span className="badge badge-gray">Não</span>}</td>
                  <td className="table-cell"><DebtStatusBadge status={debt.status}/></td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      {debt.status!=='PAID' && (
                        <button className="text-xs text-green-400 hover:underline font-medium"
                          onClick={e=>openPay(debt,e)}>Pagar</button>
                      )}
                      {debt.status!=='PAID' && (
                        <button className="text-xs text-blue-400 hover:underline font-medium"
                          onClick={e=>openEdit(debt,e)}>Editar</button>
                      )}
                    </div>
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
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Registar novo fiado</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <form onSubmit={handleDebt(onCreateDebt)} className="space-y-4">
              <div><label className="form-label">ID do cliente *</label><input className="form-input" placeholder="ID do cliente" {...regDebt('customerId',{required:true})}/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Valor (Kz) *</label><input type="number" className="form-input" placeholder="Ex: 5000" {...regDebt('amount',{required:true,min:1})}/></div>
                <div><label className="form-label">Data de vencimento *</label><input type="date" className="form-input" {...regDebt('dueDate',{required:true})}/></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Parcelas</label>
                  <select className="form-select" {...regDebt('totalInstallments')}>
                    <option value="1">1x (único)</option><option value="2">2x</option><option value="3">3x</option><option value="4">4x</option>
                  </select>
                </div>
                <div><label className="form-label">Seguro de crédito</label>
                  <select className="form-select" {...regDebt('isInsured')}>
                    <option value="false">Sem seguro</option><option value="true">Activar seguro</option>
                  </select>
                </div>
              </div>
              <div><label className="form-label">Descrição</label><input className="form-input" placeholder="Alimentação, higiene, etc." {...regDebt('description')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createDebt.isPending}>
                  {createDebt.isPending?<Spinner className="mx-auto"/>:'Registar fiado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {modal==='edit' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Editar fiado</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="bg-[#1C1C20] rounded-xl p-3 mb-4">
              <p className="text-sm font-medium text-[#E8E6E0]">{selected.customer?.fullName}</p>
              <p className="text-xs text-[#6B6B78]">Valor: {formatKz(selected.amount)} · Restante: {formatKz(selected.remainingAmount)}</p>
            </div>
            <form onSubmit={handleEdit(onEditDebt)} className="space-y-4">
              <div><label className="form-label">Nova data de vencimento</label><input type="date" className="form-input" {...regEdit('dueDate')}/></div>
              <div><label className="form-label">Descrição</label><input className="form-input" placeholder="Alimentação, higiene..." {...regEdit('description')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={updateDebt.isPending}>
                  {updateDebt.isPending?<Spinner className="mx-auto"/>:'Guardar alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAY MODAL */}
      {modal==='pay' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Registar pagamento</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="bg-[#1C1C20] rounded-xl p-4 mb-5">
              <p className="text-sm font-medium text-[#E8E6E0]">{selected.customer?.fullName}</p>
              <p className="text-xs text-[#6B6B78] mt-0.5">Valor em dívida: <span className="text-amber-400 font-semibold">{formatKz(selected.remainingAmount)}</span></p>
            </div>
            <form onSubmit={handlePay(onPayment)} className="space-y-4">
              <div><label className="form-label">Valor do pagamento (Kz)</label><input type="number" className="form-input" placeholder={String(selected.remainingAmount)} {...regPay('amount',{required:true,min:1})}/></div>
              <div><label className="form-label">Método</label>
                <select className="form-select" {...regPay('method')}>
                  <option value="cash">Numerário</option><option value="mobile_money">Mobile Money</option><option value="bank_transfer">Transferência bancária</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createPayment.isPending}>
                  {createPayment.isPending?<Spinner className="mx-auto"/>:'Confirmar pagamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
