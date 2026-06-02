import type { Conversation } from '../types'
import { users } from './users'

const u2 = users[1], u3 = users[2], u4 = users[3]
const u5 = users[4], u7 = users[6]

export const conversations: Conversation[] = [
  {
    id: 'conv1',
    participant: u2,
    lastMessage: '那个抹茶蛋糕的配方能再发我一次吗？',
    lastMessageTime: '2026-05-30T15:30:00Z',
    unreadCount: 2,
  },
  {
    id: 'conv2',
    participant: u3,
    lastMessage: '稻城的照片我整理好了，等下发你！',
    lastMessageTime: '2026-05-30T12:15:00Z',
    unreadCount: 0,
  },
  {
    id: 'conv3',
    participant: u4,
    lastMessage: '新歌太好听了！什么时候出完整版？',
    lastMessageTime: '2026-05-29T22:45:00Z',
    unreadCount: 5,
  },
  {
    id: 'conv4',
    participant: u5,
    lastMessage: '明天早上一起去跑步吗？6点老地方',
    lastMessageTime: '2026-05-29T20:00:00Z',
    unreadCount: 1,
  },
  {
    id: 'conv5',
    participant: u7,
    lastMessage: '今晚开黑不？我约了两个人还差一个',
    lastMessageTime: '2026-05-30T18:30:00Z',
    unreadCount: 3,
  },
]
