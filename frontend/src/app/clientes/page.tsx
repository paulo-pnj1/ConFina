'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { Avatar, ScorePill, RiskBadge, MetricCard, TabBar, Spinner, EmptyState } from '@/components/ui'
import { useCustomers, useCreateCustomer } from '@/hooks'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { customerService } from '@/services'
import { cn, formatDate } from '@/utils'
import { Search, Plus, X, Pencil, Trash2, Eye } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Customer } from '@/types'
import Link from 'next/link'

const RISK_TABS = [
  { key: 'all', label: 'Todos' },
  { key: 'TRUSTED', label: 'Confiáveis' },
  { key: 'MEDIUM', label: 'Médio risco' },
  { key: 'HIGH', label: 'Alto risco' },
  { key: 'DEFAULTED', label: 'Incumprimento' },
]

type ModalMode = 'create' | 'edit' | 'view' | 'delete' | null

export default function ClientesPage() {
  const [search, setSearch] = useState('')
  const [riskTab, setRiskTab] = useState('all')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<Customer | null>(null)
  const qc = useQueryClient()

  const { data, isLoading } = useCustomers({
    search: search || undefined,
    riskLevel: riskTab !== 'all' ? riskTab : undefined,
    page, limit: 12,
  })

  const createMut = useCreateCustomer()
  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => customerService.update(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Cliente actualizado!'); closeModal() },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao actualizar'),
  })
  const deleteMut = useMutation({
    mutationFn: (id: string) => customerService.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Cliente eliminado.'); closeModal() },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao eliminar'),
  })

  const { register, handleSubmit, reset, setValue } = useForm()

  const openCreate = () => { reset(); setModal('create') }
  const openEdit = (c: Customer, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setSelected(c)
    setValue('fullName', c.fullName)
    setValue('phone', c.phone)
    setValue('neighborhood', c.neighborhood)
    setValue('city', c.city || 'Luanda')
    setValue('notes', c.notes || '')
    setModal('edit')
  }
  const openDelete = (c: Customer, e: React.MouseEvent) => { e.stopPropagation(); setSelected(c); setModal('delete') }
  const openView = (c: Customer) => { setSelected(c); setModal('view') }
  const closeModal = () => { setModal(null); setSelected(null); reset() }

  const onSubmit = async (values: any) => {
    if (modal === 'create') {
      try {
        await createMut.mutateAsync(values)
        toast.success('Cliente registado!')
        closeModal()
      } catch (err: any) { toast.error(err?.response?.data?.message || 'Erro ao registar') }
    } else if (modal === 'edit' && selected) {
      updateMut.mutate({ id: selected.id, payload: values })
    }
  }

  return (
    <AppLayout>
      <TopBar title="Clientes" subtitle={`${data?.meta?.total ?? 0} clientes registados`}
        actions={<button className="btn-gold flex items-center gap-2" onClick={openCreate}><Plus size={16}/>Novo cliente</button>}
      />

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="search-bar w-72">
          <Search size={15} className="text-[#6B6B78] flex-shrink-0"/>
          <input placeholder="Nome, telefone ou ID..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/>
          {search && <button onClick={()=>setSearch('')}><X size={13} className="text-[#6B6B78]"/></button>}
        </div>
        <TabBar tabs={RISK_TABS} active={riskTab} onChange={k=>{setRiskTab(k);setPage(1)}}/>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({length:6}).map((_,i)=>(
            <div key={i} className="card p-5 space-y-3">
              <div className="flex items-center gap-3"><div className="skeleton w-10 h-10 rounded-full"/><div className="flex-1"><div className="skeleton h-4 w-32 mb-1.5"/><div className="skeleton h-3 w-20"/></div></div>
              <div className="skeleton h-16 rounded-lg"/>
            </div>
          ))}
        </div>
      ) : !data?.items?.length ? (
        <EmptyState icon="👤" title="Nenhum cliente encontrado" description="Ajuste os filtros ou registe um novo cliente."
          action={<button className="btn-gold" onClick={openCreate}>Registar cliente</button>}/>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {data.items.map(customer=>(
            <div key={customer.id} className="card p-5 cursor-pointer hover:border-[#C8A96E]/40 transition-all group" onClick={()=>openView(customer)}>
              <div className="flex items-center gap-3 mb-4">
                <Avatar name={customer.fullName} size="md"/>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-[#F5F3EF] truncate">{customer.fullName}</p>
                  <p className="text-xs text-[#6B6B78]">{customer.neighborhood} · {customer.phone}</p>
                </div>
                {customer.riskScore && <ScorePill score={customer.riskScore.score}/>}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[#2A2A30]">
                <div><p className="text-[#6B6B78] mb-0.5">Risco</p>{customer.riskScore ? <RiskBadge level={customer.riskScore.riskLevel}/> : <span className="text-[#6B6B78]">—</span>}</div>
                <div><p className="text-[#6B6B78] mb-0.5">Dívidas activas</p><p className="font-medium text-[#E8E6E0]">{customer.debts?.filter(d=>d.status!=='PAID').length??0}</p></div>
              </div>
              <div className="flex gap-1 mt-3 pt-3 border-t border-[#2A2A30] opacity-0 group-hover:opacity-100 transition-opacity">
                <Link href={`/clientes/${customer.id}`} onClick={e=>e.stopPropagation()}
                  className="flex-1 flex items-center justify-center gap-1 text-xs text-[#A0A0B0] hover:text-[#C8A96E] py-1.5 rounded-lg hover:bg-[#1C1C20] transition-all">
                  <Eye size={12}/>Ver
                </Link>
                <button onClick={e=>openEdit(customer,e)}
                  className="flex-1 flex items-center justify-center gap-1 text-xs text-[#A0A0B0] hover:text-blue-400 py-1.5 rounded-lg hover:bg-[#1C1C20] transition-all">
                  <Pencil size={12}/>Editar
                </button>
                <button onClick={e=>openDelete(customer,e)}
                  className="flex-1 flex items-center justify-center gap-1 text-xs text-[#A0A0B0] hover:text-red-400 py-1.5 rounded-lg hover:bg-[#1C1C20] transition-all">
                  <Trash2 size={12}/>Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <div className="flex justify-center mt-6 gap-2">
          {Array.from({length:data.meta.totalPages}).map((_,i)=>(
            <button key={i} onClick={()=>setPage(i+1)} className={cn('w-8 h-8 rounded-lg text-xs font-display font-bold',i+1===page?'bg-[#C8A96E] text-black':'bg-[#1C1C20] text-[#A0A0B0] hover:bg-[#2A2A30]')}>{i+1}</button>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {(modal==='create'||modal==='edit') && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-lg" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">{modal==='create'?'Registar novo cliente':'Editar cliente'}</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div><label className="form-label">Nome completo *</label><input className="form-input" placeholder="Ex: Manuel Kinjango" {...register('fullName',{required:true})}/></div>
              <div>
                <label className="form-label">Telefone *</label>
                <input className="form-input" placeholder="9xx xxx xxx" disabled={modal==='edit'} {...register('phone',{required:true})}/>
                {modal==='edit' && <p className="text-xs text-[#6B6B78] mt-1">O telefone não pode ser alterado</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Bairro *</label><input className="form-input" placeholder="Ex: Rangel" {...register('neighborhood',{required:true})}/></div>
                <div><label className="form-label">Cidade</label>
                  <select className="form-select" {...register('city')}>
                    <option>Luanda</option><option>Benguela</option><option>Huambo</option><option>Outra</option>
                  </select>
                </div>
              </div>
              <div><label className="form-label">Notas internas</label><textarea className="form-input resize-none h-20" placeholder="Observações, comportamento, referências..." {...register('notes')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createMut.isPending||updateMut.isPending}>
                  {createMut.isPending||updateMut.isPending ? <Spinner className="mx-auto"/> : modal==='create'?'Registar cliente':'Guardar alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modal==='view' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-lg" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Perfil do cliente</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="flex items-center gap-4 mb-5">
              <Avatar name={selected.fullName} size="lg"/>
              <div>
                <p className="font-display font-bold text-xl text-[#F5F3EF]">{selected.fullName}</p>
                <p className="text-sm text-[#6B6B78]">{selected.neighborhood} · {selected.phone}</p>
                <p className="text-xs text-[#6B6B78] font-mono mt-0.5">{selected.globalId}</p>
              </div>
              {selected.riskScore && <ScorePill score={selected.riskScore.score} size="md"/>}
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <MetricCard label="Score" value={<span className={selected.riskScore?.score>=75?'text-green-400':selected.riskScore?.score>=45?'text-amber-400':'text-red-400'}>{selected.riskScore?.score??'—'}</span>}/>
              <MetricCard label="Pagamentos" value={selected.riskScore?.totalPaid??0}/>
              <MetricCard label="Atrasos" value={<span className="text-red-400">{selected.riskScore?.totalOverdue??0}</span>}/>
            </div>
            {selected.notes && <div className="bg-[#1C1C20] rounded-xl p-3 mb-4"><p className="text-xs text-[#6B6B78] mb-1">Notas</p><p className="text-sm text-[#A0A0B0]">{selected.notes}</p></div>}
            <div className="flex gap-3">
              <Link href={`/clientes/${selected.id}`} className="btn-gold flex-1 text-center" onClick={closeModal}>Ver detalhe completo</Link>
              <button className="btn-outline flex-1" onClick={()=>{closeModal();setTimeout(()=>openEdit(selected),50)}}>Editar</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {modal==='delete' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Eliminar cliente</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-5">
              <Trash2 size={18} className="text-red-400 mt-0.5 flex-shrink-0"/>
              <p className="text-sm text-[#A0A0B0]">Tens a certeza que queres eliminar <strong className="text-[#E8E6E0]">{selected.fullName}</strong>? Todo o histórico será apagado permanentemente.</p>
            </div>
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
              <button className="flex-1 bg-red-500/15 text-red-400 border border-red-500/20 font-display font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-red-500/25 transition-all"
                onClick={()=>deleteMut.mutate(selected.id)} disabled={deleteMut.isPending}>
                {deleteMut.isPending?<Spinner className="mx-auto"/>:'Sim, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
