import { useState } from 'react'
import { Bell, X, ShoppingCart, AlertCircle, CheckCircle } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'

export default function NotificationCenter() {
  const { notifications, unreadCount, markAsRead, deleteNotification } = useNotifications()
  const [showPanel, setShowPanel] = useState(false)

  const handleMarkAsRead = (id: number) => {
    markAsRead(id)
  }

  const handleDelete = (id: number) => {
    deleteNotification(id)
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'sale':
        return <ShoppingCart className="text-green-600" size={20} />
      case 'payment':
        return <CheckCircle className="text-blue-600" size={20} />
      case 'activity':
        return <AlertCircle className="text-yellow-600" size={20} />
      default:
        return <Bell className="text-gray-600" size={20} />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'sale':
        return 'bg-green-50 border-green-200'
      case 'payment':
        return 'bg-blue-50 border-blue-200'
      case 'activity':
        return 'bg-yellow-50 border-yellow-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="relative">
      {/* Botão de Notificações */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Painel de Notificações */}
      {showPanel && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Notificações</h3>
            <button
              onClick={() => setShowPanel(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X size={20} />
            </button>
          </div>

          {/* Notificações */}
          <div className="divide-y divide-gray-200">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-l-4 ${
                    notification.read === 0 ? 'bg-blue-50' : 'bg-white'
                  } ${getNotificationColor(notification.type)} cursor-pointer hover:bg-gray-50 transition`}
                  onClick={() => notification.read === 0 && handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">{getNotificationIcon(notification.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">{notification.title}</p>
                      <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                      <p className="text-gray-500 text-xs mt-2">
                        {new Date(notification.createdAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(notification.id)
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                Nenhuma notificação
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-3">
              <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                Ver todas as notificações
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
