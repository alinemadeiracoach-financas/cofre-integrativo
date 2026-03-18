import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Edit2, Trash2, Plus } from 'lucide-react'

interface Activity {
  id: number
  ebookId: number
  type: 'multiple_choice' | 'short_answer' | 'essay'
  question: string
  options?: string[]
  correctAnswer?: string
  page: number
  createdAt: string
}

interface Ebook {
  id: number
  title: string
}

export default function ActivitiesPage() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedEbook, setSelectedEbook] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    ebookId: 0,
    type: 'multiple_choice' as const,
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    page: 1,
  })

  // Buscar lista de e-books
  const { data: ebooks } = useQuery({
    queryKey: ['ebooks'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/ebooks', { withCredentials: true })
      return response.data as Ebook[]
    },
  })

  // Buscar atividades
  const { data: activities, isLoading, refetch } = useQuery({
    queryKey: ['activities', selectedEbook],
    queryFn: async () => {
      if (!selectedEbook) return []
      const response = await axios.get(`/api/admin/activities?ebookId=${selectedEbook}`, {
        withCredentials: true,
      })
      return response.data as Activity[]
    },
    enabled: !!selectedEbook,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        ...formData,
        ebookId: selectedEbook,
        options: formData.type === 'multiple_choice' ? formData.options : undefined,
        correctAnswer: formData.type !== 'essay' ? formData.correctAnswer : undefined,
      }

      if (editingId) {
        await axios.put(`/api/admin/activities/${editingId}`, payload, { withCredentials: true })
      } else {
        await axios.post('/api/admin/activities', payload, { withCredentials: true })
      }

      setFormData({
        ebookId: 0,
        type: 'multiple_choice',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        page: 1,
      })
      setEditingId(null)
      setShowForm(false)
      refetch()
    } catch (error) {
      console.error('Erro ao salvar atividade:', error)
    }
  }

  const handleEdit = (activity: Activity) => {
    setFormData({
      ebookId: activity.ebookId,
      type: activity.type,
      question: activity.question,
      options: activity.options || ['', '', '', ''],
      correctAnswer: activity.correctAnswer || '',
      page: activity.page,
    })
    setEditingId(activity.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar esta atividade?')) {
      try {
        await axios.delete(`/api/admin/activities/${id}`, { withCredentials: true })
        refetch()
      } catch (error) {
        console.error('Erro ao deletar atividade:', error)
      }
    }
  }

  const getActivityTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      multiple_choice: 'Múltipla Escolha',
      short_answer: 'Resposta Curta',
      essay: 'Dissertação',
    }
    return labels[type] || type
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Gerenciamento de Atividades</h1>
        <button
          onClick={() => {
            setFormData({
              ebookId: 0,
              type: 'multiple_choice',
              question: '',
              options: ['', '', '', ''],
              correctAnswer: '',
              page: 1,
            })
            setEditingId(null)
            setShowForm(!showForm)
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nova Atividade
        </button>
      </div>

      {/* Seletor de E-book */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Selecione um E-book
        </label>
        <select
          value={selectedEbook || ''}
          onChange={(e) => setSelectedEbook(e.target.value ? parseInt(e.target.value) : null)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Selecione um e-book --</option>
          {ebooks?.map((ebook) => (
            <option key={ebook.id} value={ebook.id}>
              {ebook.title}
            </option>
          ))}
        </select>
      </div>

      {showForm && selectedEbook && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar Atividade' : 'Nova Atividade'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Atividade
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as 'multiple_choice' | 'short_answer' | 'essay',
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="multiple_choice">Múltipla Escolha</option>
                  <option value="short_answer">Resposta Curta</option>
                  <option value="essay">Dissertação</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Página do E-book
                </label>
                <input
                  type="number"
                  value={formData.page}
                  onChange={(e) => setFormData({ ...formData, page: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pergunta
              </label>
              <textarea
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                required
              />
            </div>

            {formData.type === 'multiple_choice' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Opções de Resposta
                </label>
                <div className="space-y-2">
                  {formData.options.map((option, index) => (
                    <input
                      key={index}
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...formData.options]
                        newOptions[index] = e.target.value
                        setFormData({ ...formData, options: newOptions })
                      }}
                      placeholder={`Opção ${index + 1}`}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ))}
                </div>
                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Resposta Correta
                  </label>
                  <select
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">-- Selecione a resposta correta --</option>
                    {formData.options.map((option, index) => (
                      option && (
                        <option key={index} value={option}>
                          {option}
                        </option>
                      )
                    ))}
                  </select>
                </div>
              </div>
            )}

            {formData.type === 'short_answer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resposta Esperada
                </label>
                <input
                  type="text"
                  value={formData.correctAnswer}
                  onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                  placeholder="Resposta esperada (para validação)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                {editingId ? 'Atualizar' : 'Criar'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {!selectedEbook && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
          Selecione um e-book para visualizar e gerenciar suas atividades.
        </div>
      )}

      {selectedEbook && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-gray-600">Carregando atividades...</div>
          ) : activities && activities.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Pergunta</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Tipo</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Página</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900 max-w-xs truncate">
                      {activity.question}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {getActivityTypeLabel(activity.type)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{activity.page}</td>
                    <td className="py-3 px-4 flex gap-2">
                      <button
                        onClick={() => handleEdit(activity)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-600">
              Nenhuma atividade criada para este e-book ainda.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
