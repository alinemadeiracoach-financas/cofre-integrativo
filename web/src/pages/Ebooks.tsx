import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Edit2, Trash2, Plus } from 'lucide-react'

interface Ebook {
  id: number
  title: string
  author: string
  description: string
  price: number
  category: string
  pages: number
  published: boolean
  createdAt: string
}

export default function EbooksPage() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    price: 0,
    category: 'Ficção',
    pages: 0,
  })

  const { data: ebooks, isLoading, refetch } = useQuery({
    queryKey: ['ebooks'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/ebooks', { withCredentials: true })
      return response.data as Ebook[]
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await axios.put(`/api/admin/ebooks/${editingId}`, formData, { withCredentials: true })
      } else {
        await axios.post('/api/admin/ebooks', formData, { withCredentials: true })
      }
      setFormData({ title: '', author: '', description: '', price: 0, category: 'Ficção', pages: 0 })
      setEditingId(null)
      setShowForm(false)
      refetch()
    } catch (error) {
      console.error('Erro ao salvar e-book:', error)
    }
  }

  const handleEdit = (ebook: Ebook) => {
    setFormData({
      title: ebook.title,
      author: ebook.author,
      description: ebook.description,
      price: ebook.price / 100,
      category: ebook.category,
      pages: ebook.pages,
    })
    setEditingId(ebook.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar este e-book?')) {
      try {
        await axios.delete(`/api/admin/ebooks/${id}`, { withCredentials: true })
        refetch()
      } catch (error) {
        console.error('Erro ao deletar e-book:', error)
      }
    }
  }

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Gerenciamento de E-books</h1>
        <button
          onClick={() => {
            setFormData({ title: '', author: '', description: '', price: 0, category: 'Ficção', pages: 0 })
            setEditingId(null)
            setShowForm(!showForm)
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Novo E-book
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar E-book' : 'Novo E-book'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Título"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="text"
                placeholder="Autor"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <textarea
              placeholder="Descrição"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />

            <div className="grid grid-cols-3 gap-4">
              <input
                type="number"
                placeholder="Preço (R$)"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                step="0.01"
                required
              />
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Ficção</option>
                <option>Não-Ficção</option>
                <option>Romance</option>
                <option>Mistério</option>
                <option>Educação</option>
              </select>
              <input
                type="number"
                placeholder="Páginas"
                value={formData.pages}
                onChange={(e) => setFormData({ ...formData, pages: parseInt(e.target.value) })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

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

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Título</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Autor</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Categoria</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Preço</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ebooks?.map((ebook) => (
              <tr key={ebook.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 text-gray-900">{ebook.title}</td>
                <td className="py-3 px-4 text-gray-600">{ebook.author}</td>
                <td className="py-3 px-4 text-gray-600">{ebook.category}</td>
                <td className="py-3 px-4 text-gray-900">R$ {(ebook.price / 100).toFixed(2)}</td>
                <td className="py-3 px-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    ebook.published
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {ebook.published ? 'Publicado' : 'Rascunho'}
                  </span>
                </td>
                <td className="py-3 px-4 flex gap-2">
                  <button
                    onClick={() => handleEdit(ebook)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(ebook.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
