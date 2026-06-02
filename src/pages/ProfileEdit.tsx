import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, X, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import Avatar from '@/components/Avatar'
import BackHeader from '@/components/BackHeader'
import { useAuthStore } from '@/stores/useAuthStore'
import { useProfileStore } from '@/stores/useProfileStore'

export default function ProfileEditPage() {
  const navigate = useNavigate()
  const { user, setUser } = useAuthStore()
  const { profileUser, updateProfile } = useProfileStore()

  const displayUser = profileUser ?? user

  const [nickname, setNickname] = useState(displayUser?.nickname ?? '')
  const [bio, setBio] = useState(displayUser?.bio ?? '')
  const [tags, setTags] = useState<string[]>(displayUser?.tags ?? [])
  const [tagInput, setTagInput] = useState('')

  const handleAddTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
      setTags([...tags, trimmed])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSave = () => {
    const data = { nickname, bio, tags }
    updateProfile(data)
    if (user) {
      setUser({ ...user, ...data })
    }
    navigate(-1)
  }

  return (
    <div className="min-h-screen bg-space-700">
      <BackHeader
        title="编辑资料"
        rightElements={
          <button
            onClick={handleSave}
            className="text-coral-500 text-sm font-medium"
          >
            保存
          </button>
        }
      />

      <div className="px-4 pt-6">
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <Avatar
              src={displayUser?.avatar}
              name={displayUser?.nickname}
              size="lg"
              className="ring-4 ring-space-600"
            />
            <button className="absolute bottom-0 right-0 w-7 h-7 bg-coral-500 rounded-full flex items-center justify-center shadow-lg">
              <Camera size={14} className="text-white" />
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-space-200 text-sm mb-2">昵称</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="输入昵称"
              className="w-full px-4 py-3 rounded-xl bg-space-600 border border-space-500 text-space-100 text-sm placeholder:text-space-400 focus:outline-none focus:border-coral-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-space-200 text-sm mb-2">个性签名</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="写点什么介绍一下自己吧..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-space-600 border border-space-500 text-space-100 text-sm placeholder:text-space-400 focus:outline-none focus:border-coral-500 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-space-200 text-sm mb-2">兴趣标签</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-coral-500/15 text-coral-400 text-xs border border-coral-500/20"
                >
                  {tag}
                  <button onClick={() => handleRemoveTag(tag)}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="添加标签"
                className="flex-1 px-4 py-2.5 rounded-xl bg-space-600 border border-space-500 text-space-100 text-sm placeholder:text-space-400 focus:outline-none focus:border-coral-500 transition-colors"
              />
              <button
                onClick={handleAddTag}
                className="px-4 py-2.5 rounded-xl bg-coral-500/15 text-coral-400 border border-coral-500/20 text-sm transition-colors hover:bg-coral-500/25"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
