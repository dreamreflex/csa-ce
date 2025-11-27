import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ConfigProvider, App as AntApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { HashRouter, Routes, Route } from 'react-router-dom'
import App from './App.tsx'
import Dashboard from './pages/Dashboard'
import Tickets from './pages/Tickets'
import Login from './pages/Login'
import OAuthConnect from './pages/OAuthConnect'
import AuthCallback from './pages/AuthCallback'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from '@/services/auth'
import Profile from './pages/Profile'
import BusinessAccountPage from './pages/BusinessAccount'
import MyContracts from './pages/MyContracts'
import MyProjects from './pages/MyProjects'
import ProjectDetail from './pages/ProjectDetail'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#1677ff' } }}>
      <AntApp>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/oauth/callback" element={<AuthCallback />} />
              <Route element={<RequireAuth />}> 
                <Route path="/" element={<App />}>
                  <Route index element={<Dashboard />} />
                  <Route path="tickets" element={<Tickets />} />
                  <Route path="projects" element={<MyProjects />} />
                  <Route path="projects/:projectId" element={<ProjectDetail />} />
                  <Route path="oauth/connect" element={<OAuthConnect />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="business-account" element={<BusinessAccountPage />} />
                  <Route path="contracts" element={<MyContracts />} />
                </Route>
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
)

