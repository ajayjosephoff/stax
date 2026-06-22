import { useToast } from '@/components/customToast';
import { useCallback } from 'react';

type AnyAsync<T = any> = (...args: any[]) => Promise<T>;

export function useErrorToast() {
  const showToast = useToast();

  const showError = useCallback((message: string) => {
    showToast('error', message);
  }, [showToast]);

  const showSuccess = useCallback((message: string) => {
    showToast('success', message);
  }, [showToast]);

  const handleAsync = useCallback(
    async <T>(fn: AnyAsync<T>, options?: { successMessage?: string; errorMessage?: string }) => {
      try {
        const result = await fn();
        if (options?.successMessage) {
          showSuccess(options.successMessage);
        }
        return result;
      } catch (err: any) {
        const message = options?.errorMessage || (err?.message ?? 'Something went wrong');
        showError(message);
        throw err;
      }
    },
    [showError, showSuccess]
  );

  return { showError, showSuccess, handleAsync };
}


