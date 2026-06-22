import AnimatedButton from '@/components/buttons/AnimatedButton';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import InputTextField from '@/components/InputFieldComponent';
import { ThemedText } from '@/components/themed-text';
import { setSession } from '@/redux/reducers/authenticationReducer';
import { signUpWithEmail } from '@/services/auth';
import { signInWithGoogle } from '@/services/googleAuth';
import { widthRatio } from '@/utilities/dimensions';
import { signUpValidation } from '@/utilities/formValidation';
import { useErrorToast } from '@/utilities/useErrorToast';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';

const SignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoadingSignUp, setIsLoadingSignUp] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

  const isLoading = isLoadingSignUp || isLoadingGoogle;

  const { showError } = useErrorToast();
  const showToast = useToast();
  const dispatch = useDispatch();

  // --- Email SignUp ---
  const handleSignUp = async () => {
    const { emailError, passwordError, status } = signUpValidation({ email, password });
    setEmailError(emailError);
    setPasswordError(passwordError);
    if (!status) return;

    try {
      setIsLoadingSignUp(true);
      const { user, error } = await signUpWithEmail(email, password);
      console.log(JSON.stringify(user, null, 2));
      if (error) {
        showError(error.message || 'Sign up failed');
        return;
      }

      if (user) {
        router.push({ pathname: '/(auth)/emailVerification', params: { email } });
      }
    } catch (err: any) {
      showError(err?.message || 'Something went wrong');
    } finally {
      setIsLoadingSignUp(false);
    }
  };

  // --- Google SignIn ---
  const handleSigninWithGoogle = async () => {
    try {
      setIsLoadingGoogle(true);
      const data = await signInWithGoogle();

      if (data?.session) {
        dispatch(setSession(data.session));
      }
    } catch (err) {
      showToast('error', 'Google login failed');
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={false}>
      <View style={styles.topIcon}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
      </View>

      <View style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Create Account
        </ThemedText>
        <ThemedText type="subtitle" color="#666" style={styles.subtitle}>
          Join the Stax community
        </ThemedText>

        <View style={styles.form}>
          <InputTextField
            placeholder="Enter your email"
            value={email}
            onChangeText={text => {
              setEmail(text);
              setEmailError('');
            }}
            inputTitle="Email"
            error={emailError}
            keyboardType="email-address"
            editable={!isLoading}
          />

          <InputTextField
            placeholder="Create password"
            value={password}
            onChangeText={text => {
              setPassword(text);
              setPasswordError('');
            }}
            inputTitle="Password"
            error={passwordError}
            showPasswordEye
            editable={!isLoading}
          />

          <AnimatedGradientButton
            title="Sign Up"
            onPress={handleSignUp}
            isLoading={isLoadingSignUp}
            disabled={isLoading}
          />

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <ThemedText type="default" color="#666" style={styles.orText}>
              or
            </ThemedText>
            <View style={styles.divider} />
          </View>

          <AnimatedButton
            title="Continue with Google"
            iconLeft="googleIcon"
            btnColor="white"
            theme="light"
            onPress={handleSigninWithGoogle}
            isLoading={isLoadingGoogle}
            disabled={isLoading}
          />

          <ThemedText type="default" color="#666" style={styles.footerText}>
            Already have an account?{' '}
            <ThemedText type="link" color="#6c47ff" onPress={() => router.back()}>
              Sign In
            </ThemedText>
          </ThemedText>
        </View>
      </View>
    </ScrollView>
  );
};

export default SignUp;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    justifyContent: 'center',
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
  content: {
    alignItems: 'center',
  },
  title: {
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 30,
    textAlign: 'center',
  },
  form: {
    width: '100%',
    gap: 16,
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
    fontSize: 14,
  },
  footerText: {
    textAlign: 'center',
    marginTop: 32,
  },
});
