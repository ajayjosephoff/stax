import InputTextField from '@/components/InputFieldComponent';
import AnimatedButton from '@/components/buttons/AnimatedButton';
import BackIconHeader from '@/components/header/BackIconHeader';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/configs/supabase';
import { clearSession } from '@/redux/reducers/authenticationReducer';
import { signInWithEmail } from '@/services/auth';
import { deleteUser } from '@/services/edgeFunctions';
import colors from '@/themes/colors';
import { heightRatio } from '@/utilities/dimensions';
import { clearSearchHistory } from '@/utilities/mmkv';
import SvgImage from '@/utilities/svgIcons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useKeyboardHandler } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useDispatch } from 'react-redux';

export default function DeleteAccount() {
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  const PADDING_BOTTOM = 20;

  // Shared value for keyboard height
  const keyboardHeight = useSharedValue(PADDING_BOTTOM);

  // Listen to keyboard events
  useKeyboardHandler(
    {
      onMove: e => {
        'worklet';
        keyboardHeight.value = Math.max(e.height, PADDING_BOTTOM);
      },
      onEnd: e => {
        'worklet';
        keyboardHeight.value = PADDING_BOTTOM;
      },
    },
    []
  );

  // Animated style for bottom spacer
  const animatedSpacerStyle = useAnimatedStyle(() => {
    return {
      height: withTiming(keyboardHeight.value, { duration: 100 }),
    };
  });

  const handleDelete = async () => {
    try {
      setIsLoading(true); // start loading

      // 1. Re-authenticate with email + password
      const {
        data: { user: currentUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !currentUser?.email) {
        console.error('No user email found', userError);
        return;
      }

      const { user, error } = await signInWithEmail(currentUser.email, password);

      if (error) {
        console.error('Re-auth failed:', error.message);
        return;
      }

      // ✅ now safe to call delete function
      await deleteUser();
      clearSearchHistory();
      dispatch(clearSession());

      if (error || !user) {
        console.error('Re-authentication failed:', error?.message);
        return;
      }

      // 3. Optionally sign out locally
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Delete flow error:', err);
    } finally {
      setIsLoading(false); // stop loading
    }
  };

  return (
    <View style={styles.container}>
      <BackIconHeader title="Delete Account" disableBack={isLoading} />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Warning Icon */}
        <View style={styles.warningContainer}>
          <View style={styles.iconWrapper}>
            <SvgImage icon="warning" width={24} height={24} />
          </View>
        </View>

        {/* Title */}
        <ThemedText type="title" style={styles.title}>
          Delete your account?
        </ThemedText>

        {/* Subtitle */}
        <ThemedText type="default" style={styles.subtitle}>
          This action cannot be undone. All your posts, messages, and profile data will be
          permanently deleted.
        </ThemedText>

        {/* Warning Box */}
        <View style={styles.warningBox}>
          <ThemedText type="subtitle" style={styles.warningTitle}>
            What happens when you delete:
          </ThemedText>

          <View style={styles.warningItem}>
            <View style={styles.dot} />
            <ThemedText type="default" style={styles.warningText}>
              Your profile and posts will be removed
            </ThemedText>
          </View>

          <View style={styles.warningItem}>
            <View style={styles.dot} />
            <ThemedText type="default" style={styles.warningText}>
              Friends and followers will be removed
            </ThemedText>
          </View>

          <View style={styles.warningItem}>
            <View style={styles.dot} />
            <ThemedText type="default" style={styles.warningText}>
              Data cannot be recovered
            </ThemedText>
          </View>
        </View>

        {/* Password Input */}
        <View style={{ marginTop: 63 * heightRatio }}>
          <InputTextField
            inputTitle="Enter your password to confirm"
            placeholder="Enter password"
            value={password}
            showPasswordEye
            onChangeText={setPassword}
            error={''}
          />
        </View>

        {/* Delete Button */}
        <View style={{ marginTop: 27 }}>
          <AnimatedButton
            title="Delete Account Permanently"
            onPress={handleDelete}
            // onPress={handlePress}
            btnColor={colors.red}
            textStyle={{ color: colors.white }}
            isLoading={isLoading}
          />
        </View>

        {/* Cancel Button */}
        <View style={{ marginTop: 12 }}>
          <AnimatedButton
            title="Cancel"
            onPress={() => router.back()}
            btnColor="#F3F4F6"
            textStyle={{ color: colors.lightGrayTitle }}
          />
        </View>

        {/* Animated spacer for keyboard */}
        <Animated.View style={animatedSpacerStyle} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  warningContainer: { justifyContent: 'center', alignItems: 'center', marginTop: 32 },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEEFEF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#555', marginBottom: 20, lineHeight: 20 },
  warningBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    padding: 14,
    marginTop: 36,
    width: '100%',
  },
  warningTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  warningItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red, marginRight: 8 },
  warningText: { fontSize: 13, color: '#444' },
});
