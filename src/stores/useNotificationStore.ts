import { create } from 'zustand'
import type { Notification } from '@/types'
import { fetchNotifications } from '@/mock'

interface NotificationState {
  notifications: Notification[]
  loading: boolean
  fetchNotifications: () => Promise<void>
  markAsRead: (notificationId: string) => void
  markAllAsRead: () => void
  getUnreadCount: () => number
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: [],
  loading: false,
  fetchNotifications: async () => {
    set({ loading: true })
    try {
      const data = await fetchNotifications()
      set({ notifications: data })
    } finally {
      set({ loading: false })
    }
  },
  markAsRead: (notificationId: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n,
      ),
    }))
  },
  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
    }))
  },
  getUnreadCount: () => {
    return get().notifications.filter((n) => !n.isRead).length
  },
}))
