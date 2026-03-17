import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { Download } from 'lucide-react'

interface SalesData {
  revenueByDay: Array<{ date: string; revenue: number; sales: number }>
  revenueByMonth: Array<{ month: string; revenue: number }>
  topEbooks: Array<{ title: string; sales: number; revenue: number }>
  salesStats: {
    totalSales: number
    totalRevenue: number
    averageOrderValue: number
    conversionRate: number
  }
}

export default function SalesPage() {
  const [dateRange, setDateRange] = useState('30') // days

  const { data: salesData, isLoading } = useQuery({
    queryKey: ['sales', dateRange],
    queryFn: async () => {
      const response = await axios.get(`/api/admin/sales?days=${dateRange}`, {
        withCredentials: true,
      })
      return response.data as SalesData
    },
  })

  const exportToCSV = () => {
    if (!salesData) return

    let csv = 'Data,Receita,Vendas\n'
    salesData.revenueByDay.forEach((item) => {
      csv += `${item.date},R$ ${(item.revenue / 100).toFixed(2)},${item.sales}\n`
    })

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vendas_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  if (!salesData) {
    return <div className="p-8">Erro ao carregar dados</div>
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Relatório de Vendas</h1>
        <div className="flex gap-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="365">Último ano</option>
          </select>
          <button
            onClick={exportToCSV}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
          >
            <Download size={20} /> Exportar CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total de Vendas</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{salesData.salesStats.totalSales}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Receita Total</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            R$ {(salesData.salesStats.totalRevenue / 100).toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Ticket Médio</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            R$ {(salesData.salesStats.averageOrderValue / 100).toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Taxa de Conversão</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {(salesData.salesStats.conversionRate * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Day */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Receita por Dia</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData.revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" fill="#8884d8" stroke="#8884d8" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Month */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Receita por Mês</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top E-books */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Top E-books</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">E-book</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Vendas</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Receita</th>
              </tr>
            </thead>
            <tbody>
              {salesData.topEbooks.map((ebook, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">{ebook.title}</td>
                  <td className="py-3 px-4 text-gray-600">{ebook.sales}</td>
                  <td className="py-3 px-4 text-gray-900">R$ {(ebook.revenue / 100).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
