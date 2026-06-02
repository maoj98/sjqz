import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, UserPlus, AtSign, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { usePostStore } from '@/stores/usePostStore'
import type { Notification } from '@/types'

const typeConfig: Record<Notification['type'], { icon: typeof Heart; label: string; color: string }> = {
  like: { icon: Heart, label: '赞了你的帖子', color: 'text-coral-500' },
  comment: { icon: MessageCircle, label: '评论了你的帖子', color: 'text-mint' },
  follow: { icon: UserPlus, label: '关注了你', color: 'text-lavender' },
  mention: { icon: AtSign, label: '在帖子中@了你', color: 'text-sunny' },
}

function formatTimeAgo(dateStr: string): string {
  const now = new Date()
  const date = new Date(dateStr)
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  if (diff < 604800) return `${Math.floor(diff / 86400)}天前`
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

function NotificationItem({ notification, onRead }: { notification: Notification; onRead: (n: Notification) => void }) {
  const config = typeConfig[notification.type]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-4 py-3 transition-colors active:bg-space-600/50',
        !notification.isRead && 'bg-space-600/30',
      )}
      onClick={() => onRead(notification)}
    >
      <div className="relative flex-shrink-0">
        <Avatar src={notification.fromUser.avatar} name={notification.fromUser.nickname} size="md" />
        <div className={cn('absolute -bottom-0.5 -right-0.5 rounded-full p-0.5 bg-space-700', config.color)}>
          <Icon size={12} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-1.5">
          {!notification.isRead && (
            <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-coral-500" />
          )}
          <p className="text-sm text-space-100 leading-relaxed">
            <span className="font-medium">{notification.fromUser.nickname}</span>
            <span className="text-space-200"> {notification.content ?? config.label}</span>
          </p>
        </div>
        <p className="text-xs text-space-300 mt-1 ml-3">{formatTimeAgo(notification.createdAt)}</p>
      </div>
    </div>
  )
}

function PostCard({ post }: { post: import('@/types').Post }) {
  const navigate = useNavigate()
  const toggleLike = usePostStore((s) => s.toggleLike)
  const toggleFavorite = usePostStore((s) => s.toggleFavorite)

  return (
    <div
      className="glass rounded-2xl p-4 transition-all active:scale-[0.99]"
      onClick={() => navigate(`/feed/${post.id}`)}
    >
      <div className="flex items-center gap-3 mb-3">
        <Avatar src={post.author.avatar} name={post.author.nickname} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-space-100 truncate">{post.author.nickname}</p>
          <p className="text-xs text-space-300">{post.circleName}</p>
        </div>
      </div>
      <p className="text-sm text-space-100 leading-relaxed mb-3 line-clamp-3">{post.content}</p>
      {post.images.length > 0 && (
        <div className={cn('grid gap-1.5 mb-3', post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
          {post.images.slice(0, 4).map((img, i) => (
            <img
              key={i}
              src={img}
              alt=""
              className={cn(
                'w-full rounded-xl object-cover',
                post.images.length === 1 ? 'h-48' : 'h-28',
              )}
            />
          ))}
        </div>
      )}
      <div className="flex items-center gap-6 text-space-300">
        <button
          className="flex items-center gap-1.5 text-xs transition-colors"
          onClick={(e) => { e.stopPropagation(); toggleLike(post.id) }}
        >
          <Heart size={15} className={cn(post.isLiked && 'fill-coral-500 text-coral-500 animate-heart-beat')} />
          <span className={cn(post.isLiked && 'text-coral-500')}>{post.likeCount}</span>
        </button>
        <span className="flex items-center gap-1.5 text-xs">
          <MessageCircle size={15} />
          {post.commentCount}
        </span>
        <span className="flex items-center gap-1.5 text-xs">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
          {post.shareCount}
        </span>
        <button
          className="flex items-center gap-1.5 text-xs ml-auto transition-colors"
          onClick={(e) => { e.stopPropagation(); toggleFavorite(post.id) }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill={post.isFavorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn(post.isFavorited && 'text-sunny')}><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          <span className={cn(post.isFavorited && 'text-sunny')}>{post.favoriteCount}</span>
        </button>
      </div>
    </div>
  )
}

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<'interaction' | 'following'>('interaction')
  const navigate = useNavigate()
  const { notifications, loading, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore()
  const { recommendPosts, fetchRecommendPosts } = usePostStore()

  useEffect(() => {
    fetchNotifications()
    if (recommendPosts.length === 0) fetchRecommendPosts(1)
  }, [])

  const handleNotificationClick = (n: Notification) => {
    if (!n.isRead) markAsRead(n.id)
    if (n.postId) navigate(`/feed/${n.postId}`)
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div className="min-h-screen bg-space-700">
      <header className="sticky top-0 z-40 glass-strong">
        <div className="flex items-center justify-between h-12 px-4">
          <h1 className="text-lg font-bold text-space-100">动态</h1>
          {activeTab === 'interaction' && unreadCount > 0 && (
            <button
              className="flex items-center gap-1 text-sm text-coral-500 transition-colors active:text-coral-400"
              onClick={markAllAsRead}
            >
              <CheckCheck size={16} />
              全部已读
            </button>
          )}
        </div>
        <div className="flex px-4 gap-1">
          {(['interaction', 'following'] as const).map((tab) => (
            <button
              key={tab}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-xl transition-all',
                activeTab === tab
                  ? 'bg-coral-500/15 text-coral-500'
                  : 'text-space-300 hover:text-space-200',
              )}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'interaction' ? '互动' : '关注'}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'interaction' ? (
        <div className="animate-fade-in">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-6 h-6 border-2 border-coral-500/30 border-t-coral-500 rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-space-300">
              <MessageCircle size={40} className="mb-3 opacity-40" />
              <p className="text-sm">暂无通知</p>
            </div>
          ) : (
            <div className="divide-y divide-space-600/50">
              {notifications.map((n) => (
                <NotificationItem key={n.id} notification={n} onRead={handleNotificationClick} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 space-y-4 animate-fade-in">
          {recommendPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-space-300">
              <MessageCircle size={40} className="mb-3 opacity-40" />
              <p className="text-sm">暂无关注动态</p>
            </div>
          ) : (
            recommendPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      )}
    </div>
  )
}
