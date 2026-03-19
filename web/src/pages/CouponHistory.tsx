import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Calendar, Filter, Download, TrendingDown } from 'lucide-react'

interface CouponTransaction {
  id: number
  couponId: number
  code: string
  userId: number
  userName: string
  email: string
  ebookId: number
  ebookTitle: string
  discountAmount: number
  usedAt: string
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  pages: number
}

export default function CouponHistoryPage() {
  const [selectedCoupon, setSelectedCoupon] = useState<string>('')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)

  // Fetch transaction history
  const { data: historyData, isLoading } = useQuery({
    queryKey: ['coupon-history', selectedCoupon, startDate, endDate, page, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedCoupon) params.append('couponId', selectedCoupon)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      params.append('page', page.toString())
      params.append('limit', limit.toString())

      const response = await axios.get(`/api/admin/coupon-history?${params}`, {
        withCredentials: true,
      })
      return response.data as { data: CouponTransaction[]; pagination: PaginationInfo }
    },
  })

  // Fetch available coupons for filter
  const { data: coupons = [] } = useQuery({
    queryKey: ['coupons', 'list'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/coupons', { withCredentials: true })
      return response.data
    },
  })

  // Calculate statistics
  const stats = useMemo(() => {
    if (!historyData?.data) return { totalTransactions: 0, totalDiscount: 0, avgDiscount: 0 }

    const transactions = historyData.data
    const totalDiscount = transactions.reduce((sum, t) => sum + t.discountAmount, 0)
    const avgDiscount = transactions.length > 0 ? totalDiscount / transactions.length : 0

    return {
      totalTransactions: historyData.pagination.total,
      totalDiscount,
      avgDiscount,
    }
  }, [historyData])

  const handleExportCSV = () => {
    if (!historyData?.data) return

    const headers = ['Data', 'Cupom', 'Usuário', 'E-book', 'Desconto', 'Email']
    const rows = historyData.data.map(t => [
      new Date(t.usedAt).toLocaleDateString('pt-BR'),
      t.code,
      t.userName,
      t.ebookTitle,
      `R$ ${(t.discountAmount / 100).toFixed(2)}`,
      t.email,
    ])

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coupon-history-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const handleResetFilters = () => {
    setSelectedCoupon('')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Histórico de Transações com Cupons</h1>
        <p className="text-gray-600 mt-2">Acompanhe todas as compras realizadas com cupons de desconto</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total de Transações</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalTransactions}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Desconto Total</p>
          <p className="text-3xl font-bold text-red-600 mt-2">
            R$ {(stats.totalDiscount / 100).toFixed(2)}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Desconto Médio</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">
            R$ {(stats.avgDiscount / 100).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Coupon Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cupom</label>
            <select
              value={selectedCoupon}
              onChange={(e) => {
                setSelectedCoupon(e.target.value)
                setPage(1)
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos os cupons</option>
              {coupons.map((coupon: any) => (
                <option key={coupon.id} value={coupon.id}>
                  {coupon.code}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Data Inicial</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  setPage(1)
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* End Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Data Final</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value)
                  setPage(1)
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-end gap-2">
            <button
              onClick={handleResetFilters}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              Limpar
            </button>
            <button
              onClick={handleExportCSV}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
            >
              <Download size={18} />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Carregando...</div>
        ) : historyData?.data && historyData.data.length > 0 ? (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Data</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Cupom</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Usuário</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">E-book</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Desconto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {historyData.data.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(transaction.usedAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                        {transaction.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{transaction.userName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{transaction.ebookTitle}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{transaction.email}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-red-600 text-right">
                      -R$ {(transaction.discountAmount / 100).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Mostrando {(page - 1) * limit + 1} a{' '}
                {Math.min(page * limit, historyData.pagination.total)} de{' '}
                {historyData.pagination.total} transações
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>

                {Array.from({ length: historyData.pagination.pages }, (_, i) => i + 1)
                  .filter(p => Math.abs(p - page) <= 2 || p === 1 || p === historyData.pagination.pages)
                  .map((p, i, arr) => (
                    <div key={p}>
                      {i > 0 && arr[i - 1] !== p - 1 && <span className="px-2 py-2">...</span>}
                      <button
                        onClick={() => setPage(p)}
                        className={`px-4 py-2 rounded-lg ${
                          p === page
                            ? 'bg-blue-600 text-white'
                            : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {p}
                      </button>
                    </div>
                  ))}

                <button
                  onClick={() => setPage(Math.min(historyData.pagination.pages, page + 1))}
                  disabled={page === historyData.pagination.pages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Próximo
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center">
            <TrendingDown size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Nenhuma transação encontrada</p>
          </div>
        )}
      </div>
    </div>
  )
}
