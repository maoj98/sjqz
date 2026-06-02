import { create } from 'zustand'
import type { Circle, Post } from '@/types'
import { circles as mockCircles, fetchCirclePosts, searchCircles as mockSearchCircles } from '@/mock'

interface CircleState {
  circles: Circle[]
  currentCircle: Circle | null
  circlePosts: Post[]
  loading: boolean
  fetchCircles: () => Promise<void>
  joinCircle: (circleId: string) => void
  leaveCircle: (circleId: string) => void
  fetchCirclePosts: (circleId: string) => Promise<void>
  searchCircles: (query: string) => Promise<void>
}

export const useCircleStore = create<CircleState>()((set, get) => ({
  circles: [],
  currentCircle: null,
  circlePosts: [],
  loading: false,
  fetchCircles: async () => {
    set({ loading: true })
    try {
      set({ circles: [...mockCircles] })
    } finally {
      set({ loading: false })
    }
  },
  joinCircle: (circleId: string) => {
    set((state) => ({
      circles: state.circles.map((c) =>
        c.id === circleId ? { ...c, isJoined: true, memberCount: c.memberCount + 1 } : c,
      ),
    }))
    const circle = get().circles.find((c) => c.id === circleId)
    if (circle) set({ currentCircle: { ...circle, isJoined: true, memberCount: circle.memberCount + 1 } })
  },
  leaveCircle: (circleId: string) => {
    set((state) => ({
      circles: state.circles.map((c) =>
        c.id === circleId ? { ...c, isJoined: false, memberCount: c.memberCount - 1 } : c,
      ),
    }))
    const circle = get().circles.find((c) => c.id === circleId)
    if (circle) set({ currentCircle: { ...circle, isJoined: false, memberCount: circle.memberCount - 1 } })
  },
  fetchCirclePosts: async (circleId: string) => {
    set({ loading: true })
    try {
      const result = await fetchCirclePosts(circleId, 1, 20)
      set({ circlePosts: result.data })
      const circle = get().circles.find((c) => c.id === circleId) ?? null
      set({ currentCircle: circle })
    } finally {
      set({ loading: false })
    }
  },
  searchCircles: async (query: string) => {
    set({ loading: true })
    try {
      const result = await mockSearchCircles(query)
      set({ circles: result })
    } finally {
      set({ loading: false })
    }
  },
}))
