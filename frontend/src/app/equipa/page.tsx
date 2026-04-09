'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { Avatar, Spinner } from '@/components/ui'
import { useAuthStore } from '@/store/auth.store'
import { cn } from '@/utils'
import { Plus, X, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const ROLE_LABELS: Record<string,string> = { OWNER:'Dono', MANAGER:'Gestor', CASHIER:'Caixa' }
const ROLE_PERMS: Record<string,string[]> = {
  OWNER:['Acesso total ao sistema','Criar e remover funcionários','Exportar dados e relatórios','Configurações da loja'],
  MANAGER:['Ver dashboard e métricas','Criar e gerir fiados','Registar pagamentos','Ver relatórios'],
  CASHIER:['Registar fiado','Registar pagamentos','Pesquisar clientes'],
}

export default function EquipaPage() {
  const { user } = useAuthStore()
  const [showAdd, setShowAdd] = useState(false)
  const [showDelete, setShowDelete] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  // Mock team — in production comes from API
  const [team, setTeam] = useState([
    { id:'1', name: user?.name || 'Dono', role:'OWNER', phone: user?.phone || '923000000', isActive:true },
  ])

  const onAdd = async (values: any) => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    setTeam(prev => [...prev, { id: Date.now().toString(), name: values.name, role: values.role, phone: values.phone, isActive: true }])
    toast.success(`${values.name} adicionado à equipa!`)
    reset()
    setShowAdd(false)
    setSaving(false)
  }

  const onDelete = (id: string) => {
    setTeam(prev => prev.filter(u => u.id !== id))
    toast.success('Funcionário removido.')
    setShowDelete(null)
  }

  return (
    <AppLayout>
      <TopBar title="Equipa e Permissões" subtitle={`${team.length} membros activos`}
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>setShowAdd(true)}><Plus size={16}/>Adicionar funcionário</button>}
      />

      <div className="grid grid-cols-2 gap-5">
        {/* Team list */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2A2A30]">
            <h3 className="font-display font-bold text-[#F5F3EF]">Membros da equipa</h3>
          </div>
          <div className="divide-y divide-[#2A2A30]">
            {team.map(member => (
              <div key={member.id} className="flex items-center gap-3 px-5 py-4 hover:bg-[#1C1C20] transition-colors">
                <Avatar name={member.name} size="md"/>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#E8E6E0]">{member.name}</p>
                  <p className="text-xs text-[#6B6B78]">{member.phone}</p>
                </div>
                <span className={cn('badge', member.role==='OWNER'?'badge-gold':member.role==='MANAGER'?'badge-blue':'badge-gray')}>
                  {ROLE_LABELS[member.role]}
                </span>
                {member.role !== 'OWNER' && (
                  <button className="text-[#6B6B78] hover:text-red-400 transition-colors ml-1"
                    onClick={()=>setShowDelete(member.id)}>
                    <Trash2 size={15}/>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Permissions */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-[#F5F3EF] mb-4">Permissões por função</h3>
          <div className="space-y-3">
            {Object.entries(ROLE_PERMS).map(([role, perms]) => (
              <div key={role} className="bg-[#1C1C20] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className={cn('badge', role==='OWNER'?'badge-gold':role==='MANAGER'?'badge-blue':'badge-gray')}>
                    {ROLE_LABELS[role]}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {perms.map(p => (
                    <li key={p} className="flex items-center gap-2 text-xs text-[#A0A0B0]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8A96E] flex-shrink-0"/>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ADD MODAL */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={()=>setShowAdd(false)}>
          <div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-[#F5F3EF]">Adicionar funcionário</h3>
              <button className="w-8 h-8 bg-[#1C1C20] border border-[#2A2A30] rounded-lg flex items-center justify-center text-[#A0A0B0]" onClick={()=>setShowAdd(false)}><X size={16}/></button>
            </div>
            <form onSubmit={handleSubmit(onAdd)} className="space-y-4">
              <div><label className="form-label">Nome completo *</label><input className="form-input" placeholder="Nome do funcionário" {...register('name',{required:true})}/></div>
              <div><label className="form-label">Telefone *</label><input className="form-input" placeholder="9xx xxx xxx" {...register('phone',{required:true})}/></div>
              <div><label className="form-label">Palavra-passe temporária *</label><input type="password" className="form-input" placeholder="Mínimo 8 caracteres" {...register('password',{required:true,minLength:8})}/></div>
              <div><label className="form-label">Função</label>
                <select className="form-select" {...register('role')}>
                  <option value="CASHIER">Caixa — registo básico</option>
                  <option value="MANAGER">Gestor — operações completas</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-outline flex-1" onClick={()=>setShowAdd(false)}>Cancelar</button>
                <button type="submit" className="btn-gold flex-1" disabled={saving}>
                  {saving?<Spinner className="mx-auto"/>:'Adicionar funcionário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={()=>setShowDelete(null)}>
          <div className="card p-6 w-full max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-[#F5F3EF] mb-3">Remover funcionário</h3>
            <p className="text-sm text-[#A0A0B0] mb-5">Tens a certeza que queres remover este funcionário? Perderá o acesso imediatamente.</p>
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={()=>setShowDelete(null)}>Cancelar</button>
              <button className="flex-1 bg-red-500/15 text-red-400 border border-red-500/20 font-display font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-red-500/25 transition-all"
                onClick={()=>onDelete(showDelete)}>
                Sim, remover
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
