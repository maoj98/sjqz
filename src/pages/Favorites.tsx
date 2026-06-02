import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import BackHeader from '@/components/BackHeader'
import Avatar from '@/components/Avatar'
import { useProfileStore } from '@/stores/useProfileStore'
import { usePostStore } from '@/stores/usePostStore'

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

export default function FavoritesPage() {
  const navigate = useNavigate()
  const { favoritePosts, loading, fetchFavorites } = useProfileStore()
  const { toggleFavorite, toggleLike } = usePostStore()

  useEffect(() => {
    fetchFavorites()
  }, [fetchFavorites])

  return (
    <div className="min-h-screen bg-space-700">
      <BackHeader title="我的收藏" />

      <div className="p-4 space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 animate-pulse-slow">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-space-500" />
                <div className="flex-1">
                  <div className="h-3 w-20 bg-space-500 rounded mb-1" />
                  <div className="h-2 w-14 bg-space-500 rounded" />
                </div>
              </div>
              <div className="h-3 w-full bg-space-500 rounded mb-2" />
              <div className="h-3 w-3/4 bg-space-500 rounded" />
            </div>
          ))
        ) : favoritePosts.length > 0 ? (
          favoritePosts.map((post) => (
            <div key={post.id} className="glass rounded-xl p-4 animate-slide-up">
              <div className="flex items-center gap-3 mb-3">
                <Avatar src={post.author.avatar} name={post.author.nickname} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-space-100 text-sm font-medium truncate">{post.author.nickname}</p>
                  <p className="text-space-300 text-xs">{timeAgo(post.createdAt)}</p>
                </div>
                <span className="text-xs text-coral-400 bg-coral-500/10 px-2 py-0.5 rounded-full">
                  {post.circleName}
                </span>
              </div>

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
                        post.images.length === 1 ? 'h-40' : 'h-24',
                      )}
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center gap-6 text-space-300 text-xs">
                <button
                  className={cn('flex items-center gap-1 transition-colors', post.isLiked && 'text-coral-500')}
                  onClick={() => toggleLike(post.id)}
                >
                  <Heart size={14} fill={post.isLiked ? 'currentColor' : 'none'} />
                  {post.likeCount}
                </button>
                <button className="flex items-center gap-1" onClick={() => navigate(`/feed/${post.id}`)}>
                  <MessageCircle size={14} />
                  {post.commentCount}
                </button>
                <button className="flex items-center gap-1">
                  <Share2 size={14} />
                  {post.shareCount}
                </button>
                <button
                  className={cn('ml-auto flex items-center gap-1 transition-colors', post.isFavorited && 'text-sunny')}
                  onClick={() => toggleFavorite(post.id)}
                >
                  <Bookmark size={14} fill={post.isFavorited ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-space-300">
            <Bookmark size={40} className="mb-3 opacity-40" />
            <p className="text-sm">暂无收藏</p>
          </div>
        )}
      </div>
    </div>
  )
}
