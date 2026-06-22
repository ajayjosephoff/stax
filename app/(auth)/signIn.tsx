import InputTextField from '@/components/InputFieldComponent';
import AnimatedButton from '@/components/buttons/AnimatedButton';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import { ThemedText } from '@/components/themed-text';
import { setSession } from '@/redux/reducers/authenticationReducer';
import { signInWithEmail } from '@/services/auth';
import { signInWithGoogle } from '@/services/googleAuth';
import { widthRatio } from '@/utilities/dimensions';
import { loginValidation } from '@/utilities/formValidation';
import Strings from '@/utilities/strings';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

  const dispatch = useDispatch();
  const showToast = useToast();

  // ✅ Combined loading flag
  const isLoading = isLoadingEmail || isLoadingGoogle;

  const handleLogin = async () => {
    const { emailError, passwordError, status } = loginValidation({ email, password });
    setEmailError(emailError);
    setPasswordError(passwordError);

    if (!status) return;

    try {
      setIsLoadingEmail(true);
      const { data, error } = await signInWithEmail(email, password);

      if (error) {
        console.log(error);
        showToast('error', error.message ?? 'Login failed');
        return;
      }

      if (data?.session) {
        dispatch(setSession(data.session));
        showToast('success', 'Logged in successfully');
      }
    } catch (err) {
      showToast('error', (err as any)?.message ?? 'Unexpected error');
    } finally {
      setIsLoadingEmail(false);
    }
  };

  const handleSigninWithGoogle = async () => {
    try {
      setIsLoadingGoogle(true);
      const data = await signInWithGoogle();

      if (data?.session) {
        dispatch(setSession(data.session));
        showToast('success', 'Logged in successfully');
      }
    } catch {
      showToast('error', 'Google login error');
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* --- Logo --- */}
      <View style={styles.topIcon}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
      </View>

      {/* --- Title --- */}
      <ThemedText type="title" style={styles.title}>
        {Strings.onboarding.signin.title}
      </ThemedText>
      <ThemedText type="subtitle" color="#555" style={styles.subtitle}>
        {Strings.onboarding.signin.desc1}
      </ThemedText>

      {/* --- Inputs --- */}
      <InputTextField
        inputTitle={Strings.common.email}
        placeholder={Strings.placeholder.email}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        error={emailError}
        editable={!isLoading}
      />

      <View style={{ height: 16 }} />

      <InputTextField
        inputTitle={Strings.common.password}
        placeholder={Strings.placeholder.password}
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        showPasswordEye
        editable={!isLoading}
      />

      {/* --- Forgot Password --- */}
      <View style={{ justifyContent: 'flex-end' }}>
        <ThemedText
          type="link"
          style={styles.forgotPassword}
          onPress={() => router.push('/(auth)/forgotPassword')}>
          Forgot Password?
        </ThemedText>
      </View>

      <View style={{ height: 20 }} />

      {/* --- Sign In Button --- */}
      <AnimatedGradientButton
        title={Strings.onboarding.login}
        onPress={handleLogin}
        isLoading={isLoadingEmail}
        disabled={isLoading}
      />

      {/* --- Divider --- */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <ThemedText type="default" color="#666" style={styles.orText}>
          or
        </ThemedText>
        <View style={styles.divider} />
      </View>

      {/* --- Google Sign-In --- */}
      <AnimatedButton
        title="Continue with Google"
        iconLeft="googleIcon"
        btnColor="white"
        theme="light"
        onPress={handleSigninWithGoogle}
        isLoading={isLoadingGoogle}
        disabled={isLoading}
      />

      {/* --- Footer --- */}
      <ThemedText type="default" color="#666" style={styles.footerText}>
        Don't have an account?{' '}
        <ThemedText type="link" onPress={() => router.push('/(auth)/signUp')} >
          Sign Up
        </ThemedText>
      </ThemedText>
    </View>
  );
};

export default SignIn;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  topIcon: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 64 * widthRatio,
    height: 64 * widthRatio,
    resizeMode: 'contain',
  },
  title: {
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
  },
  forgotPassword: {
    textAlign: 'right',
    marginTop: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  orText: {
    marginHorizontal: 8,
  },
  footerText: {
    textAlign: 'center',
    marginTop: 20,
  },
});
