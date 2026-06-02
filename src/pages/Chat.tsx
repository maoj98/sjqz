import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Smile, ArrowUp, Copy, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import BackHeader from '@/components/BackHeader'
import { useMessageStore } from '@/stores/useMessageStore'
import { useAuthStore } from '@/stores/useAuthStore'
import type { Message } from '@/types'

const EMOJI_LIST = [
  '😀', '😂', '🥰', '😎', '🤔', '👍', '❤️', '🎉',
  '🔥', '💯', '😘', '🥳', '😭', '😤', '🙌', '✨',
  '💪', '🎵', '🎮', '📷', '☕️', '🍕', '🌍', '📚',
  '🎨',
]

function formatTimeSeparator(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday = date.toDateString() === yesterday.toDateString()
  const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  if (isToday) return time
  if (isYesterday) return `昨天 ${time}`
  return `${date.getMonth() + 1}/${date.getDate()} ${time}`
}

function shouldShowTime(messages: Message[], index: number): boolean {
  if (index === 0) return true
  const current = new Date(messages[index].createdAt).getTime()
  const prev = new Date(messages[index - 1].createdAt).getTime()
  return current - prev > 5 * 60 * 1000
}

interface ContextMenu {
  visible: boolean
  x: number
  y: number
  messageId: string
  isOwn: boolean
  createdAt: string
}

const initialContextMenu: ContextMenu = {
  visible: false,
  x: 0,
  y: 0,
  messageId: '',
  isOwn: false,
  createdAt: '',
}

export default function ChatPage() {
  const { id: conversationId } = useParams<{ id: string }>()
  const user = useAuthStore((s) => s.user)
  const {
    currentMessages,
    conversations,
    fetchMessages,
    sendMessage,
    markAsRead,
    recallMessage,
  } = useMessageStore()

  const [input, setInput] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [contextMenu, setContextMenu] = useState<ContextMenu>(initialContextMenu)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const conversation = conversations.find((c) => c.id === conversationId)
  const participant = conversation?.participant
  const myId = user?.id || 'u1'

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId)
      markAsRead(conversationId)
    }
  }, [conversationId, fetchMessages, markAsRead])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentMessages])

  useEffect(() => {
    if (!contextMenu.visible) return
    const close = () => setContextMenu((p) => ({ ...p, visible: false }))
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [contextMenu.visible])

  const handleSend = useCallback(() => {
    if (!input.trim() || !conversationId) return
    sendMessage(conversationId, input.trim())
    setInput('')
    setShowEmoji(false)
  }, [input, conversationId, sendMessage])

  const openContextMenu = useCallback(
    (e: React.MouseEvent | React.TouchEvent, msg: Message) => {
      e.preventDefault()
      const isOwn = msg.senderId === myId
      let x = 0
      let y = 0
      if ('touches' in e && e.touches[0]) {
        x = e.touches[0].clientX
        y = e.touches[0].clientY
      } else if ('clientX' in e) {
        x = e.clientX
        y = e.clientY
      }
      setContextMenu({ visible: true, x, y, messageId: msg.id, isOwn, createdAt: msg.createdAt })
    },
    [myId],
  )

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, msg: Message) => {
      longPressTimer.current = setTimeout(() => {
        openContextMenu(e, msg)
      }, 500)
    },
    [openContextMenu],
  )

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }, [])

  const handleRecall = useCallback(() => {
    recallMessage(contextMenu.messageId)
    setContextMenu((p) => ({ ...p, visible: false }))
  }, [recallMessage, contextMenu.messageId])

  const handleCopy = useCallback(() => {
    const msg = currentMessages.find((m) => m.id === contextMenu.messageId)
    if (msg) navigator.clipboard.writeText(msg.content)
    setContextMenu((p) => ({ ...p, visible: false }))
  }, [currentMessages, contextMenu.messageId])

  const canRecall = useCallback((createdAt: string) => {
    return Date.now() - new Date(createdAt).getTime() < 2 * 60 * 1000
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-space-700">
      <BackHeader title={participant?.nickname || '聊天'} />

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {currentMessages.map((msg, idx) => {
          const isOwn = msg.senderId === myId
          const showTime = shouldShowTime(currentMessages, idx)

          return (
            <div key={msg.id}>
              {showTime && (
                <div className="flex justify-center py-2">
                  <span className="text-space-300 text-xs bg-space-500/60 px-3 py-0.5 rounded-full">
                    {formatTimeSeparator(msg.createdAt)}
                  </span>
                </div>
              )}

              {msg.isRecalled ? (
                <div className="flex justify-center py-1">
                  <span className="text-space-300 text-xs italic">
                    {isOwn ? '你撤回了一条消息' : '对方撤回了一条消息'}
                  </span>
                </div>
              ) : isOwn ? (
                <div
                  className="flex justify-end mb-3 animate-slide-up"
                  onContextMenu={(e) => openContextMenu(e, msg)}
                  onTouchStart={(e) => handleTouchStart(e, msg)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                >
                  <div className="max-w-[70%]">
                    <div className="bg-coral-500 text-white rounded-2xl rounded-br-sm px-3 py-2 text-sm leading-relaxed break-all">
                      {msg.content}
                    </div>
                    <div className="flex justify-end mt-0.5 pr-1">
                      <span className="text-space-300 text-[10px]">
                        {msg.isRead ? '已读' : '未读'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex gap-2 mb-3 animate-slide-up"
                  onContextMenu={(e) => openContextMenu(e, msg)}
                  onTouchStart={(e) => handleTouchStart(e, msg)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                >
                  <Avatar
                    src={participant?.avatar}
                    name={participant?.nickname}
                    size="sm"
                    className="flex-shrink-0 mt-1"
                  />
                  <div className="max-w-[70%]">
                    <div className="glass text-space-100 rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-relaxed break-all">
                      {msg.content}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {showEmoji && (
        <div className="glass-strong px-4 py-3 animate-slide-up">
          <div className="grid grid-cols-8 gap-2">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setInput((prev) => prev + emoji)}
                className="text-2xl hover:scale-125 transition-transform p-1"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="glass-strong px-3 py-2 safe-bottom">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEmoji((p) => !p)}
            className={cn(
              'p-1 transition-colors',
              showEmoji ? 'text-coral-500' : 'text-space-200',
            )}
          >
            <Smile size={22} />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="输入消息..."
            className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-space-100 placeholder:text-space-300 outline-none focus:border-coral-500/50 transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0',
              input.trim()
                ? 'bg-gradient-coral text-white shadow-lg shadow-coral-500/25'
                : 'bg-space-500 text-space-300',
            )}
          >
            <ArrowUp size={16} />
          </button>
        </div>
      </div>

      {contextMenu.visible && (
        <div
          className="fixed z-[60] glass-strong rounded-lg py-1 shadow-xl min-w-[90px] animate-fade-in"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 110),
            top: Math.min(contextMenu.y - 50, window.innerHeight - 120),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.isOwn && canRecall(contextMenu.createdAt) && (
            <button
              onClick={handleRecall}
              className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-space-100 hover:bg-white/5 transition-colors"
            >
              <RotateCcw size={14} />
              撤回
            </button>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-space-100 hover:bg-white/5 transition-colors"
          >
            <Copy size={14} />
            复制
          </button>
        </div>
      )}
    </div>
  )
}
