'use client'
import { useState } from 'react'
import { AppLayout, TopBar } from '@/components/layout/Sidebar'
import { MetricCard } from '@/components/ui'
import { formatDate, cn } from '@/utils'
import { FileText, Download, TrendingUp, AlertTriangle, Shield } from 'lucide-react'
import { toast } from 'sonner'

const REPORTS = [
  { id:'monthly', icon:FileText, title:'Relatório mensal', description:'Resumo de créditos, pagamentos e scores do mês.', badge:'PDF', badgeColor:'badge-blue' },
  { id:'customers', icon:TrendingUp, title:'Histórico de clientes', description:'Transações e scores em formato Excel.', badge:'Excel', badgeColor:'badge-green' },
  { id:'debt-proof', icon:AlertTriangle, title:'Prova de dívida', description:'Documento oficial para resolução de conflitos.', badge:'PDF legal', badgeColor:'badge-red' },
  { id:'insurance', icon:Shield, title:'Relatório de seguros', description:'Apólices, sinistros e cobertura do período.', badge:'PDF', badgeColor:'badge-amber' },
  { id:'audit', icon:FileText, title:'Auditoria interna', description:'Log de todas as acções dos funcionários.', badge:'Excel', badgeColor:'badge-gray' },
  { id:'scores', icon:TrendingUp, title:'Análise de scores', description:'Evolução dos scores ao longo do tempo.', badge:'PDF', badgeColor:'badge-blue' },
]

const RECENT = [
  { name:'Relatório Março 2026', type:'PDF', size:'1.2 MB', date:'2026-04-01' },
  { name:'Histórico de clientes Q1', type:'Excel', size:'3.5 MB', date:'2026-03-31' },
  { name:'Prova de dívida — Pedro Santos', type:'PDF legal', size:'0.4 MB', date:'2026-03-28' },
  { name:'Relatório Fevereiro 2026', type:'PDF', size:'1.1 MB', date:'2026-03-01' },
]

export default function RelatoriosPage() {
  const [generating, setGenerating] = useState<string|null>(null)
  const handleGenerate = (id:string, label:string) => {
    setGenerating(id)
    toast.promise(new Promise(r=>setTimeout(r,2000)),{ loading:`A gerar ${label}...`, success:`${label} pronto!`, error:'Erro' })
    setTimeout(()=>setGenerating(null),2000)
  }
  return (
    <AppLayout>
      <TopBar title="Relatórios" subtitle="Exportação e auditoria"
        actions={<button className="btn-gold flex items-center gap-2" onClick={()=>handleGenerate('monthly','Relatório Abril 2026')}><Download size={16}/>Gerar relatório Abril</button>}
      />
      <div className="grid grid-cols-4 gap-4 mb-7">
        <MetricCard label="Relatórios gerados" value="24"/>
        <MetricCard label="PDFs exportados" value="18"/>
        <MetricCard label="Excel exportados" value="6"/>
        <MetricCard label="Provas de dívida" value={<span className="text-amber-400">3</span>}/>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-7">
        {REPORTS.map(r=>(
          <div key={r.id} className="card p-5 flex flex-col gap-3 hover:border-[#C8A96E]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-[#1C1C20] rounded-xl flex items-center justify-center"><r.icon size={18} className="text-[#C8A96E]"/></div>
              <span className={cn('badge',r.badgeColor)}>{r.badge}</span>
            </div>
            <div>
              <h3 className="font-display font-bold text-[#F5F3EF] mb-1">{r.title}</h3>
              <p className="text-xs text-[#6B6B78] leading-relaxed">{r.description}</p>
            </div>
            <button className="btn-outline text-xs py-2 mt-auto" disabled={generating===r.id} onClick={()=>handleGenerate(r.id,r.title)}>
              {generating===r.id?'A gerar...':'Gerar / Exportar'}
            </button>
          </div>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2A2A30]"><h3 className="font-display font-bold text-[#F5F3EF]">Exportações recentes</h3></div>
        <table className="w-full">
          <thead><tr>{['Relatório','Tipo','Tamanho','Data',''].map(h=><th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
          <tbody>
            {RECENT.map((r,i)=>(
              <tr key={i} className="table-row">
                <td className="table-cell"><div className="flex items-center gap-2.5"><div className="w-8 h-8 bg-[#1C1C20] rounded-lg flex items-center justify-center"><FileText size={14} className="text-[#6B6B78]"/></div><span className="text-sm font-medium text-[#E8E6E0]">{r.name}</span></div></td>
                <td className="table-cell"><span className="badge badge-gray">{r.type}</span></td>
                <td className="table-cell text-[#6B6B78] text-sm">{r.size}</td>
                <td className="table-cell text-[#6B6B78] text-sm">{formatDate(r.date)}</td>
                <td className="table-cell"><button className="flex items-center gap-1.5 text-xs text-[#C8A96E] hover:underline" onClick={()=>toast.success(`Download: "${r.name}"`)}><Download size={13}/>Download</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppLayout>
  )
}
