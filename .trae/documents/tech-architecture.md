## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        "React 18" --> "React Router v6"
        "React Router v6" --> "路由守卫"
        "React 18" --> "Zustand 状态管理"
        "Zustand 状态管理" --> "Mock 数据服务"
        "React 18" --> "Tailwind CSS"
    end
    subgraph "页面层"
        "路由守卫" --> "首页"
        "路由守卫" --> "圈子页"
        "路由守卫" --> "动态页"
        "路由守卫" --> "私信页"
        "路由守卫" --> "个人中心"
        "路由守卫" --> "登录页"
    end
    subgraph "数据层"
        "Mock 数据服务" --> "本地 JSON 数据"
        "Mock 数据服务" --> "模拟 API 延迟"
    end
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **状态管理**：Zustand（轻量、无 boilerplate）
- **路由**：React Router v6（带路由守卫拦截）
- **样式方案**：Tailwind CSS 3（原子化 CSS）
- **图标库**：lucide-react
- **后端**：无（纯前端 Mock 数据）
- **数据方案**：本地 Mock JSON + 模拟 API 异步延迟

## 3. 路由定义

| 路由 | 用途 | 需登录 |
|------|------|--------|
| `/login` | 登录注册页 | 否 |
| `/` | 首页推荐瀑布流 | 否（浏览）/ 是（互动） |
| `/circle` | 圈子话题列表 | 是 |
| `/circle/:id` | 圈子详情 | 是 |
| `/circle/:id/post` | 发帖编辑器 | 是 |
| `/feed` | 动态列表 | 是 |
| `/feed/:id` | 动态详情（评论/楼中楼） | 是 |
| `/message` | 私信会话列表 | 是 |
| `/message/:id` | 聊天界面 | 是 |
| `/profile` | 个人中心 | 是 |
| `/profile/:id` | 他人主页 | 是 |
| `/profile/edit` | 编辑资料 | 是 |
| `/profile/posts` | 我的帖子 | 是 |
| `/profile/favorites` | 我的收藏 | 是 |
| `/profile/followers` | 粉丝列表 | 是 |
| `/profile/following` | 关注列表 | 是 |

## 4. API 定义（Mock）

### 4.1 用户相关

```typescript
interface User {
  id: string
  nickname: string
  avatar: string
  bio: string
  tags: string[]
  followerCount: number
  followingCount: number
  postCount: number
}

interface AuthState {
  isLoggedIn: boolean
  user: User | null
  token: string | null
}
```

### 4.2 帖子相关

```typescript
interface Post {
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

interface Comment {
  id: string
  postId: string
  author: User
  content: string
  likeCount: number
  isLiked: boolean
  replies: Comment[]
  createdAt: string
}
```

### 4.3 圈子相关

```typescript
interface Circle {
  id: string
  name: string
  icon: string
  description: string
  memberCount: number
  postCount: number
  isJoined: boolean
  tags: string[]
}
```

### 4.4 私信相关

```typescript
interface Conversation {
  id: string
  participant: User
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: 'text' | 'emoji'
  isRead: boolean
  isRecalled: boolean
  createdAt: string
}
```

### 4.5 动态通知

```typescript
interface Notification {
  id: string
  type: 'like' | 'comment' | 'follow' | 'mention'
  fromUser: User
  postId?: string
  content?: string
  isRead: boolean
  createdAt: string
}
```

## 5. 数据模型

```mermaid
erDiagram
    "User" ||--o{ "Post" : "发布"
    "User" ||--o{ "Comment" : "评论"
    "User" ||--o{ "Message" : "发送"
    "User" ||--o{ "Notification" : "接收"
    "User" }o--o{ "Circle" : "加入"
    "Circle" ||--o{ "Post" : "包含"
    "Post" ||--o{ "Comment" : "拥有"
    "Comment" ||--o{ "Comment" : "回复"
    "User" }o--o{ "Conversation" : "参与"
    "Conversation" ||--o{ "Message" : "包含"
    "User" }o--o{ "User" : "关注"
```

## 6. 状态管理设计

### 6.1 Store 划分

| Store | 职责 |
|-------|------|
| `useAuthStore` | 登录态、用户信息、token |
| `usePostStore` | 帖子列表、推荐数据、加载状态 |
| `useCircleStore` | 圈子列表、圈子详情、已加入圈子 |
| `useCommentStore` | 评论数据、楼中楼嵌套 |
| `useMessageStore` | 会话列表、聊天消息、未读计数 |
| `useNotificationStore` | 通知列表、未读红点 |
| `useProfileStore` | 个人资料、帖子/收藏/关注数据 |

### 6.2 Mock 数据策略

- 所有数据存放在 `src/mock/` 目录
- 使用 `setTimeout` 模拟网络延迟（200-500ms）
- Zustand store 的 action 调用 mock 函数获取数据
- 支持增删改操作（内存中修改 mock 数据）
