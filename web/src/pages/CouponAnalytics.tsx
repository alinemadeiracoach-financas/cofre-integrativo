import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, DollarSign, Users, Target } from 'lucide-react'

interface CouponAnalytics {
  id: number
  code: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  maxUses?: number
  currentUses: number
  totalRevenueLost: number
  conversionRate: number
  averageDiscountPerUse: number
  createdAt: string
}

interface DashboardMetrics {
  totalCouponsActive: number
  totalUsesThisMonth: number
  totalRevenueLost: number
  averageConversionRate: number
}

export default function CouponAnalyticsPage() {
  // Fetch coupons analytics
  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['coupons', 'analytics'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/coupons/analytics', { withCredentials: true })
      return response.data as CouponAnalytics[]
    },
  })

  // Calculate dashboard metrics
  const metrics = useMemo(() => {
    const activeCoupons = coupons.filter(c => new Date(c.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    const totalUses = coupons.reduce((sum, c) => sum + c.currentUses, 0)
    const totalRevenueLost = coupons.reduce((sum, c) => sum + c.totalRevenueLost, 0)
    const avgConversion = coupons.length > 0 ? coupons.reduce((sum, c) => sum + c.conversionRate, 0) / coupons.length : 0

    return {
      totalCouponsActive: activeCoupons.length,
      totalUsesThisMonth: totalUses,
      totalRevenueLost,
      averageConversionRate: avgConversion,
    }
  }, [coupons])

  // Data for most used coupons chart
  const mostUsedCoupons = useMemo(() => {
    return coupons
      .sort((a, b) => b.currentUses - a.currentUses)
      .slice(0, 5)
      .map(c => ({
        name: c.code,
        uses: c.currentUses,
        revenue: c.totalRevenueLost / 100,
      }))
  }, [coupons])

  // Data for conversion rate chart
  const conversionRateData = useMemo(() => {
    return coupons
      .sort((a, b) => b.conversionRate - a.conversionRate)
      .slice(0, 5)
      .map(c => ({
        name: c.code,
        rate: Math.round(c.conversionRate * 100),
      }))
  }, [coupons])

  // Data for revenue impact pie chart
  const revenueImpactData = useMemo(() => {
    const topCoupons = coupons
      .sort((a, b) => b.totalRevenueLost - a.totalRevenueLost)
      .slice(0, 5)

    return topCoupons.map(c => ({
      name: c.code,
      value: c.totalRevenueLost / 100,
    }))
  }, [coupons])

  // Colors for charts
  const COLORS = ['#0a7ea4', '#ff8c42', '#22c55e', '#f59e0b', '#ef4444']

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Análise de Cupons</h1>
        <p className="text-gray-600 mt-2">Métricas e desempenho dos cupons de desconto</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Cupons Ativos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {metrics.totalCouponsActive}
              </p>
            </div>
            <Target size={32} className="text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Usos (30 dias)</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {metrics.totalUsesThisMonth}
              </p>
            </div>
            <Users size={32} className="text-green-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Receita Perdida</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                R$ {(metrics.totalRevenueLost / 100).toFixed(2)}
              </p>
            </div>
            <DollarSign size={32} className="text-red-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Taxa Conversão Média</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {Math.round(metrics.averageConversionRate * 100)}%
              </p>
            </div>
            <TrendingUp size={32} className="text-orange-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Most Used Coupons */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Cupons Mais Usados</h2>
          {mostUsedCoupons.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mostUsedCoupons}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="uses" fill="#0a7ea4" name="Usos" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-600 text-center py-8">Nenhum dado disponível</p>
          )}
        </div>

        {/* Conversion Rate */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Taxa de Conversão</h2>
          {conversionRateData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={conversionRateData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis label={{ value: 'Taxa (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#22c55e"
                  name="Taxa (%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-600 text-center py-8">Nenhum dado disponível</p>
          )}
        </div>
      </div>

      {/* Revenue Impact */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Impacto na Receita (Top 5)</h2>
        {revenueImpactData.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenueImpactData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: R$ ${value.toFixed(2)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {revenueImpactData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3">
              {revenueImpactData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="font-semibold text-gray-900">{item.name}</span>
                  </div>
                  <span className="text-gray-600">R$ {item.value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-gray-600 text-center py-8">Nenhum dado disponível</p>
        )}
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Código</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tipo</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Usos</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Taxa Conversão</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Receita Perdida</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Desconto Médio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-semibold text-gray-900">{coupon.code}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {coupon.discountType === 'percentage' ? (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {coupon.discountValue}%
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                      R$ {(coupon.discountValue / 100).toFixed(2)}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{coupon.currentUses}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {Math.round(coupon.conversionRate * 100)}%
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-red-600">
                  R$ {(coupon.totalRevenueLost / 100).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  R$ {(coupon.averageDiscountPerUse / 100).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
