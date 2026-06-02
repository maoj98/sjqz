import { useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ImagePlus, AtSign, Hash, X, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import BackHeader from '@/components/BackHeader'
import Avatar from '@/components/Avatar'
import { usePostStore } from '@/stores/usePostStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCircleStore } from '@/stores/useCircleStore'
import { searchUsers } from '@/mock'
import type { User } from '@/types'

export default function PostEditorPage() {
  const { id: circleId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addPost } = usePostStore()
  const user = useAuthStore((s) => s.user)
  const currentCircle = useCircleStore((s) => s.currentCircle)

  const [content, setContent] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [mentionOpen, setMentionOpen] = useState(false)
  const [mentionQuery, setMentionQuery] = useState('')
  const [mentionResults, setMentionResults] = useState<User[]>([])
  const [submitting, setSubmitting] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleContentChange = useCallback((value: string) => {
    setContent(value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    }
  }, [])

  const handleSearchUsers = useCallback(async (query: string) => {
    setMentionQuery(query)
    if (query.trim()) {
      const results = await searchUsers(query.trim())
      setMentionResults(results)
    } else {
      setMentionResults([])
    }
  }, [])

  const handleSelectUser = useCallback(
    (u: User) => {
      const tag = `@${u.nickname} `
      setContent((prev) => prev + tag)
      setMentionOpen(false)
      setMentionQuery('')
      setMentionResults([])
      textareaRef.current?.focus()
    },
    [],
  )

  const handleImagePick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const names = Array.from(files).map((f) => f.name)
    setImages((prev) => [...prev, ...names])
    e.target.value = ''
  }, [])

  const removeImage = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!content.trim() || !user || !circleId || submitting) return
    setSubmitting(true)
    try {
      addPost({
        author: user,
        circleId,
        circleName: currentCircle?.name ?? '',
        content: content.trim(),
        images,
        mentionedUsers: [],
      })
      navigate(-1)
    } finally {
      setSubmitting(false)
    }
  }, [content, user, circleId, currentCircle, images, addPost, navigate, submitting])

  const canSubmit = content.trim().length > 0 && !submitting

  return (
    <div className="min-h-screen bg-space-700 flex flex-col">
      <BackHeader
        title="发帖"
        rightElements={
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={cn(
              'text-sm font-semibold transition-opacity',
              canSubmit ? 'text-coral-500' : 'text-space-500',
            )}
          >
            发布
          </button>
        }
      />

      <div className="flex-1 px-4 py-3">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="分享你的想法..."
          className="w-full bg-transparent text-space-100 text-sm placeholder:text-space-500 outline-none resize-none min-h-[200px] leading-relaxed"
          rows={6}
        />

        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mt-3">
            {images.map((name, i) => (
              <div key={i} className="relative aspect-square glass rounded-xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-space-400 text-xs p-2 text-center truncate">
                  {name}
                </div>
                <button
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-space-800/80 flex items-center justify-center"
                >
                  <X size={12} className="text-space-200" />
                </button>
              </div>
            ))}
          </div>
        )}

        {currentCircle && (
          <div className="mt-3">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-space-500/50 text-lavender text-xs">
              <Hash size={12} />
              {currentCircle.name}
            </span>
          </div>
        )}
      </div>

      <div className="glass-strong safe-bottom">
        <div className="flex items-center gap-1 px-4 py-2.5">
          <button
            onClick={handleImagePick}
            className="w-10 h-10 flex items-center justify-center text-space-300 hover:text-coral-500 transition-colors rounded-xl"
          >
            <ImagePlus size={20} />
          </button>
          <button
            onClick={() => setMentionOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-space-300 hover:text-coral-500 transition-colors rounded-xl"
          >
            <AtSign size={20} />
          </button>
          <button
            className="w-10 h-10 flex items-center justify-center text-space-300 hover:text-coral-500 transition-colors rounded-xl"
          >
            <Hash size={20} />
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {mentionOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => {
              setMentionOpen(false)
              setMentionQuery('')
              setMentionResults([])
            }}
          />
          <div className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto z-50 animate-slide-up">
            <div className="glass-strong rounded-t-2xl max-h-[60vh] flex flex-col">
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <h3 className="text-space-100 font-semibold text-sm">@提及</h3>
                <button
                  onClick={() => {
                    setMentionOpen(false)
                    setMentionQuery('')
                    setMentionResults([])
                  }}
                  className="text-space-400"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="px-4 pb-2">
                <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
                  <Search size={14} className="text-space-400 shrink-0" />
                  <input
                    type="text"
                    value={mentionQuery}
                    onChange={(e) => handleSearchUsers(e.target.value)}
                    placeholder="搜索用户..."
                    className="flex-1 bg-transparent text-space-100 text-sm placeholder:text-space-500 outline-none"
                    autoFocus
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                {mentionResults.length > 0 ? (
                  mentionResults.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => handleSelectUser(u)}
                      className="flex items-center gap-3 w-full py-2.5 px-1 rounded-xl hover:bg-space-500/40 transition-colors"
                    >
                      <Avatar src={u.avatar} name={u.nickname} size="sm" />
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-space-100 text-sm font-medium">{u.nickname}</p>
                        <p className="text-space-400 text-xs truncate">{u.bio}</p>
                      </div>
                    </button>
                  ))
                ) : mentionQuery ? (
                  <div className="text-center py-8 text-space-500 text-sm">未找到用户</div>
                ) : (
                  <div className="text-center py-8 text-space-500 text-sm">输入昵称搜索用户</div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
