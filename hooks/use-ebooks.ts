import { useState, useEffect } from 'react';
import { ebooksApi } from '@/lib/api-service';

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

export function useEbooks() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEbooks();
  }, []);

  const fetchEbooks = async () => {
    setLoading(true);
    const response = await ebooksApi.getAll();
    if (response.success && response.data) {
      setEbooks(response.data);
      setError(null);
    } else {
      setError(response.error || 'Failed to fetch ebooks');
    }
    setLoading(false);
  };

  const searchEbooks = async (query: string) => {
    setLoading(true);
    const response = await ebooksApi.search(query);
    if (response.success && response.data) {
      setEbooks(response.data);
      setError(null);
    } else {
      setError(response.error || 'Search failed');
    }
    setLoading(false);
  };

  const getByCategory = async (category: string) => {
    setLoading(true);
    const response = await ebooksApi.getByCategory(category);
    if (response.success && response.data) {
      setEbooks(response.data);
      setError(null);
    } else {
      setError(response.error || 'Failed to fetch category');
    }
    setLoading(false);
  };

  return {
    ebooks,
    loading,
    error,
    fetchEbooks,
    searchEbooks,
    getByCategory,
  };
}
