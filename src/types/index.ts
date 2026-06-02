export interface User {
  id: string
  nickname: string
  avatar: string
  bio: string
  tags: string[]
  followerCount: number
  followingCount: number
  postCount: number
}

export interface Post {
  id: string
  author: User
  circleId: string
  circleName: string
  content: string
  images: string[]
  mentionedUsers: User[]
  likeCount: number
  commentCount: number
  shareCount: number
  favoriteCount: number
  isLiked: boolean
  isFavorited: boolean
  createdAt: string
}

export interface Comment {
  id: string
  postId: string
  author: User
  content: string
  likeCount: number
  isLiked: boolean
  replies: Comment[]
  createdAt: string
}

export interface Circle {
  id: string
  name: string
  icon: string
  description: string
  memberCount: number
  postCount: number
  isJoined: boolean
  tags: string[]
}

export interface Conversation {
  id: string
  participant: User
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: 'text' | 'emoji'
  isRead: boolean
  isRecalled: boolean
  createdAt: string
}

export interface Notification {
  id: string
  type: 'like' | 'comment' | 'follow' | 'mention'
  fromUser: User
  postId?: string
  content?: string
  isRead: boolean
  createdAt: string
}
