import { create } from 'zustand'
import type { Post } from '@/types'
import { fetchRecommendPosts } from '@/mock'

const PAGE_SIZE = 5

interface PostState {
  posts: Post[]
  recommendPosts: Post[]
  loading: boolean
  hasMore: boolean
  currentPage: number
  fetchRecommendPosts: (page?: number) => Promise<void>
  loadMore: () => Promise<void>
  refresh: () => Promise<void>
  toggleLike: (postId: string) => void
  toggleFavorite: (postId: string) => void
  addPost: (post: Omit<Post, 'id' | 'likeCount' | 'commentCount' | 'shareCount' | 'favoriteCount' | 'isLiked' | 'isFavorited' | 'createdAt'>) => void
}

export const usePostStore = create<PostState>()((set, get) => ({
  posts: [],
  recommendPosts: [],
  loading: false,
  hasMore: true,
  currentPage: 1,
  fetchRecommendPosts: async (page?: number) => {
    const targetPage = page ?? get().currentPage
    set({ loading: true })
    try {
      const result = await fetchRecommendPosts(targetPage, PAGE_SIZE)
      set({
        recommendPosts: targetPage === 1 ? result.data : [...get().recommendPosts, ...result.data],
        hasMore: result.hasMore,
        currentPage: targetPage,
      })
    } finally {
      set({ loading: false })
    }
  },
  loadMore: async () => {
    const { hasMore, loading, currentPage } = get()
    if (!hasMore || loading) return
    await get().fetchRecommendPosts(currentPage + 1)
  },
  refresh: async () => {
    set({ currentPage: 1, hasMore: true })
    await get().fetchRecommendPosts(1)
  },
  toggleLike: (postId: string) => {
    set((state) => ({
      recommendPosts: state.recommendPosts.map((p) =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1 }
          : p,
      ),
      posts: state.posts.map((p) =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1 }
          : p,
      ),
    }))
  },
  toggleFavorite: (postId: string) => {
    set((state) => ({
      recommendPosts: state.recommendPosts.map((p) =>
        p.id === postId
          ? { ...p, isFavorited: !p.isFavorited, favoriteCount: p.isFavorited ? p.favoriteCount - 1 : p.favoriteCount + 1 }
          : p,
      ),
      posts: state.posts.map((p) =>
        p.id === postId
          ? { ...p, isFavorited: !p.isFavorited, favoriteCount: p.isFavorited ? p.favoriteCount - 1 : p.favoriteCount + 1 }
          : p,
      ),
    }))
  },
  addPost: (post) => {
    const newPost: Post = {
      ...post,
      id: 'p' + Date.now(),
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      favoriteCount: 0,
      isLiked: false,
      isFavorited: false,
      createdAt: new Date().toISOString(),
    }
    set((state) => ({
      posts: [newPost, ...state.posts],
      recommendPosts: [newPost, ...state.recommendPosts],
    }))
  },
}))
