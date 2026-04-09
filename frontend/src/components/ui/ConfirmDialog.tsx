'use client'
import { Modal } from './Modal'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  loading?: boolean
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, message,
  confirmLabel = 'Confirmar', danger = false, loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3 mb-5">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${danger ? 'bg-red-500/15' : 'bg-amber-500/15'}`}>
          <AlertTriangle size={18} className={danger ? 'text-red-400' : 'text-amber-400'} />
        </div>
        <p className="text-sm text-[#A0A0B0] leading-relaxed pt-1">{message}</p>
      </div>
      <div className="flex gap-3">
        <button className="btn-outline flex-1" onClick={onClose} disabled={loading}>Cancelar</button>
        <button
          className={danger ? 'btn-danger flex-1' : 'btn-gold flex-1'}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'A processar...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
