import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store/store'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Notifications from './pages/Notifications'
import Messages from './pages/Messages'
import Profile from './pages/Profile'
import Status from './pages/Status'
import Bookmarks from './pages/Bookmarks'
import Communities from './pages/Communities'
import CommunityDetail from './pages/CommunityDetail'
import Lists from './pages/Lists'
import Search from './pages/Search'
import Settings from './pages/Settings'
import Spaces from './pages/Spaces'
import Connections from './pages/Connections'
import Drafts from './pages/Drafts'

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/communities" element={<Communities />} />
            <Route path="/community/:id" element={<CommunityDetail />} />
            <Route path="/lists" element={<Lists />} />
            <Route path="/search" element={<Search />} />
            <Route path="/status/:id" element={<Status />} />
            <Route path="/profile/:handle" element={<Profile />} />
            <Route path="/connections/:mode/:handle" element={<Connections />} />
            <Route path="/drafts" element={<Drafts />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/spaces" element={<Spaces />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
