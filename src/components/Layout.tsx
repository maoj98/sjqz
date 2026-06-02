import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Home, Users, Bell, MessageCircle, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMessageStore } from '@/stores/useMessageStore'
import { useNotificationStore } from '@/stores/useNotificationStore'

const tabs = [
  { path: '/', label: '首页', icon: Home },
  { path: '/circle', label: '圈子', icon: Users },
  { path: '/feed', label: '动态', icon: Bell },
  { path: '/message', label: '私信', icon: MessageCircle },
  { path: '/profile', label: '我的', icon: User },
] as const

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const totalUnread = useMessageStore((s) => s.getTotalUnread())
  const unreadNotifications = useNotificationStore((s) => s.getUnreadCount())

  const isActive = (tabPath: string) => {
    if (tabPath === '/') return location.pathname === '/'
    return location.pathname.startsWith(tabPath)
  }

  return (
    <div className="flex flex-col min-h-screen bg-space-700">
      <main className="flex-1 pb-16">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 glass-strong safe-bottom">
        <div className="max-w-[480px] mx-auto flex items-center justify-around h-14">
          {tabs.map((tab) => {
            const active = isActive(tab.path)
            const Icon = tab.icon

            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-colors',
                  active ? 'text-coral-500' : 'text-space-300',
                )}
              >
                <div className="relative">
                  <Icon size={20} />
                  {tab.path === '/message' && totalUnread > 0 && (
                    <span className="absolute -top-1.5 -right-3 min-w-[16px] h-4 px-1 bg-coral-500 text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                      {totalUnread > 99 ? '99+' : totalUnread}
                    </span>
                  )}
                  {tab.path === '/feed' && unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-coral-500 rounded-full" />
                  )}
                </div>
                <span className="text-[10px]">{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0.5 w-4 h-0.5 bg-coral-500 rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
