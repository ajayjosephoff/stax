import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import AnimatedButton from '@/components/buttons/AnimatedButton';
import BackIconHeader from '@/components/header/BackIconHeader';
import SettingsItem from '@/components/settingsItem';
import { ThemedText } from '@/components/themed-text';

import CustomAlert from '@/components/alert/customAlert';
import { clearSession, setProfile } from '@/redux/reducers/authenticationReducer';
import { RootState } from '@/redux/store';
import { logoutUser } from '@/services/auth';

import { editProfile } from '@/services/edgeFunctions';
import colors from '@/themes/colors';

import { clearSearchHistory } from '@/utilities/mmkv';
import Strings from '@/utilities/strings';

export default function Settings() {
  const profile = useSelector((state: RootState) => state.auth.profile);
  const [isPrivate, setIsPrivate] = useState(!profile?.is_public);
  const [isUpdating, setIsUpdating] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    confirmText: '',
    cancelText: '',
    onConfirm: () => {},
    onCancel: () => {},
  });

  const dispatch = useDispatch();
  const router = useRouter();

  // --- Handlers ---

  const handleTogglePrivacy = async () => {
    const newPrivateState = !isPrivate;
    setIsPrivate(newPrivateState);
    setIsUpdating(true);

    try {
      const updatedProfile = await editProfile({
        userId: profile?.id,
        is_public: !newPrivateState,
      });
      //console.log(JSON.stringify(updatedProfile.profile, null, 2));
      dispatch(setProfile(updatedProfile?.profile));
    } catch (error) {
      console.error('Failed to update privacy:', error);
      // revert switch on error
      setIsPrivate(prev => !prev);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = () => {
    setAlertConfig({
      visible: true,
      title: 'Logout',
      message: 'Are you sure you want to logout?',
      confirmText: 'Logout',
      cancelText: 'Cancel',
      onConfirm: async () => {
        const { success, error } = await logoutUser();
        if (!success) {
          console.error('Logout failed:', error);
          return;
        }
        clearSearchHistory();
        dispatch(clearSession());
        setAlertConfig(prev => ({ ...prev, visible: false }));
      },
      onCancel: () => setAlertConfig(prev => ({ ...prev, visible: false })),
    });
  };

  const handleChangePassword = () => router.push('/(zShared)/changePassword');
  const handleBlockedAccounts = () => router.push('/(zShared)/blockedAccounts');

  const handleClearHistory = () => {
    setAlertConfig({
      visible: true,
      title: 'Clear History',
      message: 'Your search history will be cleared.',
      confirmText: 'OK',
      cancelText: 'Cancel',
      onConfirm: () => {
        clearSearchHistory();
        setAlertConfig(prev => ({ ...prev, visible: false }));
      },
      onCancel: () => setAlertConfig(prev => ({ ...prev, visible: false })),
    });
  };

  const handlePrivacyPolicy = () => {
    router.push({
      pathname: '/(zShared)/termsContition',
      params: { title: 'Privacy Policy', url: Strings.PRIVACY_POLICY },
    });
  };

  const handleTerms = () => {
    router.push({
      pathname: '/(zShared)/termsContition',
      params: { title: 'Terms and Conditions', url: Strings.PRIVACY_POLICY },
    });
  };

  const handleDeleteAccount = () => router.push('/(zShared)/deleteAccount');

  return (
    <View style={styles.safeArea}>
      <BackIconHeader title="Settings" disableBack={isUpdating} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Account Section */}
        <ThemedText type="default" color="#666" style={styles.sectionTitle}>
          Account
        </ThemedText>

        <SettingsItem
          iconName="profile"
          text="Private Account"
          subtext="Control who can see your content"
          type="switch"
          switchValue={isPrivate}
          onSwitchChange={handleTogglePrivacy}
          disabled={isUpdating}
        />

        {/* {isUpdating && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        )} */}

        <SettingsItem iconName="password" text="Change Password" onPress={handleChangePassword} />
        <SettingsItem iconName="block" text="Blocked Accounts" onPress={handleBlockedAccounts} />

        {/* Privacy Section */}
        <ThemedText type="default" color="#666" style={styles.sectionTitle}>
          Privacy
        </ThemedText>
        <SettingsItem
          iconName="clearSearch"
          text="Clear Search History"
          type="action"
          onPress={handleClearHistory}
        />
        <SettingsItem iconName="privacy" text="Privacy Policy" onPress={handlePrivacyPolicy} />
        <SettingsItem iconName="terms" text="Terms and Conditions" onPress={handleTerms} />

        {/* Danger Zone */}
        <ThemedText type="default" color={colors.red} style={styles.sectionTitle}>
          Danger Zone
        </ThemedText>
        <SettingsItem
          iconName="deleteAccount"
          text="Delete Account"
          type="action"
          onPress={handleDeleteAccount}
        />

        {/* Logout Button */}
        <View style={{ marginTop: 56 }} />
        <AnimatedButton
          onPress={handleLogout}
          btnColor={colors.red}
          title="Logout"
          isLoading={isUpdating}
          disabled={isUpdating}
        />

        <ThemedText type="default" color="#999" style={styles.versionText}>
          {Strings.APP_VERSION}
        </ThemedText>
      </ScrollView>

      {/* Custom Alert Modal */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  sectionTitle: { marginTop: 24, marginBottom: 10, marginLeft: 4, fontSize: 14 },
  versionText: { textAlign: 'center', marginTop: 24, fontSize: 12, marginBottom: 16 },
  loaderContainer: {
    alignItems: 'center',
    marginTop: -8,
    marginBottom: 8,
  },
});
