import AnimatedButton from '@/components/buttons/AnimatedButton';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/configs/supabase';
import { clearSession } from '@/redux/reducers/authenticationReducer';
import colors from '@/themes/colors';
import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';

const InactiveAccount = () => {
  const dispatch = useDispatch();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    dispatch(clearSession());
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@yourapp.com?subject=Account%20Reactivation');
  };

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Account Inactive
      </ThemedText>

      <ThemedText type="default" style={styles.message}>
        Your account has been disabled. Please contact our support team for assistance.
      </ThemedText>

      <AnimatedButton
        title="Contact Support"
        onPress={handleContactSupport}
        style={styles.supportButton}
      />

      <AnimatedButton title="Sign Out" onPress={handleSignOut} btnColor="red" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.error,
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.text,
    marginBottom: 32,
  },
  supportButton: {
    marginBottom: 16,
    width: '80%',
  },
  signoutButton: {
    backgroundColor: colors.error,
    width: '80%',
  },
});

export default InactiveAccount;
