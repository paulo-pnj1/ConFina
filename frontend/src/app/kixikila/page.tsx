'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Avatar, Spinner, EmptyState } from '@/components/ui'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { kixikilaService } from '@/services'
import { formatKz, formatDate, cn } from '@/utils'
import { Plus, X, UserPlus, DollarSign } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { KixikilaGroup } from '@/types'

type ModalMode = 'createGroup' | 'addMember' | 'recordPayment' | null

export default function KixikilaPage() {
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<KixikilaGroup | null>(null)
  const qc = useQueryClient()

  const { data: groups, isLoading } = useQuery({ queryKey:['kixikila','groups'], queryFn: kixikilaService.listGroups })
  const { register, handleSubmit, reset } = useForm()

  const createGroupMut = useMutation({
    mutationFn: kixikilaService.createGroup,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['kixikila'] }); toast.success('Grupo criado!'); reset(); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao criar grupo'),
  })
  const addMemberMut = useMutation({
    mutationFn: ({ groupId, payload }: any) => kixikilaService.addMember(groupId, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['kixikila'] }); toast.success('Membro adicionado!'); reset(); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro'),
  })
  const recordPayMut = useMutation({
    mutationFn: kixikilaService.recordPayment,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['kixikila'] }); toast.success('Pagamento registado!'); reset(); setModal(null) },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro'),
  })

  const activeGroups = groups?.filter((g:KixikilaGroup) => g.status === 'ACTIVE') ?? []
  const closeModal = () => { setModal(null); setSelected(null); reset() }

  return (
    <AppLayout>
      <TopBar title="Kixikila" subtitle="Poupança colectiva rotativa"
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>{ reset(); setModal('createGroup') }}><Plus size={16}/>Novo grupo</button>}
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Grupos activos" value={<span className="text-[#C8A96E]">{activeGroups.length}</span>}/>
        <MetricCard label="Total membros" value={groups?.reduce((s:number,g:KixikilaGroup)=>s+(g.members?.length??0),0)??0}/>
        <MetricCard label="Concluídos" value={<span className="text-green-400">{groups?.filter((g:KixikilaGroup)=>g.status==='COMPLETED').length??0}</span>}/>
        <MetricCard label="Contribuição total" value={formatKz(activeGroups.reduce((s:number,g:any)=>s+Number(g.contributionAmount),0))}/>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner className="w-8 h-8"/></div>
      ) : !groups?.length ? (
        <EmptyState icon="🤝" title="Sem grupos kixikila"
          description="Crie o primeiro grupo de poupança colectiva."
          action={<button className="btn-gold" onClick={()=>setModal('createGroup')}>Criar grupo</button>}/>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {groups.map((group:KixikilaGroup) => (
            <div key={group.id} className="card p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-[#F5F3EF]">{group.name}</h3>
                  <p className="text-xs text-[#6B6B78] mt-0.5 capitalize">{group.cycleType==='monthly'?'Mensal':'Semanal'}</p>
                </div>
                <span className={cn('badge', group.status==='ACTIVE'?'badge-green':group.status==='COMPLETED'?'badge-blue':'badge-gray')}>
                  {group.status==='ACTIVE'?'Activo':group.status==='COMPLETED'?'Concluído':'Cancelado'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-[#1C1C20] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#6B6B78] mb-1">Contribuição</p>
                  <p className="font-display font-bold text-sm text-[#C8A96E]">{formatKz(group.contributionAmount)}</p>
                </div>
                <div className="bg-[#1C1C20] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#6B6B78] mb-1">Ciclo</p>
                  <p className="font-display font-bold text-sm text-[#F5F3EF]">{group.currentCycle}/{group.totalCycles}</p>
                </div>
                <div className="bg-[#1C1C20] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#6B6B78] mb-1">Membros</p>
                  <p className="font-display font-bold text-sm text-[#F5F3EF]">{group.members?.length??0}</p>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-[#6B6B78] mb-1.5">
                  <span>Progresso</span>
                  <span>{Math.round((group.currentCycle/group.totalCycles)*100)}%</span>
                </div>
                <div className="h-1.5 bg-[#2A2A30] rounded-full overflow-hidden">
                  <div className="h-full bg-[#C8A96E] rounded-full" style={{width:`${(group.currentCycle/group.totalCycles)*100}%`}}/>
                </div>
              </div>

              {/* Avatars */}
              {group.members && group.members.length > 0 && (
                <div className="flex -space-x-2 mb-4">
                  {group.members.slice(0,5).map((m:any)=>(
                    <div key={m.id} className="w-7 h-7 rounded-full border-2 border-[#141416] bg-[#C8A96E]/20 flex items-center justify-center text-[10px] font-display font-bold text-[#C8A96E]">
                      {m.customer?.fullName?.charAt(0)??'?'}
                    </div>
                  ))}
                  {group.members.length>5&&<div className="w-7 h-7 rounded-full border-2 border-[#141416] bg-[#2A2A30] flex items-center justify-center text-[10px] text-[#6B6B78]">+{group.members.length-5}</div>}
                </div>
              )}

              {/* Actions */}
              {group.status==='ACTIVE' && (
                <div className="flex gap-2 pt-3 border-t border-[#2A2A30]">
                  <button className="flex-1 flex items-center justify-center gap-1.5 text-xs text-[#A0A0B0] hover:text-[#C8A96E] py-2 rounded-lg hover:bg-[#1C1C20] transition-all"
                    onClick={()=>{setSelected(group);setModal('addMember')}}>
                    <UserPlus size={13}/>Adicionar membro
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 text-xs text-[#A0A0B0] hover:text-green-400 py-2 rounded-lg hover:bg-[#1C1C20] transition-all"
                    onClick={()=>{setSelected(group);setModal('recordPayment')}}>
                    <DollarSign size={13}/>Registar pagamento
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {modal==='createGroup' && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-lg" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Criar grupo kixikila</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <form onSubmit={handleSubmit(v=>createGroupMut.mutate({...v,contributionAmount:Number(v.contributionAmount),totalCycles:Number(v.totalCycles)}))} className="space-y-4">
              <div><label className="form-label">Nome do grupo *</label><input className="form-input" placeholder="Ex: Grupo Rangel Abril 2026" {...register('name',{required:true})}/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Tipo de ciclo</label>
                  <select className="form-select" {...register('cycleType')}>
                    <option value="monthly">Mensal</option><option value="weekly">Semanal</option>
                  </select>
                </div>
                <div><label className="form-label">Nº de ciclos *</label><input type="number" className="form-input" placeholder="Ex: 10" {...register('totalCycles',{required:true,min:2})}/></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">Contribuição (Kz) *</label><input type="number" className="form-input" placeholder="Ex: 5000" {...register('contributionAmount',{required:true,min:100})}/></div>
                <div><label className="form-label">Data de início</label><input type="date" className="form-input" {...register('startDate',{required:true})}/></div>
              </div>
              <div><label className="form-label">Descrição</label><input className="form-input" placeholder="Detalhes do grupo..." {...register('description')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={createGroupMut.isPending}>
                  {createGroupMut.isPending?<Spinner className="mx-auto"/>:'Criar grupo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEMBER MODAL */}
      {modal==='addMember' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Adicionar membro — {selected.name}</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <form onSubmit={handleSubmit(v=>addMemberMut.mutate({groupId:selected.id,payload:v}))} className="space-y-4">
              <div><label className="form-label">ID do cliente *</label><input className="form-input" placeholder="UUID do cliente" {...register('customerId',{required:true})}/></div>
              <div><label className="form-label">Posição na fila (ordem de recepção)</label><input type="number" className="form-input" placeholder="Ex: 1" {...register('position',{required:true,min:1})}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={addMemberMut.isPending}>
                  {addMemberMut.isPending?<Spinner className="mx-auto"/>:'Adicionar membro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {modal==='recordPayment' && selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={closeModal}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Registar pagamento — {selected.name}</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={closeModal}><X size={16}/></button>
            </div>
            <div className="bg-[#1C1C20] rounded-xl p-3 mb-4">
              <p className="text-xs text-[#6B6B78] mb-0.5">Contribuição do ciclo</p>
              <p className="font-display font-bold text-[#C8A96E]">{formatKz(selected.contributionAmount)}</p>
            </div>
            <form onSubmit={handleSubmit(v=>recordPayMut.mutate({...v,groupId:selected.id,amount:Number(v.amount)||Number(selected.contributionAmount)}))} className="space-y-4">
              <div><label className="form-label">ID do membro *</label><input className="form-input" placeholder="UUID do membro" {...register('memberId',{required:true})}/></div>
              <div><label className="form-label">Ciclo nº</label><input type="number" className="form-input" defaultValue={selected.currentCycle} {...register('cycleNumber')}/></div>
              <div><label className="form-label">Valor (Kz)</label><input type="number" className="form-input" placeholder={String(selected.contributionAmount)} {...register('amount')}/></div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={recordPayMut.isPending}>
                  {recordPayMut.isPending?<Spinner className="mx-auto"/>:'Registar pagamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
