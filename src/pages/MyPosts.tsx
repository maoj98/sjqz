import { useEffect, useState } from 'react'
import { Heart, MessageCircle, Share2, Trash2, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import BackHeader from '@/components/BackHeader'
import { useAuthStore } from '@/stores/useAuthStore'
import { useProfileStore } from '@/stores/useProfileStore'

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${minutes}分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}天前`
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

export default function MyPostsPage() {
  const { user } = useAuthStore()
  const { userPosts, loading, fetchUserPosts } = useProfileStore()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (user) fetchUserPosts(user.id)
  }, [user, fetchUserPosts])

  const handleDelete = (postId: string) => {
    if (deletingId === postId) {
      setDeletingId(null)
    } else {
      setDeletingId(postId)
    }
  }

  return (
    <div className="min-h-screen bg-space-700">
      <BackHeader title="我的帖子" />

      <div className="p-4 space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 animate-pulse-slow">
              <div className="h-3 w-full bg-space-500 rounded mb-2" />
              <div className="h-3 w-3/4 bg-space-500 rounded mb-3" />
              <div className="flex gap-1.5 mb-3">
                <div className="h-20 w-full bg-space-500 rounded-lg" />
                <div className="h-20 w-full bg-space-500 rounded-lg" />
              </div>
              <div className="flex gap-6">
                <div className="h-3 w-10 bg-space-500 rounded" />
                <div className="h-3 w-10 bg-space-500 rounded" />
              </div>
            </div>
          ))
        ) : userPosts.length > 0 ? (
          userPosts.map((post) => (
            <div key={post.id} className="glass rounded-xl p-4 animate-slide-up relative">
              <p className="text-space-100 text-sm leading-relaxed mb-3 line-clamp-3">{post.content}</p>

              {post.images.length > 0 && (
                <div className={cn('grid gap-1.5 mb-3', post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-3')}>
                  {post.images.slice(0, 3).map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt=""
                      className={cn(
                        'w-full rounded-lg object-cover',
                        post.images.length === 1 ? 'h-40' : 'h-20',
                      )}
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5 text-space-300 text-xs">
                  <span className="flex items-center gap-1">
                    <Heart size={14} fill={post.isLiked ? 'currentColor' : 'none'} className={post.isLiked ? 'text-coral-500' : ''} />
                    {post.likeCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={14} />
                    {post.commentCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Share2 size={14} />
                    {post.shareCount}
                  </span>
                  <span className="text-space-400">{timeAgo(post.createdAt)}</span>
                </div>

                <button
                  onClick={() => handleDelete(post.id)}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors',
                    deletingId === post.id
                      ? 'bg-coral-500 text-white'
                      : 'text-space-400 hover:text-coral-500',
                  )}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {deletingId === post.id && (
                <div className="absolute inset-0 glass-strong rounded-xl flex items-center justify-center gap-4 animate-fade-in">
                  <span className="text-space-100 text-sm">确认删除？</span>
                  <button className="px-4 py-1.5 rounded-lg bg-coral-500 text-white text-sm font-medium">
                    删除
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="px-4 py-1.5 rounded-lg bg-space-500 text-space-200 text-sm"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-space-300">
            <FileText size={40} className="mb-3 opacity-40" />
            <p className="text-sm">暂无帖子</p>
          </div>
        )}
      </div>
    </div>
  )
}
