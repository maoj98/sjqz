import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCircleStore } from '@/stores/useCircleStore'

export default function CirclePage() {
  const navigate = useNavigate()
  const { circles, fetchCircles, joinCircle, searchCircles } = useCircleStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchCircles()
  }, [fetchCircles])

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query)
      if (query.trim()) {
        searchCircles(query.trim())
      } else {
        fetchCircles()
      }
    },
    [searchCircles, fetchCircles],
  )

  const joinedCircles = circles.filter((c) => c.isJoined)
  const hotCircles = circles

  return (
    <div className="min-h-screen bg-space-700">
      <header className="sticky top-0 z-40 glass-strong">
        <div className="flex items-center h-12 px-4">
          <h1 className="flex-1 text-space-100 font-bold text-lg">圈子</h1>
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="text-space-200 hover:text-coral-500 transition-colors"
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>
        </div>
        {searchOpen && (
          <div className="px-4 pb-3 animate-slide-down">
            <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
              <Search size={16} className="text-space-300 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="搜索圈子..."
                className="flex-1 bg-transparent text-space-100 text-sm placeholder:text-space-400 outline-none"
                autoFocus
              />
              {searchQuery && (
                <button onClick={() => handleSearch('')} className="text-space-400">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="px-4 pb-6">
        {joinedCircles.length > 0 && (
          <section className="mt-4">
            <h2 className="text-space-100 font-semibold text-base mb-3">我的圈子</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
              {joinedCircles.map((circle) => (
                <button
                  key={circle.id}
                  onClick={() => navigate(`/circle/${circle.id}`)}
                  className="flex flex-col items-center gap-1.5 shrink-0"
                >
                  <div className="w-12 h-12 rounded-full glass-strong flex items-center justify-center text-xl">
                    {circle.icon}
                  </div>
                  <span className="text-space-200 text-xs truncate max-w-[56px]">
                    {circle.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-5">
          <h2 className="text-space-100 font-semibold text-base mb-3">热门圈子</h2>
          <div className="grid grid-cols-2 gap-3">
            {hotCircles.map((circle) => (
              <button
                key={circle.id}
                onClick={() => navigate(`/circle/${circle.id}`)}
                className="glass rounded-2xl p-4 text-left animate-fade-in hover:border-coral-500/20 transition-colors"
              >
                <div className="text-3xl mb-2">{circle.icon}</div>
                <h3 className="text-space-100 font-medium text-sm truncate">{circle.name}</h3>
                <p className="text-space-300 text-xs mt-0.5">
                  {circle.memberCount.toLocaleString()} 成员
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (circle.isJoined) return
                    joinCircle(circle.id)
                  }}
                  className={cn(
                    'mt-3 w-full py-1.5 rounded-lg text-xs font-medium transition-all',
                    circle.isJoined
                      ? 'bg-coral-500/15 text-coral-500 border border-coral-500/30'
                      : 'border border-space-400/40 text-space-200 hover:border-coral-500/50 hover:text-coral-400',
                  )}
                >
                  {circle.isJoined ? '已加入' : '加入'}
                </button>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
