// hooks/useNotificationListener.ts
import { setHasUnread } from '@/redux/reducers/notificationReducer';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';

export function useNotificationListener() {
  const router = useRouter();
  const dispatch = useDispatch();
  const notificationListener = useRef<Notifications.EventSubscription>();
  const responseListener = useRef<Notifications.EventSubscription>();

  useEffect(() => {
    // Listen for notifications received while app is in foreground
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('📨 Notification received:', notification);

      // Mark as having unread notifications
      dispatch(setHasUnread(true));
    });

    // Listen for notification taps/interactions
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      console.log('👆 Notification tapped:', data);

      // Navigate based on notification type
      handleNotificationNavigation(data);
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [dispatch, router]);

  const handleNotificationNavigation = (data: any) => {
    if (!data) return;

    switch (data.type) {
      case 'like':
      case 'comment':
        if (data.postId) {
          router.push(`/(zShared)/postDetail?postId=${data.postId}`);
        }
        break;

      case 'follow':
      case 'follow_request':
        if (data.senderId) {
          router.push(`/(zShared)/publicProfile?userId=${data.senderId}`);
        }
        break;

      default:
        // Navigate to notifications screen
        router.push('/(main)/alerts');
    }
  };
}
