import { supabase } from '@/configs/supabase';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as Crypto from 'expo-crypto';

// Generate a secure random nonce
const generateNonce = async (length = 32): Promise<string> => {
  const randomBytes = await Crypto.getRandomBytesAsync(length);
  const nonce = Array.from(randomBytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
  return nonce;
};

// Hash the nonce with SHA-256 for iOS
const sha256 = async (value: string): Promise<string> => {
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);
  return digest;
};

export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices();

    // Generate nonce for iOS security
    const rawNonce = await generateNonce();
    const hashedNonce = await sha256(rawNonce);

    // Configure Google Sign-In with nonce
    const userInfo = await GoogleSignin.signIn({
      //nonce: hashedNonce,
    });

    //console.log('Google Sign-in Success:', JSON.stringify(userInfo, null, 2));

    const idToken = userInfo.data?.idToken;
    if (!idToken) {
      throw new Error('No ID token returned from Google Sign-in');
    }

    // Pass the RAW (unhashed) nonce to Supabase
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
      //nonce: rawNonce, // Use the raw nonce here, not the hashed one
    });

    if (error) {
      console.error('Supabase authentication error:', error);
      throw new Error(`Supabase auth failed: ${error.message}`);
    }

    console.log('Supabase sign-in with token id success:', JSON.stringify(data.user, null, 2));
    return data;
  } catch (err: any) {
    console.error('Google/Supabase Sign-In Error:', err);

    // Handle specific error cases
    if (err.message?.includes('audience')) {
      throw new Error(
        'OAuth client ID mismatch. Please check your Google and Supabase configuration.'
      );
    }

    if (err.message?.includes('SIGN_IN_CANCELLED')) {
      throw new Error('Google sign-in was cancelled by user');
    }

    throw err;
  }
};
