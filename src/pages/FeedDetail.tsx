import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, Bookmark, Send, ThumbsUp, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import BackHeader from '@/components/BackHeader'
import { usePostStore } from '@/stores/usePostStore'
import { useCommentStore } from '@/stores/useCommentStore'
import type { Comment, Post } from '@/types'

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

function ReplyItem({
  reply,
  onLike,
  onReply,
}: {
  reply: Comment
  onLike: (id: string) => void
  onReply: (author: string, replyToId: string) => void
}) {
  return (
    <div className="flex gap-2 py-2">
      <Avatar src={reply.author.avatar} name={reply.author.nickname} size="sm" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-space-100">{reply.author.nickname}</span>
          <span className="text-xs text-space-400">{formatTimeAgo(reply.createdAt)}</span>
        </div>
        <p className="text-xs text-space-200 leading-relaxed mt-0.5">{reply.content}</p>
        <div className="flex items-center gap-4 mt-1">
          <button
            className="flex items-center gap-1 text-xs text-space-400 transition-colors"
            onClick={() => onLike(reply.id)}
          >
            <ThumbsUp size={12} className={cn(reply.isLiked && 'text-coral-500')} />
            <span className={cn(reply.isLiked && 'text-coral-500')}>{reply.likeCount || ''}</span>
          </button>
          <button
            className="text-xs text-space-400 transition-colors hover:text-coral-500"
            onClick={() => onReply(reply.author.nickname, reply.id)}
          >
            回复
          </button>
        </div>
      </div>
    </div>
  )
}

function CommentItem({
  comment,
  onLike,
  onReply,
  replyingTo,
}: {
  comment: Comment
  onLike: (id: string) => void
  onReply: (author: string, commentId: string) => void
  replyingTo: string | null
}) {
  const [showAllReplies, setShowAllReplies] = useState(false)
  const visibleReplies = showAllReplies ? comment.replies : comment.replies.slice(0, 2)

  return (
    <div className={cn('py-3', replyingTo === comment.id && 'bg-coral-500/5 -mx-4 px-4 rounded-xl')}>
      <div className="flex gap-3">
        <Avatar src={comment.author.avatar} name={comment.author.nickname} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-space-100">{comment.author.nickname}</span>
            <span className="text-xs text-space-400">{formatTimeAgo(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-space-200 leading-relaxed mt-1">{comment.content}</p>
          <div className="flex items-center gap-5 mt-2">
            <button
              className="flex items-center gap-1.5 text-xs text-space-300 transition-colors"
              onClick={() => onLike(comment.id)}
            >
              <ThumbsUp size={13} className={cn(comment.isLiked && 'text-coral-500')} />
              <span className={cn(comment.isLiked && 'text-coral-500')}>{comment.likeCount}</span>
            </button>
            <button
              className="text-xs text-space-300 transition-colors hover:text-coral-500"
              onClick={() => onReply(comment.author.nickname, comment.id)}
            >
              回复
            </button>
          </div>

          {comment.replies.length > 0 && (
            <div className="mt-2 ml-0 pl-3 border-l-2 border-space-500/50">
              {visibleReplies.map((reply) => (
                <ReplyItem
                  key={reply.id}
                  reply={reply}
                  onLike={onLike}
                  onReply={onReply}
                />
              ))}
              {comment.replies.length > 2 && !showAllReplies && (
                <button
                  className="flex items-center gap-1 text-xs text-coral-500 mt-1 transition-colors"
                  onClick={() => setShowAllReplies(true)}
                >
                  查看更多回复
                  <ChevronDown size={12} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ImageGrid({ images }: { images: string[] }) {
  const [enlargedIdx, setEnlargedIdx] = useState<number | null>(null)

  return (
    <>
      <div className={cn('grid gap-1.5', images.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className={cn(
              'w-full rounded-xl object-cover cursor-pointer transition-transform active:scale-[0.98]',
              images.length === 1 ? 'h-52' : 'h-36',
            )}
            onClick={() => setEnlargedIdx(i)}
          />
        ))}
      </div>
      {enlargedIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center animate-fade-in"
          onClick={() => setEnlargedIdx(null)}
        >
          <img
            src={images[enlargedIdx]}
            alt=""
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}

export default function FeedDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [inputText, setInputText] = useState('')
  const [replyingTo, setReplyingTo] = useState<{ nickname: string; commentId: string } | null>(null)
  const [likeAnim, setLikeAnim] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const postStore = usePostStore()
  const commentStore = useCommentStore()

  const allPosts = [...postStore.recommendPosts, ...postStore.posts]
  const post: Post | undefined = allPosts.find((p) => p.id === id)
  const comments = id ? (commentStore.comments[id] ?? []) : []

  useEffect(() => {
    if (id) commentStore.fetchComments(id)
  }, [id])

  const handleLike = () => {
    if (!id) return
    postStore.toggleLike(id)
    setLikeAnim(true)
    setTimeout(() => setLikeAnim(false), 300)
  }

  const handleFavorite = () => {
    if (!id) return
    postStore.toggleFavorite(id)
  }

  const handleCommentLike = (commentId: string) => {
    commentStore.toggleLikeComment(commentId)
  }

  const handleReply = (nickname: string, commentId: string) => {
    setReplyingTo({ nickname, commentId })
    setInputText(`@${nickname} `)
    inputRef.current?.focus()
  }

  const handleSubmit = () => {
    if (!inputText.trim() || !id) return
    commentStore.addComment(id, inputText.trim(), replyingTo?.commentId)
    setInputText('')
    setReplyingTo(null)
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-space-700">
        <BackHeader title="帖子详情" />
        <div className="flex flex-col items-center justify-center py-20 text-space-300">
          <MessageCircle size={40} className="mb-3 opacity-40" />
          <p className="text-sm">帖子不存在</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-space-700 pb-20">
      <BackHeader title="帖子详情" />

      <div className="animate-fade-in">
        <div className="px-4 pt-3">
          <div className="flex items-center gap-3 mb-3">
            <Avatar src={post.author.avatar} name={post.author.nickname} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-space-100">{post.author.nickname}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-coral-500/15 text-coral-500">
                  {post.circleName}
                </span>
                <span className="text-xs text-space-400">{formatTimeAgo(post.createdAt)}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-space-100 leading-relaxed mb-3">{post.content}</p>

          {post.images.length > 0 && (
            <div className="mb-3">
              <ImageGrid images={post.images} />
            </div>
          )}

          <div className="flex items-center justify-between py-3 border-t border-space-600/50">
            <button
              className="flex items-center gap-1.5 text-sm transition-colors"
              onClick={handleLike}
            >
              <Heart
                size={18}
                className={cn(
                  'transition-all',
                  post.isLiked && 'fill-coral-500 text-coral-500',
                  likeAnim && 'animate-heart-beat',
                )}
              />
              <span className={cn('text-space-300', post.isLiked && 'text-coral-500')}>{post.likeCount}</span>
            </button>
            <button
              className="flex items-center gap-1.5 text-sm text-space-300"
              onClick={() => inputRef.current?.focus()}
            >
              <MessageCircle size={18} />
              <span>{post.commentCount}</span>
            </button>
            <button className="flex items-center gap-1.5 text-sm text-space-300">
              <Share2 size={18} />
              <span>{post.shareCount}</span>
            </button>
            <button
              className="flex items-center gap-1.5 text-sm transition-colors"
              onClick={handleFavorite}
            >
              <Bookmark
                size={18}
                className={cn('transition-all', post.isFavorited && 'fill-sunny text-sunny')}
              />
              <span className={cn('text-space-300', post.isFavorited && 'text-sunny')}>{post.favoriteCount}</span>
            </button>
          </div>
        </div>

        <div className="border-t border-space-600/50">
          <div className="px-4 py-3 flex items-center gap-2">
            <span className="text-sm font-medium text-space-100">评论</span>
            <span className="text-xs text-space-400">{comments.length}</span>
          </div>

          {commentStore.loading ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-5 h-5 border-2 border-coral-500/30 border-t-coral-500 rounded-full animate-spin" />
            </div>
          ) : comments.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-space-400">
              <MessageCircle size={28} className="mb-2 opacity-40" />
              <p className="text-xs">暂无评论，快来抢沙发</p>
            </div>
          ) : (
            <div className="px-4 divide-y divide-space-600/30">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onLike={handleCommentLike}
                  onReply={handleReply}
                  replyingTo={replyingTo?.commentId ?? null}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 glass-strong safe-bottom">
        <div className="max-w-[480px] mx-auto flex items-center gap-2 px-4 py-3">
          <div className="flex-1 relative">
            {replyingTo && (
              <div className="absolute -top-5 left-0 text-xs text-space-400 flex items-center gap-1">
                <span>回复 @{replyingTo.nickname}</span>
                <button
                  className="text-space-300 hover:text-coral-500"
                  onClick={() => { setReplyingTo(null); setInputText('') }}
                >
                  ✕
                </button>
              </div>
            )}
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="写评论..."
              className="w-full h-9 px-4 rounded-full bg-space-600/60 text-sm text-space-100 placeholder:text-space-400 outline-none focus:ring-1 focus:ring-coral-500/50 transition-all"
            />
          </div>
          <button
            className={cn(
              'flex items-center justify-center w-9 h-9 rounded-full transition-all',
              inputText.trim()
                ? 'bg-coral-500 text-white active:scale-90'
                : 'bg-space-600/60 text-space-400',
            )}
            onClick={handleSubmit}
            disabled={!inputText.trim()}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
