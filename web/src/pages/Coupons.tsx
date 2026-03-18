import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Plus, Edit2, Trash2, Copy, Check, TrendingUp, DollarSign, Percent } from 'lucide-react'

interface Coupon {
  id: number
  code: string
  description?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  maxUses?: number
  currentUses: number
  minPurchaseAmount?: number
  maxDiscountAmount?: number
  validFrom: string
  validUntil: string
  active: number
  createdAt: string
}

interface CouponUsage {
  id: number
  couponId: number
  userId: number
  purchaseId?: number
  discountAmount: number
  usedAt: string
}

export default function CouponsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showReport, setShowReport] = useState<number | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as const,
    discountValue: 10,
    maxUses: '',
    minPurchaseAmount: '',
    maxDiscountAmount: '',
    validFrom: '',
    validUntil: '',
  })

  // Fetch coupons
  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/coupons', { withCredentials: true })
      return response.data as Coupon[]
    },
  })

  // Fetch coupon usage report
  const { data: usageReport = [] } = useQuery({
    queryKey: ['coupons', 'usage', showReport],
    queryFn: async () => {
      if (!showReport) return []
      const response = await axios.get(`/api/admin/coupons/${showReport}/usage`, { withCredentials: true })
      return response.data as CouponUsage[]
    },
    enabled: !!showReport,
  })

  // Create/Update coupon
  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        ...formData,
        maxUses: formData.maxUses ? parseInt(formData.maxUses) : null,
        minPurchaseAmount: formData.minPurchaseAmount ? parseInt(formData.minPurchaseAmount) * 100 : null,
        maxDiscountAmount: formData.maxDiscountAmount ? parseInt(formData.maxDiscountAmount) * 100 : null,
        validFrom: new Date(formData.validFrom),
        validUntil: new Date(formData.validUntil),
      }

      if (editingId) {
        await axios.put(`/api/admin/coupons/${editingId}`, data, { withCredentials: true })
      } else {
        await axios.post('/api/admin/coupons', data, { withCredentials: true })
      }
    },
    onSuccess: () => {
      setSuccessMessage(editingId ? 'Cupom atualizado!' : 'Cupom criado!')
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      setShowForm(false)
      setEditingId(null)
      setFormData({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 10,
        maxUses: '',
        minPurchaseAmount: '',
        maxDiscountAmount: '',
        validFrom: '',
        validUntil: '',
      })
      setTimeout(() => setSuccessMessage(''), 3000)
    },
  })

  // Delete coupon
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await axios.delete(`/api/admin/coupons/${id}`, { withCredentials: true })
    },
    onSuccess: () => {
      setSuccessMessage('Cupom deletado!')
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      setTimeout(() => setSuccessMessage(''), 3000)
    },
  })

  const handleEdit = (coupon: Coupon) => {
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxUses: coupon.maxUses?.toString() || '',
      minPurchaseAmount: coupon.minPurchaseAmount ? (coupon.minPurchaseAmount / 100).toString() : '',
      maxDiscountAmount: coupon.maxDiscountAmount ? (coupon.maxDiscountAmount / 100).toString() : '',
      validFrom: coupon.validFrom.split('T')[0],
      validUntil: coupon.validUntil.split('T')[0],
    })
    setEditingId(coupon.id)
    setShowForm(true)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const isExpired = (coupon: Coupon) => new Date(coupon.validUntil) < new Date()
  const isActive = (coupon: Coupon) => coupon.active === 1 && !isExpired(coupon)

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cupons e Promoções</h1>
          <p className="text-gray-600 mt-2">Gerencie códigos de desconto e promoções</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null)
            setFormData({
              code: '',
              description: '',
              discountType: 'percentage',
              discountValue: 10,
              maxUses: '',
              minPurchaseAmount: '',
              maxDiscountAmount: '',
              validFrom: '',
              validUntil: '',
            })
            setShowForm(!showForm)
          }}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Novo Cupom
        </button>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {successMessage}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {editingId ? 'Editar Cupom' : 'Novo Cupom'}
          </h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código do Cupom
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="PROMO2024"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Desconto
              </label>
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="percentage">Percentual (%)</option>
                <option value="fixed">Valor Fixo (R$)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor do Desconto
              </label>
              <input
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: parseInt(e.target.value) })}
                placeholder="10"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Máximo de Usos (deixe em branco para ilimitado)
              </label>
              <input
                type="number"
                value={formData.maxUses}
                onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                placeholder="100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Compra Mínima (R$)
              </label>
              <input
                type="number"
                value={formData.minPurchaseAmount}
                onChange={(e) => setFormData({ ...formData, minPurchaseAmount: e.target.value })}
                placeholder="50"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Desconto Máximo (R$)
              </label>
              <input
                type="number"
                value={formData.maxDiscountAmount}
                onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                placeholder="100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Válido de
              </label>
              <input
                type="date"
                value={formData.validFrom}
                onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Válido até
              </label>
              <input
                type="date"
                value={formData.validUntil}
                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descrição do cupom..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              Cancelar
            </button>
            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !formData.code}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {saveMutation.isPending ? 'Salvando...' : 'Salvar Cupom'}
            </button>
          </div>
        </div>
      )}

      {/* Coupons List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Código</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Desconto</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Usos</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Válido até</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <code className="font-mono font-bold text-gray-900">{coupon.code}</code>
                    <button
                      onClick={() => handleCopyCode(coupon.code)}
                      className="p-1 hover:bg-gray-200 rounded transition"
                    >
                      {copiedCode === coupon.code ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-600" />
                      )}
                    </button>
                  </div>
                  {coupon.description && (
                    <p className="text-sm text-gray-600 mt-1">{coupon.description}</p>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {coupon.discountType === 'percentage' ? (
                      <Percent size={18} className="text-blue-600" />
                    ) : (
                      <DollarSign size={18} className="text-green-600" />
                    )}
                    <span className="font-semibold">
                      {coupon.discountValue}
                      {coupon.discountType === 'percentage' ? '%' : ' R$'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-gray-600" />
                    <span>
                      {coupon.currentUses}
                      {coupon.maxUses ? ` / ${coupon.maxUses}` : ' / ∞'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  {new Date(coupon.validUntil).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    isActive(coupon)
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {isActive(coupon) ? 'Ativo' : isExpired(coupon) ? 'Expirado' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowReport(coupon.id)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Ver relatório"
                    >
                      <TrendingUp size={18} />
                    </button>
                    <button
                      onClick={() => handleEdit(coupon)}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded transition"
                      title="Editar"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(coupon.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                      title="Deletar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Usage Report Modal */}
      {showReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Relatório de Uso</h3>
              <button
                onClick={() => setShowReport(null)}
                className="text-gray-600 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            {usageReport.length > 0 ? (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Usuário ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Desconto</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {usageReport.map((usage) => (
                    <tr key={usage.id}>
                      <td className="px-6 py-4 text-sm">#{usage.userId}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        R$ {(usage.discountAmount / 100).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(usage.usedAt).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-6 text-center text-gray-600">
                Nenhum uso registrado
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
