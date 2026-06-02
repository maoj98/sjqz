import { create } from 'zustand'
import type { User, Post } from '@/types'
import { users, posts, searchUsers, delay } from '@/mock'

interface ProfileState {
  profileUser: User | null
  userPosts: Post[]
  favoritePosts: Post[]
  followers: User[]
  following: User[]
  loading: boolean
  fetchProfile: (userId?: string) => Promise<void>
  fetchUserPosts: (userId: string) => Promise<void>
  fetchFavorites: () => Promise<void>
  fetchFollowers: (userId: string) => Promise<void>
  fetchFollowing: (userId: string) => Promise<void>
  toggleFollow: (userId: string) => void
  updateProfile: (data: Partial<User>) => void
}

export const useProfileStore = create<ProfileState>()((set, get) => ({
  profileUser: null,
  userPosts: [],
  favoritePosts: [],
  followers: [],
  following: [],
  loading: false,
  fetchProfile: async (userId?: string) => {
    set({ loading: true })
    try {
      const targetId = userId ?? 'u1'
      const user = users.find((u) => u.id === targetId) ?? null
      set({ profileUser: user })
    } finally {
      set({ loading: false })
    }
  },
  fetchUserPosts: async (userId: string) => {
    set({ loading: true })
    try {
      await delay()
      const userPosts = posts.filter((p) => p.author.id === userId)
      set({ userPosts })
    } finally {
      set({ loading: false })
    }
  },
  fetchFavorites: async () => {
    set({ loading: true })
    try {
      await delay()
      const favs = posts.filter((p) => p.isFavorited)
      set({ favoritePosts: favs })
    } finally {
      set({ loading: false })
    }
  },
  fetchFollowers: async (userId: string) => {
    set({ loading: true })
    try {
      await delay()
      const result = await searchUsers(userId === 'u1' ? '摄影' : '')
      set({ followers: result.slice(0, 5) })
    } finally {
      set({ loading: false })
    }
  },
  fetchFollowing: async (userId: string) => {
    set({ loading: true })
    try {
      await delay()
      const result = await searchUsers(userId === 'u1' ? '美食' : '')
      set({ following: result.slice(0, 5) })
    } finally {
      set({ loading: false })
    }
  },
  toggleFollow: (userId: string) => {
    const { following, profileUser } = get()
    const isFollowing = following.some((u) => u.id === userId)
    if (isFollowing) {
      set({ following: following.filter((u) => u.id !== userId) })
    } else {
      const user = users.find((u) => u.id === userId)
      if (user) set({ following: [...following, user] })
    }
    if (profileUser && profileUser.id === userId) {
      set({
        profileUser: {
          ...profileUser,
          followerCount: isFollowing ? profileUser.followerCount - 1 : profileUser.followerCount + 1,
        },
      })
    }
  },
  updateProfile: (data: Partial<User>) => {
    set((state) => ({
      profileUser: state.profileUser ? { ...state.profileUser, ...data } : null,
    }))
  },
}))
