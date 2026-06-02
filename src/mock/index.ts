import type { Post, Comment, Conversation, Message, Notification, User, Circle } from '../types'
import { users } from './users'
import { posts } from './posts'
import { circles } from './circles'
import { comments } from './comments'
import { conversations } from './conversations'
import { messages } from './messages'
import { notifications } from './notifications'

export { users, posts, circles, comments, conversations, messages, notifications }

export function delay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchRecommendPosts(
  page: number,
  pageSize: number,
): Promise<{ data: Post[]; hasMore: boolean }> {
  await delay()
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const data = posts.slice(start, end)
  return { data, hasMore: end < posts.length }
}

export async function fetchCirclePosts(
  circleId: string,
  page: number,
  pageSize: number,
): Promise<{ data: Post[]; hasMore: boolean }> {
  await delay()
  const filtered = posts.filter((p) => p.circleId === circleId)
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const data = filtered.slice(start, end)
  return { data, hasMore: end < filtered.length }
}

export async function fetchPostComments(postId: string): Promise<Comment[]> {
  await delay()
  return comments.filter((c) => c.postId === postId)
}

export async function fetchConversations(): Promise<Conversation[]> {
  await delay()
  return conversations
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  await delay()
  return messages.filter((m) => m.conversationId === conversationId)
}

export async function fetchNotifications(): Promise<Notification[]> {
  await delay()
  return notifications
}

export async function searchUsers(query: string): Promise<User[]> {
  await delay()
  const q = query.toLowerCase()
  return users.filter(
    (u) =>
      u.nickname.toLowerCase().includes(q) ||
      u.tags.some((t) => t.toLowerCase().includes(q)),
  )
}

export async function searchCircles(query: string): Promise<Circle[]> {
  await delay()
  const q = query.toLowerCase()
  return circles.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q)),
  )
}
