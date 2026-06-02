import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import { useAuthStore } from '@/stores/useAuthStore'
import { useProfileStore } from '@/stores/useProfileStore'
import { usePostStore } from '@/stores/usePostStore'

function formatCount(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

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

function PostCard({ post }: { post: import('@/types').Post }) {
  const navigate = useNavigate()
  const { toggleLike, toggleFavorite } = usePostStore()

  return (
    <div className="glass rounded-xl p-4 animate-slide-up">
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
          {post.favoriteCount}
        </button>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="glass rounded-xl p-4 animate-pulse-slow">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-space-500" />
        <div className="flex-1">
          <div className="h-3 w-20 bg-space-500 rounded mb-1" />
          <div className="h-2 w-14 bg-space-500 rounded" />
        </div>
      </div>
      <div className="h-3 w-full bg-space-500 rounded mb-2" />
      <div className="h-3 w-3/4 bg-space-500 rounded mb-3" />
      <div className="flex gap-1.5 mb-3">
        <div className="h-24 w-full bg-space-500 rounded-lg" />
        <div className="h-24 w-full bg-space-500 rounded-lg" />
        <div className="h-24 w-full bg-space-500 rounded-lg" />
      </div>
      <div className="flex gap-6">
        <div className="h-3 w-10 bg-space-500 rounded" />
        <div className="h-3 w-10 bg-space-500 rounded" />
        <div className="h-3 w-10 bg-space-500 rounded" />
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { profileUser, userPosts, favoritePosts, loading, fetchProfile, fetchUserPosts, fetchFavorites } =
    useProfileStore()
  const [activeTab, setActiveTab] = useState<'posts' | 'favorites'>('posts')

  useEffect(() => {
    if (user) {
      fetchProfile(user.id)
      fetchUserPosts(user.id)
      fetchFavorites()
    }
  }, [user, fetchProfile, fetchUserPosts, fetchFavorites])

  const displayUser = profileUser ?? user

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-space-700">
      <div className="relative bg-gradient-to-b from-space-800 to-space-700 px-4 pt-8 pb-6">
        <div className="flex flex-col items-center">
          <Avatar
            src={displayUser?.avatar}
            name={displayUser?.nickname}
            size="lg"
            className="ring-4 ring-coral-500/30"
          />
          <h2 className="mt-3 text-space-50 text-lg font-bold">{displayUser?.nickname}</h2>
          {displayUser?.bio && <p className="mt-1 text-space-200 text-sm text-center max-w-[280px]">{displayUser.bio}</p>}

          {displayUser?.tags && displayUser.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 justify-center">
              {displayUser.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 text-xs rounded-full bg-coral-500/15 text-coral-400 border border-coral-500/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-8 mt-5">
            <button
              className="flex flex-col items-center"
              onClick={() => navigate('/profile/posts')}
            >
              <span className="text-space-50 text-lg font-bold">{formatCount(displayUser?.postCount ?? 0)}</span>
              <span className="text-space-300 text-xs mt-0.5">帖子</span>
            </button>
            <button
              className="flex flex-col items-center"
              onClick={() => navigate('/profile/followers')}
            >
              <span className="text-space-50 text-lg font-bold">{formatCount(displayUser?.followerCount ?? 0)}</span>
              <span className="text-space-300 text-xs mt-0.5">粉丝</span>
            </button>
            <button
              className="flex flex-col items-center"
              onClick={() => navigate('/profile/following')}
            >
              <span className="text-space-50 text-lg font-bold">{formatCount(displayUser?.followingCount ?? 0)}</span>
              <span className="text-space-300 text-xs mt-0.5">关注</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => navigate('/profile/edit')}
          className="mt-4 w-full py-2 rounded-lg border border-space-400 text-space-200 text-sm transition-colors hover:border-coral-500 hover:text-coral-400"
        >
          编辑资料
        </button>
      </div>

      <div className="flex border-b border-space-600">
        {(['posts', 'favorites'] as const).map((tab) => (
          <button
            key={tab}
            className={cn(
              'flex-1 py-3 text-sm font-medium transition-colors relative',
              activeTab === tab ? 'text-coral-500' : 'text-space-300',
            )}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'posts' ? '我的帖子' : '我的收藏'}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-coral-500 rounded-full" />
            )}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : activeTab === 'posts' ? (
          userPosts.length > 0 ? (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-space-300">
              <MessageCircle size={40} className="mb-3 opacity-40" />
              <p className="text-sm">暂无帖子</p>
            </div>
          )
        ) : favoritePosts.length > 0 ? (
          favoritePosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-space-300">
            <Bookmark size={40} className="mb-3 opacity-40" />
            <p className="text-sm">暂无收藏</p>
          </div>
        )}
      </div>

      <div className="px-4 pb-8 pt-2">
        <button
          onClick={handleLogout}
          className="w-full py-3 text-space-300 text-sm transition-colors hover:text-coral-500"
        >
          退出登录
        </button>
      </div>
    </div>
  )
}
