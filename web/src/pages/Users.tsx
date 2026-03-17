import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Download } from 'lucide-react'

interface UserData {
  totalUsers: number
  activeUsers: number
  newUsersThisMonth: number
  averageSessionDuration: number
  usersByCountry: Array<{ country: string; count: number }>
  userActivityByDay: Array<{ date: string; activeUsers: number; newUsers: number }>
  users: Array<{
    id: number
    email: string
    name: string
    createdAt: string
    lastLogin: string
    totalPurchases: number
    totalSpent: number
  }>
}

export default function UsersPage() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/users', { withCredentials: true })
      return response.data as UserData
    },
  })

  const exportToCSV = () => {
    if (!userData) return

    let csv = 'Email,Nome,Data de Cadastro,Último Login,Total de Compras,Total Gasto\n'
    userData.users.forEach((user) => {
      csv += `${user.email},${user.name},${new Date(user.createdAt).toLocaleDateString('pt-BR')},${new Date(user.lastLogin).toLocaleDateString('pt-BR')},${user.totalPurchases},R$ ${(user.totalSpent / 100).toFixed(2)}\n`
    })

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `usuarios_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  if (!userData) {
    return <div className="p-8">Erro ao carregar dados</div>
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gerenciamento de Usuários</h1>
        <button
          onClick={exportToCSV}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
        >
          <Download size={20} /> Exportar CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total de Usuários</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{userData.totalUsers}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Usuários Ativos</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{userData.activeUsers}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Novos Usuários (Mês)</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{userData.newUsersThisMonth}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Sessão Média</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {Math.round(userData.averageSessionDuration / 60)}m
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Activity */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Atividade de Usuários</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={userData.userActivityByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="activeUsers" fill="#8884d8" />
              <Bar dataKey="newUsers" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Users by Country */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Usuários por País</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userData.usersByCountry}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ country, count }) => `${country}: ${count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {userData.usersByCountry.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Lista de Usuários</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Cadastro</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Último Acesso</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Compras</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Total Gasto</th>
              </tr>
            </thead>
            <tbody>
              {userData.users.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">{user.email}</td>
                  <td className="py-3 px-4 text-gray-600">{user.name}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(user.lastLogin).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-4 text-gray-900">{user.totalPurchases}</td>
                  <td className="py-3 px-4 text-gray-900">R$ {(user.totalSpent / 100).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
