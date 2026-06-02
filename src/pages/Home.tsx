import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Heart, MessageSquare, Share2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePostStore } from '@/stores/usePostStore'
import Avatar from '@/components/Avatar'
import type { Post } from '@/types'

const categories = ['推荐', '关注', '热门'] as const

function PostCard({ post, onLike, onClick }: { post: Post; onLike: (id: string) => void; onClick: (id: string) => void }) {
  const [heartAnim, setHeartAnim] = useState(false)

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    onLike(post.id)
    if (!post.isLiked) {
      setHeartAnim(true)
      setTimeout(() => setHeartAnim(false), 300)
    }
  }

  return (
    <div onClick={() => onClick(post.id)} className="glass rounded-xl overflow-hidden mb-3 break-inside-avoid animate-fade-in">
      {post.images.length > 0 && (
        <div className="w-full overflow-hidden">
          <img
            src={post.images[0]}
            alt=""
            className="w-full object-cover"
            style={{ aspectRatio: post.images.length > 2 ? '1/1' : '4/3' }}
            loading="lazy"
          />
        </div>
      )}
      <div className="p-3">
        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-coral-500/15 text-coral-400 mb-2">
          {post.circleName}
        </span>
        <p className="text-space-50 text-[13px] leading-5 line-clamp-2 mb-2.5">{post.content}</p>
        <div className="flex items-center gap-2 mb-2.5">
          <Avatar src={post.author.avatar} name={post.author.nickname} size="sm" />
          <span className="text-space-200 text-xs truncate">{post.author.nickname}</span>
        </div>
        <div className="flex items-center gap-4 text-space-400">
          <button onClick={handleLike} className="flex items-center gap-1 text-xs transition-colors">
            <Heart
              size={14}
              className={cn(
                'transition-colors',
                heartAnim && 'animate-heart-beat',
                post.isLiked ? 'fill-coral-500 text-coral-500' : 'text-space-400',
              )}
            />
            <span className={cn(post.isLiked && 'text-coral-500')}>{post.likeCount}</span>
          </button>
          <div className="flex items-center gap-1 text-xs">
            <MessageSquare size={14} />
            <span>{post.commentCount}</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <Share2 size={14} />
          </div>
        </div>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="glass rounded-xl overflow-hidden mb-3 break-inside-avoid animate-pulse">
      <div className="w-full aspect-square bg-space-600" />
      <div className="p-3 space-y-2.5">
        <div className="h-4 w-14 rounded-full bg-space-600" />
        <div className="h-3 w-full rounded bg-space-600" />
        <div className="h-3 w-3/4 rounded bg-space-600" />
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-space-600" />
          <div className="h-3 w-12 rounded bg-space-600" />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { recommendPosts, loading, hasMore, fetchRecommendPosts, loadMore, refresh, toggleLike } = usePostStore()
  const [activeCategory, setActiveCategory] = useState<number>(0)
  const [refreshing, setRefreshing] = useState(false)

  const sentinelRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartY = useRef(0)
  const pullDistance = useRef(0)
  const [pullOffset, setPullOffset] = useState(0)

  const initialLoadRef = useRef(false)

  useEffect(() => {
    if (!initialLoadRef.current) {
      initialLoadRef.current = true
      fetchRecommendPosts(1)
    }
  }, [fetchRecommendPosts])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loading, loadMore])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }, [refresh])

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
  }, [])

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const diff = e.touches[0].clientY - touchStartY.current
    if (diff > 0 && (containerRef.current?.scrollTop ?? 0) <= 0) {
      pullDistance.current = Math.min(diff * 0.5, 120)
      setPullOffset(pullDistance.current)
    }
  }, [])

  const onTouchEnd = useCallback(() => {
    if (pullDistance.current > 60 && !refreshing) {
      setPullOffset(60)
      handleRefresh().then(() => {
        setPullOffset(0)
        pullDistance.current = 0
      })
    } else {
      setPullOffset(0)
      pullDistance.current = 0
    }
  }, [handleRefresh, refreshing])

  const handleLike = (postId: string) => {
    toggleLike(postId)
  }

  const handleClick = (postId: string) => {
    navigate(`/feed/${postId}`)
  }

  return (
    <div className="min-h-screen bg-space-700">
      <header className="sticky top-0 z-40 glass-strong">
        <div className="flex items-center justify-between px-4 h-12">
          <h1 className="text-xl font-bold text-gradient">趣圈</h1>
          <button
            onClick={() => navigate('/circle')}
            className="w-9 h-9 flex items-center justify-center rounded-full glass text-space-200 transition-colors active:text-coral-500"
          >
            <Search size={18} />
          </button>
        </div>
        <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto">
          {categories.map((cat, i) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(i)}
              className={cn(
                'px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all',
                activeCategory === i
                  ? 'bg-coral-500 text-white'
                  : 'glass text-space-300',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div
        ref={containerRef}
        className="overflow-y-auto"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="transition-transform duration-200"
          style={{ transform: `translateY(${pullOffset}px)` }}
        >
          {pullOffset > 0 && (
            <div className="flex items-center justify-center py-3 text-space-400 text-xs">
              <span className={cn(refreshing && 'animate-spin')}>{refreshing ? '🔄' : '↓'}</span>
              <span className="ml-1">{refreshing ? '刷新中...' : '下拉刷新'}</span>
            </div>
          )}

          <div className="px-3 pt-2 columns-2 gap-3">
            {recommendPosts.map((post) => (
              <PostCard key={post.id} post={post} onLike={handleLike} onClick={handleClick} />
            ))}
            {loading && recommendPosts.length === 0 && (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            )}
          </div>

          {loading && recommendPosts.length > 0 && (
            <div className="flex items-center justify-center py-4 text-space-400 text-xs">
              <div className="w-4 h-4 border-2 border-space-400 border-t-transparent rounded-full animate-spin mr-2" />
              加载中...
            </div>
          )}

          {!hasMore && recommendPosts.length > 0 && (
            <div className="text-center py-6 text-space-400 text-xs">没有更多了</div>
          )}

          <div ref={sentinelRef} className="h-1" />
        </div>
      </div>
    </div>
  )
}
