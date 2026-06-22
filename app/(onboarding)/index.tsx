import ImagePickerActionSheet, {
  ImagePickerActionSheetHandle,
} from '@/components/actionSheet/imagepickerActionsheet';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import InputTextField from '@/components/InputFieldComponent';
import { ThemedText } from '@/components/themed-text';

import { setProfile } from '@/redux/reducers/authenticationReducer';
import { RootState } from '@/redux/store';
import { checkUsername, createProfile } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { completeProfileValidation } from '@/utilities/formValidation';
import { setupPushNotifications } from "@/utilities/setupPushNotifications";
import SvgImage from '@/utilities/svgIcons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';


export default function CompleteProfile() {
  const dispatch = useDispatch();
  const router = useRouter();
  const showToast = useToast();
  const user = useSelector((state: RootState) => state.auth.user);

  // Add ref for ImagePickerActionSheet
  const imagePickerRef = useRef<ImagePickerActionSheetHandle>(null);

  const [avatarUri, setAvatarUri] = useState<string | null>(user?.user_metadata?.avatar_url);
  const [username, setUsername] = useState('');
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [dob, setDob] = useState('');
  const [dobDate, setDobDate] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bio, setBio] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [errors, setErrors] = useState({
    usernameError: '',
    fullNameError: '',
    dobError: '',
    bioError: '',
  });

  useEffect(() => {
    const delay = setTimeout(() => {
      if (username.trim().length > 2) {
        checkAvailability(username.trim().toLowerCase());
      } else {
        setAvailable(null);
        setErrors(prev => ({ ...prev, usernameError: '' }));
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [username]);

  const checkAvailability = async (username: string) => {
    try {
      setCheckingUsername(true);
      const result = await checkUsername(username);
      console.log(result);
      setAvailable(result.available);
      setErrors(prev => ({
        ...prev,
        usernameError: result.available ? '' : 'Username is already taken',
      }));
    } catch (error) {
      console.error('Username check failed:', error);
      setAvailable(null);
      showToast('error', 'Failed to check username availability');
    } finally {
      setCheckingUsername(false);
    }
  };

  // Handle image selection from action sheet
  const handleImagePicked = (uri: string | null) => {
    if (uri) {
      setAvatarUri(uri);
      showToast('success', 'Profile photo selected');
    }
  };

  // Open action sheet instead of directly picking image
  const openImagePicker = () => {
    if (!isCreatingProfile) {
      imagePickerRef.current?.show();
    }
  };

  const onChangeDate = (event: DateTimePickerEvent, selected?: Date) => {
    // Handle Android dismiss
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }

    // Handle date selection
    if (selected) {
      setDobDate(selected);
      const mm = String(selected.getMonth() + 1).padStart(2, '0');
      const dd = String(selected.getDate()).padStart(2, '0');
      const yyyy = selected.getFullYear();
      setDob(`${mm}/${dd}/${yyyy}`);
    }

    // Close picker on Android after selection
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
  };

  const closeDatePicker = () => {
    setShowDatePicker(false);
  };

  const handleSubmit = async () => {
    // Prevent submission while checking username
    if (checkingUsername) {
      showToast('info', 'Checking username availability...');
      return;
    }

    const validationResult = completeProfileValidation({
      username,
      fullName,
      dob: dobDate ?? dob,
      bio,
    });

    if (username.length >= 3 && available === false) {
      validationResult.usernameError = 'Username is already taken';
      validationResult.status = false;
    }

    setErrors(validationResult);
    if (!validationResult.status || !user?.id) return;

    setIsCreatingProfile(true);

    try {
      let avatarBase64: string | null = null;

      // Convert selected image to base64 if local
      if (avatarUri && !avatarUri.startsWith('http')) {
        const response = await fetch(avatarUri);
        const blob = await response.blob();
        const reader = new FileReader();

        avatarBase64 = await new Promise<string>((resolve, reject) => {
          reader.onloadend = () => {
            const base64Data = (reader.result as string)?.split(',')[1];
            resolve(base64Data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }

      const payload = {
        user: { id: user.id },
        username: username.trim().toLowerCase(),
        name: fullName.trim(),
        email: user.user_metadata?.email || user.email,
        avatarBase64,
        bio: bio.trim() || null,
        dob: dob || null,
        is_public: !isPrivate,
      };

      console.log('Sending profile payload:', payload);

      const result = await createProfile(payload);
      console.log('Profile creation result:', result);

      if (result?.success) {
        dispatch(setProfile(result.profile));
        showToast('success', 'Profile created successfully!');
        setupPushNotifications(user.id);

        // Small delay to show toast before navigation
        setTimeout(() => {
          router.push({
            pathname: '/(onboarding)/welcome',
            params: {
              name: result.profile.name,
              avatarUrl: result.profile.avatar_url || '',
            },
          });
        }, 500);
      } else {
        throw new Error(result?.error || 'Profile creation failed');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      showToast('error', 'Failed to create profile. Please try again.');
      setErrors(prev => ({
        ...prev,
        usernameError: 'Failed to create profile. Please try again.',
      }));
    } finally {
      setIsCreatingProfile(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled">
        <ThemedText style={styles.title} type="title">
          {`Complete Your\n`}Profile
        </ThemedText>
        <ThemedText style={styles.subtitle} type="default">
          Tell us about yourself
        </ThemedText>

        <View style={styles.avatarSection}>
          <TouchableOpacity
            onPress={openImagePicker}
            activeOpacity={0.8}
            style={styles.avatarButton}
            disabled={isCreatingProfile}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <SvgImage icon="camera" height={20} width={20} />
            )}

            <View style={styles.plusBadge}>
              <SvgImage icon="plus" height={12} width={12} />
            </View>
          </TouchableOpacity>

          <ThemedText style={styles.addPhotoLabel} type="default">
            Add Profile Photo
          </ThemedText>
        </View>

        <View style={styles.form}>
          <InputTextField
            inputTitle="Username"
            placeholder="@username"
            value={username}
            onChangeText={setUsername}
            error={errors.usernameError}
            editable={!isCreatingProfile}
            iconRight={
              checkingUsername
                ? 'retry'
                : username.length >= 3 && available === true
                ? 'tickGreen'
                : username.length >= 3 && available === false
                ? 'tick'
                : undefined
            }
          />

          <View style={styles.spacer} />
          <InputTextField
            inputTitle="Full Name"
            placeholder="Enter your name"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullNameError}
            editable={!isCreatingProfile}
          />

          <View style={styles.spacer} />
          <InputTextField
            inputTitle="Date of Birth"
            placeholder="mm/dd/yyyy"
            value={dob}
            onChangeText={() => {}}
            error={errors.dobError}
            editable={!isCreatingProfile}
            textInputProps={{
              showSoftInputOnFocus: false,
              caretHidden: true,
            }}
            onFocus={() => !isCreatingProfile && setShowDatePicker(true)}
          />
          {showDatePicker && (
            <View>
              <DateTimePicker
                value={dobDate ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeDate}
                maximumDate={new Date()}
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity onPress={closeDatePicker} style={styles.datePickerDone}>
                  <ThemedText style={styles.datePickerDoneText} type="defaultSemiBold">
                    Done
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={styles.spacer} />
          <InputTextField
            inputTitle="Bio"
            placeholder="Tell us about yourself..."
            value={bio}
            onChangeText={setBio}
            error={errors.bioError}
            editable={!isCreatingProfile}
            textInputProps={{
              multiline: true,
              numberOfLines: 4,
              style: { height: 120, textAlignVertical: 'top' },
            }}
          />

          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle} type="defaultSemiBold">
              Account Type
            </ThemedText>
          </View>

          <View style={styles.toggleRow}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setIsPrivate(false)}
              disabled={isCreatingProfile}
              style={[
                styles.toggleCard,
                !isPrivate ? styles.toggleSelected : undefined,
                isCreatingProfile ? styles.toggleDisabled : undefined,
              ]}>
              <ThemedText
                style={[styles.toggleTitle, !isPrivate ? styles.toggleTitleSelected : undefined]}
                type="defaultSemiBold">
                Public
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setIsPrivate(true)}
              disabled={isCreatingProfile}
              style={[
                styles.toggleCard,
                isPrivate ? styles.toggleSelected : undefined,
                isCreatingProfile ? styles.toggleDisabled : undefined,
              ]}>
              <ThemedText
                style={[styles.toggleTitle, isPrivate ? styles.toggleTitleSelected : undefined]}
                type="defaultSemiBold">
                Private
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={{ height: 24 }} />
          <AnimatedGradientButton
            title="Continue"
            isLoading={isCreatingProfile}
            disabled={checkingUsername || isCreatingProfile}
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>

      {/* Image Picker Action Sheet */}
      <ImagePickerActionSheet ref={imagePickerRef} onPickImage={handleImagePicked} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 32, color: colors.black, lineHeight: 32 },
  subtitle: { marginTop: 12, fontSize: fontSize.medium, color: colors.grey68, lineHeight: 24 },
  avatarSection: { alignItems: 'center', marginTop: 24, marginBottom: 8 },
  avatarButton: {
    width: 96,
    height: 96,
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
  },
  avatarImage: { width: 128, height: 128, borderRadius: 64 },
  avatarPlaceholder: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#E5E7EB' },
  plusBadge: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 30,
    height: 30,
    borderRadius: 1234,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignContent: 'center',
    alignItems: 'center',
  },
  addPhotoLabel: { marginTop: 10, color: colors.grey68, fontSize: fontSize.average },
  form: { marginTop: 12 },
  spacer: { height: 16 },
  datePickerDone: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#7C3AED',
    borderRadius: 8,
  },
  datePickerDoneText: {
    color: colors.white,
    fontSize: fontSize.medium,
  },
  sectionHeader: { marginTop: 22, marginBottom: 12 },
  sectionTitle: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.lightGrayTitle,
  },
  toggleRow: { flexDirection: 'row', gap: 16 },
  toggleCard: {
    flex: 1,
    height: 72,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  toggleSelected: { borderColor: '#7C3AED', backgroundColor: '#F5F3FF' },
  toggleDisabled: { opacity: 0.5 },
  toggleTitle: { fontFamily: font.semiBold, color: colors.grey68 },
  toggleTitleSelected: { color: '#7C3AED' },
});
