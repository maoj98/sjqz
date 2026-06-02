import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import { useMessageStore } from '@/stores/useMessageStore'

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

export default function MessagePage() {
  const navigate = useNavigate()
  const { conversations, fetchConversations, loading } = useMessageStore()

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  if (!loading && conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)] text-space-300">
        <MessageCircle size={48} className="mb-3 opacity-40" />
        <p className="text-sm">暂无会话</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-40 glass-strong">
        <div className="flex items-center h-12 px-4">
          <h1 className="text-space-100 font-medium text-lg">私信</h1>
        </div>
      </header>

      <div className="flex flex-col">
        {conversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => navigate(`/message/${conv.id}`)}
            className="flex items-center gap-3 px-4 py-3 w-full text-left transition-colors hover:bg-white/5 active:bg-white/10"
          >
            <Avatar
              src={conv.participant.avatar}
              name={conv.participant.nickname}
              size="lg"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-space-100 font-medium truncate">
                  {conv.participant.nickname}
                </span>
                <span className="text-space-300 text-xs flex-shrink-0 ml-2">
                  {timeAgo(conv.lastMessageTime)}
                </span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-space-300 text-sm truncate">
                  {conv.lastMessage}
                </span>
                {conv.unreadCount > 0 && (
                  <span
                    className={cn(
                      'flex-shrink-0 ml-2 min-w-[18px] h-[18px] px-1',
                      'bg-coral-500 text-white text-[10px] font-medium rounded-full',
                      'flex items-center justify-center',
                    )}
                  >
                    {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
