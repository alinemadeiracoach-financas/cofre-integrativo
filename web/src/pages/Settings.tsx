import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Save, Bell, Users, Palette, Lock } from 'lucide-react'

interface Settings {
  id: number
  appName: string
  appDescription: string
  adminEmail: string
  notificationEmailOnSale: boolean
  notificationEmailOnActivity: boolean
  notificationEmailOnPayment: boolean
  enableUserRegistration: boolean
  enableSocialSharing: boolean
  enableOfflineMode: boolean
  primaryColor: string
  secondaryColor: string
  maxUploadSize: number
  maintenanceMode: boolean
  createdAt: string
  updatedAt: string
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'appearance' | 'security'>('general')
  const [formData, setFormData] = useState<Partial<Settings>>({})
  const [successMessage, setSuccessMessage] = useState('')

  // Fetch settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/settings', { withCredentials: true })
      return response.data as Settings
    },
    onSuccess: (data) => {
      setFormData(data)
    },
  })

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<Settings>) => {
      await axios.put('/api/admin/settings', data, { withCredentials: true })
    },
    onSuccess: () => {
      setSuccessMessage('Configurações salvas com sucesso!')
      setTimeout(() => setSuccessMessage(''), 3000)
    },
  })

  const handleSave = () => {
    updateSettingsMutation.mutate(formData)
  }

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-2">Gerencie as configurações da plataforma</p>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {successMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-8 flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('general')}
          className={`pb-4 px-4 font-medium transition ${
            activeTab === 'general'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <span>⚙️</span> Geral
          </div>
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`pb-4 px-4 font-medium transition ${
            activeTab === 'notifications'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Bell size={18} /> Notificações
          </div>
        </button>
        <button
          onClick={() => setActiveTab('appearance')}
          className={`pb-4 px-4 font-medium transition ${
            activeTab === 'appearance'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Palette size={18} /> Aparência
          </div>
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`pb-4 px-4 font-medium transition ${
            activeTab === 'security'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Lock size={18} /> Segurança
          </div>
        </button>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome da Aplicação
            </label>
            <input
              type="text"
              value={formData.appName || ''}
              onChange={(e) => setFormData({ ...formData, appName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição da Aplicação
            </label>
            <textarea
              value={formData.appDescription || ''}
              onChange={(e) => setFormData({ ...formData, appDescription: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email do Administrador
            </label>
            <input
              type="email"
              value={formData.adminEmail || ''}
              onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tamanho Máximo de Upload (MB)
            </label>
            <input
              type="number"
              value={formData.maxUploadSize || 100}
              onChange={(e) => setFormData({ ...formData, maxUploadSize: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.enableUserRegistration || false}
                onChange={(e) => setFormData({ ...formData, enableUserRegistration: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Permitir Registro de Usuários</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.enableSocialSharing || false}
                onChange={(e) => setFormData({ ...formData, enableSocialSharing: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Permitir Compartilhamento Social</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.enableOfflineMode || false}
                onChange={(e) => setFormData({ ...formData, enableOfflineMode: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Permitir Modo Offline</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.maintenanceMode || false}
                onChange={(e) => setFormData({ ...formData, maintenanceMode: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Modo de Manutenção</span>
            </label>
          </div>
        </div>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Preferências de Notificação</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Notificações de Vendas</p>
                <p className="text-sm text-gray-600">Receber email quando há novas vendas</p>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.notificationEmailOnSale || false}
                  onChange={(e) => setFormData({ ...formData, notificationEmailOnSale: e.target.checked })}
                  className="w-4 h-4"
                />
              </label>
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Notificações de Atividades</p>
                <p className="text-sm text-gray-600">Receber email quando usuários respondem atividades</p>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.notificationEmailOnActivity || false}
                  onChange={(e) => setFormData({ ...formData, notificationEmailOnActivity: e.target.checked })}
                  className="w-4 h-4"
                />
              </label>
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Notificações de Pagamento</p>
                <p className="text-sm text-gray-600">Receber email quando pagamentos são processados</p>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.notificationEmailOnPayment || false}
                  onChange={(e) => setFormData({ ...formData, notificationEmailOnPayment: e.target.checked })}
                  className="w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Appearance Settings */}
      {activeTab === 'appearance' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Personalização Visual</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor Primária
            </label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={formData.primaryColor || '#0a7ea4'}
                onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                className="w-16 h-16 border border-gray-300 rounded-lg cursor-pointer"
              />
              <input
                type="text"
                value={formData.primaryColor || '#0a7ea4'}
                onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor Secundária
            </label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={formData.secondaryColor || '#ff8c42'}
                onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                className="w-16 h-16 border border-gray-300 rounded-lg cursor-pointer"
              />
              <input
                type="text"
                value={formData.secondaryColor || '#ff8c42'}
                onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Pré-visualização de cores:</p>
            <div className="mt-4 flex gap-4">
              <div
                className="w-24 h-24 rounded-lg border-2 border-gray-300"
                style={{ backgroundColor: formData.primaryColor || '#0a7ea4' }}
              />
              <div
                className="w-24 h-24 rounded-lg border-2 border-gray-300"
                style={{ backgroundColor: formData.secondaryColor || '#ff8c42' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Segurança</h2>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> Alterações de segurança requerem confirmação via email.
            </p>
          </div>

          <div className="space-y-4">
            <button className="w-full px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium hover:bg-red-100 transition">
              Alterar Senha do Administrador
            </button>

            <button className="w-full px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium hover:bg-red-100 transition">
              Ativar Autenticação de Dois Fatores
            </button>

            <button className="w-full px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium hover:bg-red-100 transition">
              Visualizar Logs de Acesso
            </button>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSave}
          disabled={updateSettingsMutation.isPending}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
        >
          <Save size={20} />
          {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>
    </div>
  )
}
