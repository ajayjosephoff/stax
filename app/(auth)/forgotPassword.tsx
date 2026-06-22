import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import InputTextField from '@/components/InputFieldComponent';

import { ThemedText } from '@/components/themed-text';
import { forgotPasswordEmail } from '@/services/auth';
import { colors, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { loginValidation } from '@/utilities/formValidation';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const showToast = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async () => {
    try {
      const { emailError, status } = loginValidation({ email });
      setEmailError(emailError);

      if (emailError) return;

      setIsLoading(true);
      const { success, error } = await forgotPasswordEmail(email);

      if (!success && error) {
        showToast('error', error.message || 'Failed to send reset email');
        return;
      }

      showToast('info', 'Reset link sent to your email!');
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (err: any) {
      showToast('error', err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          router.back();
        }}>
        <Image source={Images.icons.back} style={styles.back} />
      </TouchableOpacity>
      <View style={styles.subContainer}>
        <LinearGradient
          colors={['#9333EA', '#2563EB']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.circle}>
          <Image source={Images.icons.lock} style={styles.lock} />
        </LinearGradient>
        <ThemedText type="title" style={styles.title}>
          Forgot Password?
        </ThemedText>
        <ThemedText color={colors.grey68} style={styles.subtitle}>
          Dont worry! It occurs. Please enter the email address linked with your account.
        </ThemedText>
      </View>
      <View style={styles.box}>
        <InputTextField
          inputTitle="Email"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          error={emailError}
        />
        <View style={{ height: 44 * heightRatio }} />

        <AnimatedGradientButton title="Send Code" onPress={handleSendCode} isLoading={isLoading} />
        <View style={styles.row}>
          <ThemedText style={styles.remember}>Remember Password? </ThemedText>
          <TouchableOpacity
            onPress={() => {
              router.dismissAll();
            }}>
            <ThemedText type="link" style={styles.login}>
              Login
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ForgotPassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  back: {
    height: 16,
    width: 18,
  },
  lock: {
    height: 24,
    width: 21,
  },
  circle: {
    height: 96 * widthRatio,
    width: 96 * widthRatio,
    borderRadius: 48 * widthRatio,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16 * heightRatio,
  },
  subContainer: {
    alignItems: 'center',
  },
  box: {
    marginTop: 60 * heightRatio,
  },
  row: {
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 16 * heightRatio,
  },
  title: {
    marginTop: 32 * heightRatio,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 16 * heightRatio,
    lineHeight: 30 * heightRatio,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 10,
  },
  remember: {
    color: colors.grey68,
  },
  login: {
    fontSize: fontSize.medium,
    color: colors.link,
  },
});
