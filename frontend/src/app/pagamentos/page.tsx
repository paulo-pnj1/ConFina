'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard, Avatar, Spinner, EmptyState } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { paymentService } from '@/services'
import { formatKz, formatRelative, cn } from '@/utils'
import { DollarSign, Smartphone, Building2 } from 'lucide-react'

const METHOD_ICONS: Record<string,any> = { cash:DollarSign, mobile_money:Smartphone, bank_transfer:Building2 }
const METHOD_LABELS: Record<string,string> = { cash:'Numerário', mobile_money:'Mobile Money', bank_transfer:'Transferência' }

export default function PagamentosPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey:['payments','store',page],
    queryFn:()=>paymentService.listByStore(page,20),
    staleTime:30_000,
  })

  return (
    <AppLayout>
      <TopBar title="Pagamentos" subtitle="Histórico de todos os pagamentos"/>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Total recebido" value="89k Kz" sub="este mês" subColor="text-green-400"/>
        <MetricCard label="Pagamentos" value={data?.meta?.total??0}/>
        <MetricCard label="Numerário" value="67%" sub="método mais usado"/>
        <MetricCard label="Mobile Money" value="28%"/>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr>{['Cliente','Valor','Método','Data',''].map(h=><th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
          <tbody>
            {isLoading?<tr><td colSpan={5} className="table-cell text-center py-10"><Spinner className="mx-auto"/></td></tr>
            :!data?.items?.length?<tr><td colSpan={5} className="py-10"><EmptyState icon="💰" title="Sem pagamentos" description="Nenhum pagamento registado ainda."/></td></tr>
            :data.items.map((p:any)=>{
              const Icon=METHOD_ICONS[p.method||'cash']||DollarSign
              return(
                <tr key={p.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={p.debt?.customer?.fullName||'?'} size="sm"/>
                      <span className="text-sm font-medium">{p.debt?.customer?.fullName||'—'}</span>
                    </div>
                  </td>
                  <td className="table-cell font-medium text-green-400">{formatKz(p.amount)}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-[#A0A0B0]">
                      <Icon size={14}/>{METHOD_LABELS[p.method||'cash']||p.method}
                    </div>
                  </td>
                  <td className="table-cell text-[#6B6B78] text-sm">{formatRelative(p.createdAt)}</td>
                  <td className="table-cell"><span className="badge badge-green">Confirmado</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {data&&data.meta.totalPages>1&&(
          <div className="flex justify-center gap-2 p-4 border-t border-[#2A2A30]">
            {Array.from({length:data.meta.totalPages}).map((_,i)=>(
              <button key={i} onClick={()=>setPage(i+1)} className={cn('w-8 h-8 rounded-lg text-xs font-display font-bold',i+1===page?'bg-[#C8A96E] text-black':'bg-[#1C1C20] text-[#A0A0B0] hover:bg-[#2A2A30]')}>{i+1}</button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
