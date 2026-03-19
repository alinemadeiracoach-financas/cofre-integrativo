import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { Plus, Edit2, Trash2, Save, X, Zap } from 'lucide-react'

interface AutomaticCoupon {
  id: number
  name: string
  triggerType: 'first_purchase' | 'birthday' | 'anniversary' | 'custom'
  discountType: 'percentage' | 'fixed'
  discountValue: number
  maxUses?: number
  validDays: number
  active: boolean
  createdAt: string
}

export default function AutomaticCouponsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<AutomaticCoupon>>({
    name: '',
    triggerType: 'first_purchase',
    discountType: 'percentage',
    discountValue: 10,
    validDays: 30,
    active: true,
  })

  // Fetch automatic coupons
  const { data: coupons = [], refetch } = useQuery({
    queryKey: ['automatic-coupons'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/automatic-coupons', {
        withCredentials: true,
      })
      return response.data as AutomaticCoupon[]
    },
  })

  // Create/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: Partial<AutomaticCoupon>) => {
      if (editingId) {
        return axios.put(`/api/admin/automatic-coupons/${editingId}`, data, {
          withCredentials: true,
        })
      } else {
        return axios.post('/api/admin/automatic-coupons', data, {
          withCredentials: true,
        })
      }
    },
    onSuccess: () => {
      refetch()
      resetForm()
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return axios.delete(`/api/admin/automatic-coupons/${id}`, {
        withCredentials: true,
      })
    },
    onSuccess: () => {
      refetch()
    },
  })

  const resetForm = () => {
    setFormData({
      name: '',
      triggerType: 'first_purchase',
      discountType: 'percentage',
      discountValue: 10,
      validDays: 30,
      active: true,
    })
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (coupon: AutomaticCoupon) => {
    setFormData(coupon)
    setEditingId(coupon.id)
    setIsFormOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.triggerType) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    await mutation.mutateAsync(formData)
  }

  const triggerTypeLabels = {
    first_purchase: '🎁 Primeira Compra',
    birthday: '🎂 Aniversário',
    anniversary: '📅 Aniversário de Cadastro',
    custom: '⚙️ Customizado',
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cupons Automáticos</h1>
          <p className="text-gray-600 mt-2">
            Gere cupons automaticamente para clientes em eventos especiais
          </p>
        </div>
        <button
          onClick={() => {
            resetForm()
            setIsFormOpen(true)
          }}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
        >
          <Plus size={20} />
          Novo Cupom Automático
        </button>
      </div>

      {/* Form */}
      {isFormOpen && (
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {editingId ? 'Editar Cupom Automático' : 'Novo Cupom Automático'}
            </h2>
            <button
              onClick={resetForm}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Cupom *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Cupom Primeira Compra"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Trigger Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Gatilho *
              </label>
              <select
                value={formData.triggerType || 'first_purchase'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    triggerType: e.target.value as AutomaticCoupon['triggerType'],
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="first_purchase">Primeira Compra</option>
                <option value="birthday">Aniversário do Cliente</option>
                <option value="anniversary">Aniversário de Cadastro</option>
                <option value="custom">Customizado</option>
              </select>
            </div>

            {/* Discount Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Desconto *
              </label>
              <select
                value={formData.discountType || 'percentage'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountType: e.target.value as 'percentage' | 'fixed',
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="percentage">Percentual (%)</option>
                <option value="fixed">Valor Fixo (R$)</option>
              </select>
            </div>

            {/* Discount Value */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor do Desconto *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={formData.discountValue || 0}
                  onChange={(e) =>
                    setFormData({ ...formData, discountValue: parseFloat(e.target.value) })
                  }
                  placeholder="0"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="text-gray-600 font-semibold">
                  {formData.discountType === 'percentage' ? '%' : 'R$'}
                </span>
              </div>
            </div>

            {/* Valid Days */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dias de Validade *
              </label>
              <input
                type="number"
                value={formData.validDays || 30}
                onChange={(e) =>
                  setFormData({ ...formData, validDays: parseInt(e.target.value) })
                }
                placeholder="30"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Max Uses */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Máximo de Usos (opcional)
              </label>
              <input
                type="number"
                value={formData.maxUses || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxUses: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
                placeholder="Ilimitado"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Active Toggle */}
          <div className="mb-6 flex items-center gap-3">
            <input
              type="checkbox"
              id="active"
              checked={formData.active || false}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-5 h-5 rounded border-gray-300 text-blue-600"
            />
            <label htmlFor="active" className="text-sm font-medium text-gray-700">
              Ativo
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={mutation.isPending}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={18} />
              {editingId ? 'Atualizar' : 'Criar'}
            </button>
            <button
              onClick={resetForm}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Coupons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className={`rounded-lg shadow p-6 ${
              coupon.active ? 'bg-white border-l-4 border-blue-600' : 'bg-gray-50 border-l-4 border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap size={20} className={coupon.active ? 'text-blue-600' : 'text-gray-400'} />
                <h3 className="text-lg font-semibold text-gray-900">{coupon.name}</h3>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  coupon.active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                {coupon.active ? 'Ativo' : 'Inativo'}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Gatilho:</span>{' '}
                {triggerTypeLabels[coupon.triggerType]}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Desconto:</span>{' '}
                {coupon.discountType === 'percentage'
                  ? `${coupon.discountValue}%`
                  : `R$ ${(coupon.discountValue / 100).toFixed(2)}`}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Validade:</span> {coupon.validDays} dias
              </p>
              {coupon.maxUses && (
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Máximo de Usos:</span> {coupon.maxUses}
                </p>
              )}
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleEdit(coupon)}
                className="flex-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded transition flex items-center justify-center gap-2"
              >
                <Edit2 size={16} />
                Editar
              </button>
              <button
                onClick={() => deleteMutation.mutate(coupon.id)}
                className="flex-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded transition flex items-center justify-center gap-2"
              >
                <Trash2 size={16} />
                Deletar
              </button>
            </div>
          </div>
        ))}
      </div>

      {coupons.length === 0 && !isFormOpen && (
        <div className="text-center py-12">
          <Zap size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">Nenhum cupom automático criado ainda</p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Criar Primeiro Cupom
          </button>
        </div>
      )}
    </div>
  )
}
