'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { cn } from '@/utils'
import {
  LayoutDashboard, Users, CreditCard, DollarSign,
  TrendingUp, RefreshCw, Bell, Package,
  Shield, Store, Users2, LogOut, Home,
  HandCoins, Banknote,
} from 'lucide-react'

const navItems = [
  { section: 'Principal', items: [
    { href:'/dashboard',  label:'Dashboard',    icon:LayoutDashboard },
    { href:'/clientes',   label:'Clientes',     icon:Users },
    { href:'/fiado',      label:'Fiado',        icon:CreditCard },
    { href:'/pagamentos', label:'Pagamentos',   icon:DollarSign },
  ]},
  { section: 'Análise', items: [
    { href:'/score',      label:'Score Engine', icon:TrendingUp },
    { href:'/rede',       label:'Rede',         icon:RefreshCw },
    { href:'/alertas',    label:'Alertas',      icon:Bell },
    { href:'/relatorios', label:'Relatórios',   icon:Package },
  ]},
  { section: 'Serviços', items: [
    { href:'/seguro',     label:'Seguro',       icon:Shield },
    { href:'/kixikila',   label:'Kixikila',     icon:HandCoins },
    { href:'/loans',      label:'Microcrédito', icon:Banknote },
  ]},
  { section: 'Gestão', items: [
    { href:'/loja',       label:'Loja',         icon:Store },
    { href:'/equipa',     label:'Equipa',       icon:Users2 },
  ]},
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  return (
    <aside className="fixed top-0 left-0 h-screen w-60 bg-[#141416] border-r border-[#2A2A30] flex flex-col z-50">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-[#2A2A30]">
        <div className="w-8 h-8 bg-[#C8A96E] rounded-lg flex items-center justify-center font-display font-black text-black text-sm">CI</div>
        <span className="font-display font-bold text-[#F5F3EF] text-sm">Crédito Invisível</span>
      </div>
      {user?.store && (
        <div className="px-4 py-3 border-b border-[#2A2A30]">
          <p className="text-[10px] text-[#6B6B78] uppercase tracking-widest font-semibold mb-0.5">Loja activa</p>
          <p className="text-sm font-medium text-[#E8E6E0] truncate">{user.store.name}</p>
          <p className="text-xs text-[#6B6B78]">{user.store.neighborhood}</p>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto py-3 px-3 scrollbar-hide">
        {navItems.map(group=>(
          <div key={group.section} className="mb-4">
            <p className="text-[10px] text-[#6B6B78] uppercase tracking-[0.12em] font-bold px-3 py-2">{group.section}</p>
            {group.items.map(item=>{
              const active=pathname===item.href||pathname.startsWith(item.href+'/')
              return(
                <Link key={item.href} href={item.href} className={cn('sidebar-item mb-0.5',active&&'active')}>
                  <item.icon size={16} className="flex-shrink-0"/>{item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
      <div className="px-3 py-3 border-t border-[#2A2A30] space-y-1">
        <Link href="/" className="sidebar-item"><Home size={16}/>Início</Link>
        <button onClick={logout} className="sidebar-item w-full text-left"><LogOut size={16}/>Sair</button>
        {user&&(
          <div className="flex items-center gap-2.5 px-3 py-2 mt-1">
            <div className="w-7 h-7 rounded-full bg-[#C8A96E]/20 flex items-center justify-center text-[#C8A96E] text-xs font-bold font-display">{user.name.charAt(0)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#E8E6E0] truncate">{user.name}</p>
              <p className="text-[10px] text-[#6B6B78]">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

export function TopBar({title,subtitle,actions}:{title:string;subtitle?:string;actions?:React.ReactNode}){
  return(
    <div className="flex items-center justify-between mb-6 pb-5 border-b border-[#2A2A30]">
      <div><h1 className="page-title">{title}</h1>{subtitle&&<p className="text-sm text-[#6B6B78] mt-0.5">{subtitle}</p>}</div>
      {actions&&<div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}

export function AppLayout({children}:{children:React.ReactNode}){
  return(
    <div className="flex min-h-screen">
      <Sidebar/>
      <main className="flex-1 ml-60 p-6 min-h-screen">{children}</main>
    </div>
  )
}
