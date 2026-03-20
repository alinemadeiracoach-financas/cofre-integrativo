import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import EbooksPage from './pages/Ebooks'
import UsersPage from './pages/Users'
import SalesPage from './pages/Sales'
import ActivitiesPage from './pages/Activities'
import TwoFactorAuthPage from './pages/TwoFactorAuth'
import CouponsPage from './pages/Coupons'
import CouponAnalyticsPage from './pages/CouponAnalytics'
import CouponHistoryPage from './pages/CouponHistory'
import AutomaticCouponsPage from './pages/AutomaticCoupons'
import EmailCampaignsPage from './pages/EmailCampaigns'
import SettingsPage from './pages/Settings'
import LoginPage from './pages/Login'
import { useAuth } from './hooks/useAuth'

const queryClient = new QueryClient()

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Carregando...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/ebooks" element={<EbooksPage />} />
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/sales" element={<SalesPage />} />
                    <Route path="/activities" element={<ActivitiesPage />} />
                    <Route path="/coupons" element={<CouponsPage />} />
                    <Route path="/coupon-analytics" element={<CouponAnalyticsPage />} />
                    <Route path="/coupon-history" element={<CouponHistoryPage />} />
                    <Route path="/automatic-coupons" element={<AutomaticCouponsPage />} />
                    <Route path="/email-campaigns" element={<EmailCampaignsPage />} />
                    <Route path="/2fa" element={<TwoFactorAuthPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </QueryClientProvider>
  )
}
