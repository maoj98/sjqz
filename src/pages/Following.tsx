import { useEffect } from 'react'
import { UserCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import BackHeader from '@/components/BackHeader'
import Avatar from '@/components/Avatar'
import { useAuthStore } from '@/stores/useAuthStore'
import { useProfileStore } from '@/stores/useProfileStore'

export default function FollowingPage() {
  const { user } = useAuthStore()
  const { following, loading, fetchFollowing, toggleFollow } = useProfileStore()

  useEffect(() => {
    if (user) fetchFollowing(user.id)
  }, [user, fetchFollowing])

  return (
    <div className="min-h-screen bg-space-700">
      <BackHeader title="关注" />

      <div className="p-4 space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 animate-pulse-slow flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-space-500" />
              <div className="flex-1">
                <div className="h-3 w-20 bg-space-500 rounded mb-1" />
                <div className="h-2 w-32 bg-space-500 rounded" />
              </div>
              <div className="h-7 w-16 bg-space-500 rounded-lg" />
            </div>
          ))
        ) : following.length > 0 ? (
          following.map((followedUser) => (
            <div key={followedUser.id} className="glass rounded-xl p-4 flex items-center gap-3 animate-slide-up">
              <Avatar src={followedUser.avatar} name={followedUser.nickname} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-space-100 text-sm font-medium truncate">{followedUser.nickname}</p>
                {followedUser.bio && (
                  <p className="text-space-300 text-xs truncate mt-0.5">{followedUser.bio}</p>
                )}
              </div>
              <button
                onClick={() => toggleFollow(followedUser.id)}
                className={cn(
                  'px-4 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  'bg-space-500 text-space-200 border border-space-400',
                )}
              >
                已关注
              </button>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-space-300">
            <UserCheck size={40} className="mb-3 opacity-40" />
            <p className="text-sm">暂无关注</p>
          </div>
        )}
      </div>
    </div>
  )
}
