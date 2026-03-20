import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Send, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from '@/components/Layout';

interface Campaign {
  id: string;
  name: string;
  type: 'welcome' | 'reminder' | 'promotion' | 'abandoned_cart' | 'birthday';
  recipients: number;
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
}

export default function EmailCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'promotion' as const,
    recipients: 'all',
    subject: '',
    content: '',
    scheduledAt: '',
  });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      // Mock data - replace with real API call
      const mockCampaigns: Campaign[] = [
        {
          id: '1',
          name: 'Boas-vindas - Cupom 20%',
          type: 'welcome',
          recipients: 1250,
          status: 'sent',
          sentAt: '2026-03-15T10:30:00',
          createdAt: '2026-03-15T09:00:00',
        },
        {
          id: '2',
          name: 'Lembrete - Continue Lendo',
          type: 'reminder',
          recipients: 320,
          status: 'scheduled',
          scheduledAt: '2026-03-22T14:00:00',
          createdAt: '2026-03-20T11:00:00',
        },
        {
          id: '3',
          name: 'Promoção Black Friday',
          type: 'promotion',
          recipients: 5000,
          status: 'draft',
          createdAt: '2026-03-20T12:00:00',
        },
      ];
      setCampaigns(mockCampaigns);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // TODO: Send to API
      console.log('Campaign submitted:', formData);
      setShowForm(false);
      setFormData({
        name: '',
        type: 'promotion',
        recipients: 'all',
        subject: '',
        content: '',
        scheduledAt: '',
      });
      fetchCampaigns();
    } catch (error) {
      console.error('Error creating campaign:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta campanha?')) {
      try {
        // TODO: Call delete API
        setCampaigns(campaigns.filter(c => c.id !== id));
      } catch (error) {
        console.error('Error deleting campaign:', error);
      }
    }
  };

  const getStatusBadge = (status: Campaign['status']) => {
    const statusMap = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-blue-100 text-blue-800',
      sent: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return statusMap[status];
  };

  const getTypeLabel = (type: Campaign['type']) => {
    const typeMap = {
      welcome: 'Boas-vindas',
      reminder: 'Lembrete',
      promotion: 'Promoção',
      abandoned_cart: 'Carrinho Abandonado',
      birthday: 'Aniversário',
    };
    return typeMap[type];
  };

  return (
    <Layout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Campanhas de Email</h1>
            <p className="text-muted mt-2">Crie e gerencie campanhas automáticas</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary text-background px-4 py-2 rounded-lg flex items-center gap-2 hover:opacity-90"
          >
            <Plus size={20} />
            Nova Campanha
          </button>
        </div>

        {/* Create/Edit Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? 'Editar Campanha' : 'Nova Campanha'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Nome da Campanha
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Tipo de Campanha
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                    >
                      <option value="welcome">Boas-vindas</option>
                      <option value="reminder">Lembrete</option>
                      <option value="promotion">Promoção</option>
                      <option value="abandoned_cart">Carrinho Abandonado</option>
                      <option value="birthday">Aniversário</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Destinatários
                    </label>
                    <select
                      value={formData.recipients}
                      onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                    >
                      <option value="all">Todos os usuários</option>
                      <option value="subscribers">Assinantes</option>
                      <option value="purchased">Compradores</option>
                      <option value="inactive">Inativos</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Agendar para
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledAt}
                      onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Assunto do Email
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Conteúdo do Email
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground h-32"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-primary text-background px-4 py-2 rounded-lg hover:opacity-90"
                  >
                    {editingId ? 'Atualizar' : 'Criar'} Campanha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                    className="bg-surface text-foreground px-4 py-2 rounded-lg hover:opacity-90"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Campaigns List */}
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <Card key={campaign.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-foreground">{campaign.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${getStatusBadge(campaign.status)}`}>
                        {campaign.status === 'draft' && 'Rascunho'}
                        {campaign.status === 'scheduled' && 'Agendado'}
                        {campaign.status === 'sent' && 'Enviado'}
                        {campaign.status === 'failed' && 'Falha'}
                      </span>
                    </div>
                    <div className="flex gap-4 mt-2 text-sm text-muted">
                      <span>{getTypeLabel(campaign.type)}</span>
                      <span>{campaign.recipients.toLocaleString()} destinatários</span>
                      {campaign.scheduledAt && (
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {new Date(campaign.scheduledAt).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                      {campaign.sentAt && (
                        <span>Enviado em {new Date(campaign.sentAt).toLocaleDateString('pt-BR')}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {campaign.status === 'draft' && (
                      <>
                        <button
                          onClick={() => {
                            setEditingId(campaign.id);
                            setShowForm(true);
                          }}
                          className="p-2 hover:bg-surface rounded-lg"
                          title="Editar"
                        >
                          <Edit2 size={18} className="text-primary" />
                        </button>
                        <button
                          onClick={() => handleDelete(campaign.id)}
                          className="p-2 hover:bg-surface rounded-lg"
                          title="Deletar"
                        >
                          <Trash2 size={18} className="text-error" />
                        </button>
                      </>
                    )}
                    {campaign.status === 'scheduled' && (
                      <button
                        onClick={() => console.log('Send now:', campaign.id)}
                        className="p-2 hover:bg-surface rounded-lg"
                        title="Enviar agora"
                      >
                        <Send size={18} className="text-primary" />
                      </button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {campaigns.length === 0 && !showForm && (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted">Nenhuma campanha criada ainda</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
