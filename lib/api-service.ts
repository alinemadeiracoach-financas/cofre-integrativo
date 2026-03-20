/**
 * API Service - Conecta ao backend real
 * Substitua API_BASE_URL pela URL do seu servidor
 */

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface Ebook {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  rating?: number;
  purchased?: boolean;
}

interface Journey {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  ebooks: string[];
}

interface UserProgress {
  userId: string;
  ebookId: string;
  currentPage: number;
  totalPages: number;
  lastRead: string;
  completed: boolean;
}

interface UserFavorite {
  userId: string;
  ebookId: string;
  addedAt: string;
}

/**
 * Fetch com tratamento de erro
 */
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * E-books API
 */
export const ebooksApi = {
  // Listar todos os e-books
  async getAll(): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>('/ebooks');
  },

  // Obter e-book por ID
  async getById(id: string): Promise<ApiResponse<Ebook>> {
    return apiCall<Ebook>(`/ebooks/${id}`);
  },

  // Listar por categoria
  async getByCategory(category: string): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>(`/ebooks?category=${category}`);
  },

  // Buscar e-books
  async search(query: string): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>(`/ebooks/search?q=${query}`);
  },

  // Obter recomendações
  async getRecommendations(userId: string): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>(`/ebooks/recommendations/${userId}`);
  },
};

/**
 * Jornadas API
 */
export const journeysApi = {
  // Listar todas as jornadas
  async getAll(): Promise<ApiResponse<Journey[]>> {
    return apiCall<Journey[]>('/journeys');
  },

  // Obter jornada por ID
  async getById(id: string): Promise<ApiResponse<Journey>> {
    return apiCall<Journey>(`/journeys/${id}`);
  },

  // Obter jornadas do usuário
  async getUserJourneys(userId: string): Promise<ApiResponse<Journey[]>> {
    return apiCall<Journey[]>(`/journeys/user/${userId}`);
  },
};

/**
 * Progresso do Usuário API
 */
export const progressApi = {
  // Obter progresso de leitura
  async getProgress(userId: string, ebookId: string): Promise<ApiResponse<UserProgress>> {
    return apiCall<UserProgress>(`/progress/${userId}/${ebookId}`);
  },

  // Atualizar progresso de leitura
  async updateProgress(
    userId: string,
    ebookId: string,
    currentPage: number,
    totalPages: number
  ): Promise<ApiResponse<UserProgress>> {
    return apiCall<UserProgress>(
      `/progress/${userId}/${ebookId}`,
      {
        method: 'PUT',
        body: JSON.stringify({ currentPage, totalPages }),
      }
    );
  },

  // Marcar como concluído
  async markCompleted(userId: string, ebookId: string): Promise<ApiResponse<UserProgress>> {
    return apiCall<UserProgress>(
      `/progress/${userId}/${ebookId}/complete`,
      { method: 'POST' }
    );
  },

  // Obter todos os progressos do usuário
  async getAllProgress(userId: string): Promise<ApiResponse<UserProgress[]>> {
    return apiCall<UserProgress[]>(`/progress/user/${userId}`);
  },
};

/**
 * Favoritos API
 */
export const favoritesApi = {
  // Listar favoritos do usuário
  async getFavorites(userId: string): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>(`/favorites/${userId}`);
  },

  // Adicionar aos favoritos
  async addFavorite(userId: string, ebookId: string): Promise<ApiResponse<UserFavorite>> {
    return apiCall<UserFavorite>(
      `/favorites/${userId}/${ebookId}`,
      { method: 'POST' }
    );
  },

  // Remover dos favoritos
  async removeFavorite(userId: string, ebookId: string): Promise<ApiResponse<void>> {
    return apiCall<void>(
      `/favorites/${userId}/${ebookId}`,
      { method: 'DELETE' }
    );
  },

  // Verificar se é favorito
  async isFavorite(userId: string, ebookId: string): Promise<ApiResponse<boolean>> {
    return apiCall<boolean>(`/favorites/${userId}/${ebookId}/check`);
  },
};

/**
 * Compras API
 */
export const purchasesApi = {
  // Listar compras do usuário
  async getPurchases(userId: string): Promise<ApiResponse<Ebook[]>> {
    return apiCall<Ebook[]>(`/purchases/${userId}`);
  },

  // Verificar se comprou
  async hasPurchased(userId: string, ebookId: string): Promise<ApiResponse<boolean>> {
    return apiCall<boolean>(`/purchases/${userId}/${ebookId}`);
  },

  // Registrar compra
  async recordPurchase(
    userId: string,
    ebookId: string,
    price: number
  ): Promise<ApiResponse<void>> {
    return apiCall<void>(
      `/purchases/${userId}/${ebookId}`,
      {
        method: 'POST',
        body: JSON.stringify({ price }),
      }
    );
  },
};

export default {
  ebooksApi,
  journeysApi,
  progressApi,
  favoritesApi,
  purchasesApi,
};
