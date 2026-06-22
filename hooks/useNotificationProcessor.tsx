import { supabase } from '@/configs/supabase';
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

/**
 * Hook to periodically process notification queue
 * Only runs when app is in foreground
 */
export function useNotificationProcessor() {
  const appState = useRef(AppState.currentState);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const processQueue = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('process-notification-queue');
      
      if (error) {
        console.error('Error processing notification queue:', error);
      } else {
        console.log('Notification queue processed:', data);
      }
    } catch (error) {
      console.error('Failed to invoke notification processor:', error);
    }
  };

  useEffect(() => {
    // Process immediately on mount
    processQueue();

    // Set up interval to process every 30 seconds
    intervalRef.current = setInterval(processQueue, 30000);

    // Handle app state changes
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App came to foreground, process queue
        processQueue();
      }

      appState.current = nextAppState;
    });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      subscription.remove();
    };
  }, []);
}
