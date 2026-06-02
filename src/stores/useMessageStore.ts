import { create } from 'zustand'
import type { Conversation, Message } from '@/types'
import { fetchConversations, fetchMessages } from '@/mock'

interface MessageState {
  conversations: Conversation[]
  currentMessages: Message[]
  currentConversationId: string | null
  loading: boolean
  fetchConversations: () => Promise<void>
  fetchMessages: (conversationId: string) => Promise<void>
  sendMessage: (conversationId: string, content: string, type?: 'text' | 'emoji') => void
  markAsRead: (conversationId: string) => void
  recallMessage: (messageId: string) => void
  getTotalUnread: () => number
}

export const useMessageStore = create<MessageState>()((set, get) => ({
  conversations: [],
  currentMessages: [],
  currentConversationId: null,
  loading: false,
  fetchConversations: async () => {
    set({ loading: true })
    try {
      const data = await fetchConversations()
      set({ conversations: data })
    } finally {
      set({ loading: false })
    }
  },
  fetchMessages: async (conversationId: string) => {
    set({ loading: true, currentConversationId: conversationId })
    try {
      const data = await fetchMessages(conversationId)
      set({ currentMessages: data })
    } finally {
      set({ loading: false })
    }
  },
  sendMessage: (conversationId: string, content: string, type: 'text' | 'emoji' = 'text') => {
    const newMessage: Message = {
      id: 'msg' + Date.now(),
      conversationId,
      senderId: 'u1',
      content,
      type,
      isRead: true,
      isRecalled: false,
      createdAt: new Date().toISOString(),
    }
    set((state) => {
      const updatedMessages = state.currentConversationId === conversationId
        ? [...state.currentMessages, newMessage]
        : state.currentMessages
      const updatedConversations = state.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, lastMessage: content, lastMessageTime: newMessage.createdAt }
          : c,
      )
      return { currentMessages: updatedMessages, conversations: updatedConversations }
    })
  },
  markAsRead: (conversationId: string) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c,
      ),
      currentMessages: state.currentMessages.map((m) =>
        m.conversationId === conversationId ? { ...m, isRead: true } : m,
      ),
    }))
  },
  recallMessage: (messageId: string) => {
    set((state) => ({
      currentMessages: state.currentMessages.map((m) =>
        m.id === messageId ? { ...m, isRecalled: true } : m,
      ),
    }))
  },
  getTotalUnread: () => {
    return get().conversations.reduce((sum, c) => sum + c.unreadCount, 0)
  },
}))
