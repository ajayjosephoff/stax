import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const configureGoogleSignin = () => {
  GoogleSignin.configure({
    webClientId: '751355238549-sgegngtm3qceom1kfskf7sk95u0269pk.apps.googleusercontent.com',
    iosClientId: '751355238549-uc70lsvtjvvpcn9i6995o1erfm39lfc0.apps.googleusercontent.com',
    offlineAccess: false,
    profileImageSize: 150,
  });
};
