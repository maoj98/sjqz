import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import Layout from '@/components/Layout'
import AuthGuard from '@/components/AuthGuard'
import Home from '@/pages/Home'
import LoginPage from '@/pages/Login'
import CirclePage from '@/pages/Circle'
import CircleDetailPage from '@/pages/CircleDetail'
import PostEditorPage from '@/pages/PostEditor'
import FeedPage from '@/pages/Feed'
import FeedDetailPage from '@/pages/FeedDetail'
import MessagePage from '@/pages/Message'
import ChatPage from '@/pages/Chat'
import ProfilePage from '@/pages/Profile'
import ProfileEditPage from '@/pages/ProfileEdit'
import MyPostsPage from '@/pages/MyPosts'
import FavoritesPage from '@/pages/Favorites'
import FollowersPage from '@/pages/Followers'
import FollowingPage from '@/pages/Following'

function ProtectedLayout() {
  return (
    <AuthGuard>
      <Outlet />
    </AuthGuard>
  )
}

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/circle" element={<CirclePage />} />
            <Route path="/circle/:id" element={<CircleDetailPage />} />
            <Route path="/circle/:id/post" element={<PostEditorPage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/feed/:id" element={<FeedDetailPage />} />
            <Route path="/message" element={<MessagePage />} />
            <Route path="/message/:id" element={<ChatPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<ProfileEditPage />} />
            <Route path="/profile/posts" element={<MyPostsPage />} />
            <Route path="/profile/favorites" element={<FavoritesPage />} />
            <Route path="/profile/followers" element={<FollowersPage />} />
            <Route path="/profile/following" element={<FollowingPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
