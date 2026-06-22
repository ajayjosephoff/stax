import { ToastProvider } from '@/components/customToast';
import Layout from '@/components/ui/layout';
import { configureGoogleSignin } from '@/configs/googleAuth';
import { NotificationProvider } from '@/context/NotificationContext';
import { useNotificationProcessor } from '@/hooks/useNotificationProcessor';
import {
  clearSession,
  setProfile,
  setSessionWithProfile,
} from '@/redux/reducers/authenticationReducer';
import { addNotification } from '@/redux/reducers/notificationReducer';
import { getCurrentSession, subscribeToAuthChanges } from '@/services/auth';
import { fetchProfile, updateUserPushToken } from '@/services/edgeFunctions';

import { Profile } from '@/types';
import { registerForPushNotificationsAsync } from '@/utilities/registerForPushNotificationsAsync';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { RootState, store } from '../redux/store';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

SplashScreen.preventAutoHideAsync();

function SessionManager({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  const { session, profile } = useSelector((state: RootState) => state.auth);
  const [sessionInitialized, setSessionInitialized] = useState(false);
  const fakedept = true;

  useEffect(() => {
    if (!sessionInitialized || !session) return;

    let notificationListener: Notifications.EventSubscription;
    let responseListener: Notifications.EventSubscription;

    const setupNotifications = async () => {
      try {
        const token = await registerForPushNotificationsAsync();
        console.log('Expo Push Token:', token);
        console.log('useridddddd', session.user.id);

        if (token) {
          try {
            await updateUserPushToken(session.user.id, token);
            console.log('✅ Push token successfully updated');
          } catch (error) {
            console.error('❌ Failed to update push token:', error);
          }
        }

        // 👂 Foreground notification received (while app open)
        notificationListener = Notifications.addNotificationReceivedListener(notification => {
          console.log('Foreground notification:', notification);

          // Dispatch new notification to Redux
          dispatch(
            addNotification({
              id: notification.request.identifier,
              title: notification.request.content.title,
              body: notification.request.content.body,
              data: notification.request.content.data,
              read: false,
              receivedAt: new Date().toISOString(),
            })
          );
        });

        // 👂 When user taps on a notification (foreground/background)
        responseListener = Notifications.addNotificationResponseReceivedListener(response => {
          console.log('Notification tapped:', response);

          // Optionally mark as read
          //dispatch(markAllRead());

          // You can navigate here based on response.notification.request.content.data
          // e.g., router.push(`/post/${response.notification.request.content.data.postId}`);
        });
      } catch (err) {
        console.warn('Push notification setup failed:', err);
      }
    };

    setupNotifications();

    return () => {
      if (notificationListener) Notifications.clearLastNotificationResponse;
      if (responseListener) Notifications.clearLastNotificationResponse;
    };
  }, [sessionInitialized, session, dispatch]);

  useEffect(() => {
    const initSession = async () => {
      try {
        // ✅ Check if we have a persisted session
        if (session && session.access_token) {
          console.log('Using persisted session');

          // ✅ Only fetch profile if we don't have it in persist
          if (!profile) {
            console.log('Fetching profile from server');
            try {
              const profileData = await fetchProfile(session.access_token);
              dispatch(setProfile(profileData));
            } catch (profileError) {
              console.warn('Could not fetch profile:', profileError);
              dispatch(setProfile(null));
            }
          } else {
            console.log('Using persisted profile');
          }
        } else {
          // ✅ No persisted session, check with Supabase
          console.log('No persisted session, checking Supabase');
          const { session: freshSession } = await getCurrentSession();

          if (freshSession) {
            // 🔥 Fetch profile first, then dispatch atomically
            let profileData: Profile | null = null;
            try {
              profileData = await fetchProfile(freshSession.access_token);
            } catch (profileError) {
              console.warn('Could not fetch profile:', profileError);
            }

            // 🔥 Single atomic dispatch - prevents navigation flash
            dispatch(
              setSessionWithProfile({
                session: freshSession,
                profile: profileData,
              })
            );
          } else {
            dispatch(clearSession());
          }
        }
      } catch (error) {
        console.error('Error initializing session:', error);
        dispatch(clearSession());
      } finally {
        setSessionInitialized(true);
      }
    };

    initSession();

    // 🔹 Listen to Supabase auth changes
    const subscription = subscribeToAuthChanges(async (_event, newSession) => {
      if (newSession) {
        // 🔥 Fetch profile first, then dispatch atomically
        let profileData: Profile | null = null;
        try {
          profileData = await fetchProfile(newSession.access_token);
        } catch (error) {
          console.warn('Could not fetch profile on auth change:', error);
        }

        // 🔥 Single atomic dispatch
        dispatch(
          setSessionWithProfile({
            session: newSession,
            profile: profileData,
          })
        );
      } else {
        dispatch(clearSession());
      }
    });

    return () => subscription?.unsubscribe?.();
  }, [dispatch]);

  useEffect(() => {
    if (sessionInitialized) {
      SplashScreen.hideAsync();
    }
  }, [sessionInitialized]);

  return <>{sessionInitialized ? children : null}</>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': require('../assets/fonts/Inter-Regular.otf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.otf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.otf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.otf'),
    'Inter-Light': require('../assets/fonts/Inter-Light.otf'),
    'Inter-ExtraLight': require('../assets/fonts/Inter-ExtraLight.otf'),
    'Inter-ExtraBold': require('../assets/fonts/Inter-ExtraBold.otf'),
  });
  useNotificationProcessor();

  useEffect(() => {
    configureGoogleSignin();
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const queryClient = new QueryClient();

  return (
    <NotificationProvider>
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <SessionManager>
            <ToastProvider>
              <Layout>
                <RootNavigator />
              </Layout>
            </ToastProvider>
          </SessionManager>
        </Provider>
      </QueryClientProvider>
    </NotificationProvider>
  );
}

function RootNavigator() {
  const { isAuthenticated, isOnboarded } = useSelector((state: RootState) => state.auth);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && !isOnboarded}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && isOnboarded}>
        <Stack.Screen name="(main)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && isOnboarded}>
        <Stack.Screen name="(zShared)" />
      </Stack.Protected>
    </Stack>
  );
}
