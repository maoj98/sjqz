import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BackHeaderProps {
  title: string
  showBack?: boolean
  rightElements?: ReactNode
}

export default function BackHeader({ title, showBack = true, rightElements }: BackHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className={cn('sticky top-0 z-40 glass-strong safe-bottom')}>
      <div className="flex items-center h-12 px-4">
        <div className="w-10 flex items-center">
          {showBack && (
            <button onClick={() => navigate(-1)} className="text-space-100">
              <ArrowLeft size={20} />
            </button>
          )}
        </div>
        <h1 className="flex-1 text-center text-space-100 font-medium truncate">{title}</h1>
        <div className="w-10 flex items-center justify-end">{rightElements}</div>
      </div>
    </header>
  )
}
