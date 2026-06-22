import AnimatedButton from '@/components/buttons/AnimatedButton';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import { ThemedText } from '@/components/themed-text';
import { resendVerificationEmail } from '@/services/auth';
import colors from '@/themes/colors';
import { widthRatio } from '@/utilities/dimensions';
import SvgImage from '@/utilities/svgIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

export default function EmailVerification() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const showToast = useToast();
  const [isResending, setIsResending] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  const handleContinue = useCallback(() => {
    if (isContinuing) return;
    setIsContinuing(true);
    router.dismissAll();
    setIsContinuing(false);
  }, [isContinuing]);

  const handleResend = useCallback(async () => {
    if (!email || typeof email !== 'string') {
      showToast('error', 'Missing email to resend');
      return;
    }
    try {
      setIsResending(true);
      const { success, error } = await resendVerificationEmail(email);
      if (!success) {
        showToast('error', (error as any)?.message || 'Failed to resend');
        return;
      }
      showToast('success', 'Verification email resent');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to resend');
    } finally {
      setIsResending(false);
    }
  }, [email, showToast]);

  return (
    <View style={styles.container}>
      <View
        style={{
          alignItems: 'center',
        }}>
        <LinearGradient
          colors={['#9333EA', '#2563EB']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.iconCircle}>
          <SvgImage icon={'message'} width={36} height={27} />
        </LinearGradient>
      </View>

      <ThemedText type="title" style={styles.title}>
        Check Your Email
      </ThemedText>
      <ThemedText type="subtitle" color="#666" style={styles.subtitle}>
        We've sent a verification link to your email address. Click the link to verify your account.
      </ThemedText>

      <View style={styles.emailCard}>
        <ThemedText type="default" color="#666">
          Email sent to:
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.emailText}>
          {typeof email === 'string' ? email : ''}
        </ThemedText>
      </View>

      <AnimatedGradientButton title="Continue" onPress={handleContinue} isLoading={isContinuing} />
      <View style={{ marginTop: 10 }}></View>
      <AnimatedButton
        iconLeft="retry"
        title="Resend Email"
        onPress={handleResend}
        btnColor="#F3F4F6"
        textStyle={{ color: colors.lightGrayTitle, fontSize: 16 }}
        isLoading={isResending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  iconWrap: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  iconCircle: {
    width: 96 * widthRatio,
    height: 96 * widthRatio,
    borderRadius: 48 * widthRatio,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 32 * widthRatio,
    height: 32 * widthRatio,
    resizeMode: 'contain',
  },
  title: {
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: 32,
  },
  emailCard: {
    backgroundColor: colors.info,
    borderColor: colors.infoBorder,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  emailText: {
    marginTop: 4,
  },
  resendBtn: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
});
