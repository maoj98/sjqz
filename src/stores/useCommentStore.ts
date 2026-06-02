import { create } from 'zustand'
import type { Comment } from '@/types'
import { fetchPostComments } from '@/mock'

interface CommentState {
  comments: Record<string, Comment[]>
  loading: boolean
  fetchComments: (postId: string) => Promise<void>
  addComment: (postId: string, content: string, replyToId?: string) => void
  toggleLikeComment: (commentId: string) => void
}

function toggleLikeInList(comments: Comment[], commentId: string): Comment[] {
  return comments.map((c) => {
    if (c.id === commentId) {
      return { ...c, isLiked: !c.isLiked, likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1 }
    }
    if (c.replies.length > 0) {
      return { ...c, replies: toggleLikeInList(c.replies, commentId) }
    }
    return c
  })
}

export const useCommentStore = create<CommentState>()((set, get) => ({
  comments: {},
  loading: false,
  fetchComments: async (postId: string) => {
    set({ loading: true })
    try {
      const data = await fetchPostComments(postId)
      set((state) => ({ comments: { ...state.comments, [postId]: data } }))
    } finally {
      set({ loading: false })
    }
  },
  addComment: (postId: string, content: string, replyToId?: string) => {
    const newComment: Comment = {
      id: 'cm' + Date.now(),
      postId,
      author: { id: 'u1', nickname: '林小溪', avatar: '', bio: '', tags: [], followerCount: 0, followingCount: 0, postCount: 0 },
      content,
      likeCount: 0,
      isLiked: false,
      replies: [],
      createdAt: new Date().toISOString(),
    }
    set((state) => {
      const existing = state.comments[postId] ?? []
      if (replyToId) {
        const addReply = (comments: Comment[]): Comment[] =>
          comments.map((c) => {
            if (c.id === replyToId) {
              return { ...c, replies: [...c.replies, newComment] }
            }
            if (c.replies.length > 0) {
              return { ...c, replies: addReply(c.replies) }
            }
            return c
          })
        return { comments: { ...state.comments, [postId]: addReply(existing) } }
      }
      return { comments: { ...state.comments, [postId]: [...existing, newComment] } }
    })
  },
  toggleLikeComment: (commentId: string) => {
    set((state) => {
      const updated: Record<string, Comment[]> = {}
      for (const [postId, list] of Object.entries(state.comments)) {
        updated[postId] = toggleLikeInList(list, commentId)
      }
      return { comments: updated }
    })
  },
}))
