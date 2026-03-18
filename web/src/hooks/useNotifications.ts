import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

export interface Notification {
  id: number
  userId: number
  type: 'sale' | 'activity' | 'payment' | 'system'
  title: string
  message: string
  read: number
  data?: string
  createdAt: string
}

export function useNotifications() {
  const queryClient = useQueryClient()

  // Fetch notifications
  const { data: notifications = [], isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/notifications', { withCredentials: true })
      return response.data as Notification[]
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  })

  // Get unread count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications', 'unreadCount'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/notifications/unread-count', {
        withCredentials: true,
      })
      return response.data.count as number
    },
    refetchInterval: 30000,
  })

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await axios.put(`/api/admin/notifications/${id}/read`, {}, { withCredentials: true })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unreadCount'] })
    },
  })

  // Delete notification mutation
  const deleteNotificationMutation = useMutation({
    mutationFn: async (id: number) => {
      await axios.delete(`/api/admin/notifications/${id}`, { withCredentials: true })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unreadCount'] })
    },
  })

  return {
    notifications,
    isLoading,
    unreadCount,
    refetch,
    markAsRead: markAsReadMutation.mutate,
    deleteNotification: deleteNotificationMutation.mutate,
  }
}
