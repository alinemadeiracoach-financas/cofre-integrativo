import { useState, useCallback } from 'react';
import { progressApi } from '@/lib/api-service';

interface UserProgress {
  userId: string;
  ebookId: string;
  currentPage: number;
  totalPages: number;
  lastRead: string;
  completed: boolean;
}

export function useReadingProgress(userId: string, ebookId: string) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    setLoading(true);
    const response = await progressApi.getProgress(userId, ebookId);
    if (response.success && response.data) {
      setProgress(response.data);
      setError(null);
    } else {
      setError(response.error || 'Failed to fetch progress');
    }
    setLoading(false);
  }, [userId, ebookId]);

  const updateProgress = useCallback(
    async (currentPage: number, totalPages: number) => {
      setLoading(true);
      const response = await progressApi.updateProgress(userId, ebookId, currentPage, totalPages);
      if (response.success && response.data) {
        setProgress(response.data);
        setError(null);
      } else {
        setError(response.error || 'Failed to update progress');
      }
      setLoading(false);
    },
    [userId, ebookId]
  );

  const markCompleted = useCallback(async () => {
    setLoading(true);
    const response = await progressApi.markCompleted(userId, ebookId);
    if (response.success && response.data) {
      setProgress(response.data);
      setError(null);
    } else {
      setError(response.error || 'Failed to mark as completed');
    }
    setLoading(false);
  }, [userId, ebookId]);

  return {
    progress,
    loading,
    error,
    fetchProgress,
    updateProgress,
    markCompleted,
  };
}
