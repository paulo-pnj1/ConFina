'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Spinner } from '@/components/ui'
import { useAuthStore } from '@/store/auth.store'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeService } from '@/services'
import { cn } from '@/utils'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Pencil, Save, X } from 'lucide-react'

export default function LojaPage() {
  const { user } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const qc = useQueryClient()

  const { data: store, isLoading } = useQuery({
    queryKey: ['store'],
    queryFn: storeService.get,
  })
  const { data: metrics } = useQuery({
    queryKey: ['store', 'metrics'],
    queryFn: storeService.getMetrics,
  })

  const { register, handleSubmit, reset } = useForm()
  const updateMut = useMutation({
    mutationFn: storeService.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['store'] })
      toast.success('Loja actualizada com sucesso!')
      setEditing(false)
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Erro ao actualizar'),
  })

  const startEdit = () => {
    reset({
      name: store?.name || user?.store?.name,
      type: store?.type || user?.store?.type,
      neighborhood: store?.neighborhood || user?.store?.neighborhood,
      city: store?.city || 'Luanda',
      phone: store?.phone || '',
      description: store?.description || '',
    })
    setEditing(true)
  }

  const onSubmit = (values: any) => updateMut.mutate(values)

  const fields = [
    { label: 'Nome da loja', key: 'name', field: 'name', placeholder: 'Nome da loja' },
    { label: 'Tipo de negócio', key: 'type', field: 'type', placeholder: 'mercearia' },
    { label: 'Bairro', key: 'neighborhood', field: 'neighborhood', placeholder: 'Ex: Rangel' },
    { label: 'Cidade', key: 'city', field: 'city', placeholder: 'Luanda' },
    { label: 'Telefone', key: 'phone', field: 'phone', placeholder: '9xx xxx xxx' },
    { label: 'Descrição', key: 'description', field: 'description', placeholder: 'Sobre a loja...' },
  ]

  return (
    <AppLayout>
      <TopBar title="Configuração da Loja" subtitle="Perfil e definições"
        actions={
          editing ? (
            <div className="flex gap-2">
              <button className="btn-outline flex items-center gap-2" onClick={()=>setEditing(false)}><X size={15}/>Cancelar</button>
              <button className="btn-gold flex items-center gap-2" onClick={handleSubmit(onSubmit)} disabled={updateMut.isPending}>
                {updateMut.isPending?<Spinner/>:<><Save size={15}/>Guardar</>}
              </button>
            </div>
          ) : (
            <button className="btn-gold flex items-center gap-2" onClick={startEdit}><Pencil size={15}/>Editar perfil</button>
          )
        }
      />

      <div className="grid grid-cols-4 gap-4 mb-7">
        <MetricCard label="Total créditos" value={metrics?.totalDebts??0}/>
        <MetricCard label="Activos" value={metrics?.activeDebts??0}/>
        <MetricCard label="Em atraso" value={<span className="text-amber-400">{metrics?.overdueDebts??0}</span>}/>
        <MetricCard label="Clientes" value={metrics?.customers??0}/>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner/></div>
      ) : (
        <div className="grid grid-cols-2 gap-5">
          {/* Profile card */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-[#F5F3EF] mb-5">Informações da loja</h3>
            {editing ? (
              <form className="space-y-4">
                {fields.map(f=>(
                  <div key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-input" placeholder={f.placeholder} {...register(f.field)}/>
                  </div>
                ))}
              </form>
            ) : (
              <div className="space-y-4">
                {fields.map(f=>(
                  <div key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <div className="text-sm text-[#E8E6E0] bg-[#1C1C20] rounded-xl px-4 py-3">
                      {(store as any)?.[f.key] || user?.store?.[f.key as keyof typeof user.store] || <span className="text-[#6B6B78]">Não definido</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Status card */}
          <div className="space-y-4">
            <div className="card p-6">
              <h3 className="font-display font-bold text-[#F5F3EF] mb-4">Estado da conta</h3>
              {[
                { label:'Estado', val:store?.isActive?'Activa':'Inactiva', ok:store?.isActive??true },
                { label:'Verificação', val:store?.isVerified?'Verificada':'Pendente', ok:store?.isVerified??false },
                { label:'Rede nacional', val:'Conectada', ok:true },
                { label:'Plano', val:'Gratuito', ok:true },
              ].map(s=>(
                <div key={s.label} className="flex items-center justify-between py-3 border-b border-[#2A2A30] last:border-none">
                  <span className="text-sm text-[#A0A0B0]">{s.label}</span>
                  <span className={cn('badge', s.ok?'badge-green':'badge-amber')}>{s.val}</span>
                </div>
              ))}
            </div>

            <div className="card p-6">
              <h3 className="font-display font-bold text-[#F5F3EF] mb-3">ID da loja</h3>
              <p className="text-xs text-[#6B6B78] mb-2">Identificador único na rede Crédito Invisível</p>
              <p className="font-mono text-xs text-[#A0A0B0] bg-[#1C1C20] rounded-xl px-4 py-3 break-all">
                {store?.id || user?.store?.id || '—'}
              </p>
              <button
                className="w-full mt-3 text-xs text-[#C8A96E] hover:underline"
                onClick={()=>{ navigator.clipboard.writeText(store?.id||''); toast.success('ID copiado!') }}>
                Copiar ID
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
