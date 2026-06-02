import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Plus, Users, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import BackHeader from '@/components/BackHeader'
import Avatar from '@/components/Avatar'
import { useCircleStore } from '@/stores/useCircleStore'

function timeAgo(dateStr: string): string {
  const now = Date.now()
  const diff = now - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}天前`
  return `${Math.floor(days / 30)}月前`
}

export default function CircleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentCircle, circlePosts, loading, fetchCirclePosts, joinCircle, leaveCircle } =
    useCircleStore()

  useEffect(() => {
    if (id) fetchCirclePosts(id)
  }, [id, fetchCirclePosts])

  if (loading && !currentCircle) {
    return (
      <div className="min-h-screen bg-space-700">
        <BackHeader title="加载中..." />
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!currentCircle) {
    return (
      <div className="min-h-screen bg-space-700">
        <BackHeader title="圈子不存在" />
        <div className="flex items-center justify-center py-20 text-space-400">
          未找到该圈子
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-space-700 pb-20">
      <BackHeader title={currentCircle.name} />

      <div className="px-4 mt-3">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl glass-strong flex items-center justify-center text-4xl shrink-0">
              {currentCircle.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-space-50 font-bold text-lg">{currentCircle.name}</h2>
              <p className="text-space-300 text-xs mt-1 line-clamp-2">
                {currentCircle.description}
              </p>
            </div>
          </div>

          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-1.5 text-space-300 text-sm">
              <Users size={14} />
              <span>{currentCircle.memberCount.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5 text-space-300 text-sm">
              <FileText size={14} />
              <span>{currentCircle.postCount.toLocaleString()}</span>
            </div>
          </div>

          {currentCircle.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {currentCircle.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-xs bg-space-500/60 text-space-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={() =>
              currentCircle.isJoined ? leaveCircle(currentCircle.id) : joinCircle(currentCircle.id)
            }
            className={cn(
              'mt-4 w-full py-2.5 rounded-xl text-sm font-semibold transition-all',
              currentCircle.isJoined
                ? 'border border-coral-500/40 text-coral-500 bg-coral-500/10 hover:bg-coral-500/20'
                : 'bg-gradient-coral text-white hover:opacity-90',
            )}
          >
            {currentCircle.isJoined ? '退出圈子' : '加入圈子'}
          </button>
        </div>
      </div>

      <div className="px-4 mt-5">
        <h3 className="text-space-100 font-semibold text-base mb-3">圈子动态</h3>
        {circlePosts.length === 0 ? (
          <div className="text-center py-12 text-space-400 text-sm">暂无动态</div>
        ) : (
          <div className="space-y-3">
            {circlePosts.map((post) => (
              <button
                key={post.id}
                onClick={() => navigate(`/feed/${post.id}`)}
                className="glass rounded-2xl p-4 w-full text-left"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={post.author.avatar} name={post.author.nickname} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-space-100 text-sm font-medium">{post.author.nickname}</p>
                    <p className="text-space-400 text-xs">{timeAgo(post.createdAt)}</p>
                  </div>
                </div>
                <p className="text-space-200 text-sm mt-2 line-clamp-2">{post.content}</p>
                {post.images.length > 0 && (
                  <div
                    className={cn(
                      'grid gap-1.5 mt-3',
                      post.images.length === 1
                        ? 'grid-cols-1'
                        : post.images.length <= 4
                          ? 'grid-cols-2'
                          : 'grid-cols-3',
                    )}
                  >
                    {post.images.slice(0, 9).map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className={cn(
                          'rounded-lg object-cover',
                          post.images.length === 1
                            ? 'h-48 w-full'
                            : 'aspect-square',
                        )}
                      />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-5 mt-3">
                  <span className="flex items-center gap-1 text-space-400 text-xs">
                    <Heart size={14} className={post.isLiked ? 'fill-coral-500 text-coral-500' : ''} />
                    {post.likeCount}
                  </span>
                  <span className="flex items-center gap-1 text-space-400 text-xs">
                    <MessageCircle size={14} />
                    {post.commentCount}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {currentCircle.isJoined && (
        <button
          onClick={() => navigate(`/circle/${currentCircle.id}/post`)}
          className="fixed bottom-6 right-4 w-14 h-14 rounded-full bg-gradient-coral shadow-lg shadow-coral-500/30 flex items-center justify-center text-white z-30 animate-bounce-in"
        >
          <Plus size={24} />
        </button>
      )}
    </div>
  )
}
