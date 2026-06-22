import InputTextField from '@/components/InputFieldComponent';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import BackIconHeader from '@/components/header/BackIconHeader';
import { ThemedText } from '@/components/themed-text';
import { changePassword } from '@/services/auth';
import { colors, fontSize } from '@/themes';
import { widthRatio } from '@/utilities/dimensions';
import { changePassValidation, NUMBER, SPECIAL_CHAR, UPPERCASE } from '@/utilities/formValidation';
import SvgImage from '@/utilities/svgIcons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const toast = useToast();

  const [errors, setErrors] = useState({
    currentPasswordError: '',
    newPasswordError: '',
    confirmPasswordError: '',
  });

  const handleUpdatePassword = async () => {
    const result = changePassValidation({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    setErrors({
      currentPasswordError: result.currentPasswordError,
      newPasswordError: result.newPasswordError,
      confirmPasswordError: result.confirmPasswordError,
    });

    if (result.status) {
      try {
        setIsUpdating(true);
        const response = await changePassword(currentPassword, newPassword);

        if (response.error) {
          toast('error', response.error || 'Failed to update password');
        } else {
          toast('success', 'Password updated successfully 🎉');
          setTimeout(() => {
            router.back();
          }, 800);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        }
      } catch (err) {
        toast('error', 'An unexpected error occurred');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  // 🔐 Live password rule checks
  const hasLength = newPassword.length >= 8;
  const hasUpper = UPPERCASE.test(newPassword);
  const hasNumber = NUMBER.test(newPassword);
  const hasSpecial = SPECIAL_CHAR.test(newPassword);

  const RuleItem = ({ ok, label }: { ok: boolean; label: string }) => (
    <View style={styles.ruleItem}>
      <SvgImage icon={ok ? 'tickGreen' : 'tick'} width={14} height={14} />
      <ThemedText style={[styles.ruleText, { color: ok ? colors.success : colors.textGray }]}>
        {label}
      </ThemedText>
    </View>
  );

  return (
    <View style={styles.container}>
      <BackIconHeader title="Change Password" disableBack={isUpdating} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        bounces={false}
        showsVerticalScrollIndicator={false}>
        {/* Info Box */}
        <View style={styles.infoBox}>
          <SvgImage icon="shield" width={22} height={22} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <ThemedText type="subtitle" style={{ color: colors.darkBlue, marginBottom: 6 }}>
              Keep your account secure
            </ThemedText>
            <ThemedText type="body" style={{ color: colors.lightBlueText }}>
              Use a strong password with at least 8 characters, including letters, numbers, and
              symbols.
            </ThemedText>
          </View>
        </View>

        {/* Current Password */}
        <InputTextField
          value={currentPassword}
          onChangeText={text => {
            setCurrentPassword(text);
            if (errors.currentPasswordError)
              setErrors(prev => ({ ...prev, currentPasswordError: '' }));
          }}
          placeholder="Enter current password"
          showPasswordEye
          inputTitle="Current Password"
          error={errors.currentPasswordError}
        />

        {/* New Password */}
        <View style={{ marginTop: 24 }}>
          <InputTextField
            value={newPassword}
            onChangeText={text => {
              setNewPassword(text);
              if (errors.newPasswordError) setErrors(prev => ({ ...prev, newPasswordError: '' }));
            }}
            placeholder="Enter new password"
            showPasswordEye
            inputTitle="New Password"
            error={errors.newPasswordError}
          />
        </View>

        {/* Confirm Password */}
        <View style={{ marginTop: 24 }}>
          <InputTextField
            value={confirmPassword}
            onChangeText={text => {
              setConfirmPassword(text);
              if (errors.confirmPasswordError)
                setErrors(prev => ({ ...prev, confirmPasswordError: '' }));
            }}
            placeholder="Confirm new password"
            showPasswordEye
            inputTitle="Confirm New Password"
            error={errors.confirmPasswordError}
          />
        </View>

        {/* Password Rules */}
        <View style={styles.rulesBox}>
          <ThemedText type="subtitle" style={{ marginBottom: 8 }}>
            Password must include:
          </ThemedText>
          <RuleItem ok={hasLength} label="At least 8 characters" />
          <RuleItem ok={hasUpper} label="One uppercase letter" />
          <RuleItem ok={hasNumber} label="One number" />
          <RuleItem ok={hasSpecial} label="One special character" />
        </View>

        {/* Update Button */}
        <AnimatedGradientButton
          title="Update Password"
          onPress={handleUpdatePassword}
          disabled={isUpdating}
          isLoading={isUpdating}
        />

        {/* Footer */}
        <View style={styles.footerNote}>
          <ThemedText type="small" style={{ color: colors.textGray }}>
            Your password is encrypted and secure
          </ThemedText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingHorizontal: 20 * widthRatio, paddingBottom: 16 },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderColor: colors.lightblue,
    borderWidth: 1,
    backgroundColor: colors.row1,
    padding: 12,
    borderRadius: 12,
    marginVertical: 16,
  },
  rulesBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.inputFill,
  },
  ruleItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  ruleText: { marginLeft: 8, fontSize: fontSize.average },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    justifyContent: 'center',
  },
});
