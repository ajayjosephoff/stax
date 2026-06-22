import ImagePickerActionSheet, {
  ImagePickerActionSheetHandle,
} from '@/components/actionSheet/imagepickerActionsheet';
import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { useToast } from '@/components/customToast';
import BackIconHeader from '@/components/header/BackIconHeader';

import InputTextField from '@/components/InputFieldComponent';
import { setProfile } from '@/redux/reducers/authenticationReducer';
import { RootState } from '@/redux/store';
import { editProfile } from '@/services/edgeFunctions';
import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { editProfileValidation } from '@/utilities/formValidation';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

const EditProfile = () => {
  const profile = useSelector((state: RootState) => state.auth.profile);
  const dispatch = useDispatch();
  const router = useRouter();
  const showToast = useToast();

  // Add ref for ImagePickerActionSheet
  const imagePickerRef = useRef<ImagePickerActionSheetHandle>(null);

  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [profileImage, setProfileImage] = useState(profile?.avatar_url);
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errors, setErrors] = useState({
    nameError: '',
    bioError: '',
  });

  const validateForm = () => {
    const { fullNameError, bioError, status } = editProfileValidation({
      fullName: name,
      bio,
    });

    setErrors({
      nameError: fullNameError,
      bioError,
    });

    if (!status) {
      showToast('error', 'Please fix the errors');
    }

    return status;
  };

  const handleImagePicked = (uri: string | null) => {
    if (uri) {
      setLocalImageUri(uri);
      setProfileImage(uri);
      showToast('success', 'Image selected');
    }
  };

  // Open action sheet instead of directly picking image
  const openImagePicker = () => {
    if (!isUpdating) {
      imagePickerRef.current?.show();
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      showToast('error', 'Please fix the errors');
      return;
    }

    // Check if there are no changes
    const isNameUnchanged = name.trim() === (profile?.name || '');
    const isBioUnchanged = (bio.trim() || null) === (profile?.bio || null);
    const isImageUnchanged = !localImageUri;

    if (isNameUnchanged && isBioUnchanged && isImageUnchanged) {
      showToast('info', 'No changes detected');
      return;
    }

    setIsUpdating(true);

    try {
      let avatarBase64: string | null = null;

      // Convert local image to base64 if changed
      if (localImageUri) {
        const response = await fetch(localImageUri);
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

      const payload: any = {
        userId: profile?.id,
        name: name.trim(),
        bio: bio.trim() || null,
      };

      // Only include avatar if changed
      if (avatarBase64) {
        payload.avatarBase64 = avatarBase64;
      }

      //console.log('Updating profile with payload:', payload);

      const result = await editProfile(payload);

      if (result?.success) {
        // Update Redux store
        dispatch(setProfile(result.profile));

        showToast('success', 'Profile updated successfully!');

        setTimeout(() => {
          router.back();
        }, 800);
      } else {
        throw new Error(result?.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('error', 'Failed to update profile. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled">
        {/* Header */}
        <BackIconHeader title="Edit Profile" disableBack={isUpdating} />

        {/* Profile Image */}
        <View style={styles.profileImageContainer}>
          <View style={styles.square}>
            <Image
              source={
                localImageUri
                  ? { uri: localImageUri }
                  : profile?.avatar_url
                  ? { uri: `${profile.avatar_url}?v=${profile?.updated_at ?? Date.now()}` }
                  : Images.main.profileAvatar
              }
              style={styles.profileImage}
              contentFit="cover"
              cachePolicy="disk"
            />

            <TouchableOpacity
              style={styles.cameraIcon}
              onPress={openImagePicker}
              disabled={isUpdating}>
              <Image source={Images.main.cam} style={styles.cam} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={openImagePicker} disabled={isUpdating}>
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <InputTextField
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
            inputTitle="Full Name"
            error={errors.nameError}
            editable={!isUpdating}
          />
          <View style={{ height: 24 }} />

          <InputTextField
            placeholder="Username"
            value={profile?.username}
            onChangeText={() => {}}
            inputTitle="Username"
            error=""
            editable={false}
          />
          <View style={{ height: 24 }} />

          {/* Bio */}
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Write something about yourself"
            placeholderTextColor={colors.grey68}
            multiline
            editable={!isUpdating}
            maxLength={150}
          />
          {bio && <Text style={styles.charCount}>{bio.length}/150</Text>}
          {errors.bioError && <Text style={styles.errorText}>{errors.bioError}</Text>}
        </View>
      </ScrollView>

      {/* Save Button fixed at bottom */}
      <View style={styles.buttonWrapper}>
        <AnimatedGradientButton
          title="Save Changes"
          width="100%"
          onPress={handleSave}
          isLoading={isUpdating}
          disabled={isUpdating}
        />
      </View>

      <ImagePickerActionSheet ref={imagePickerRef} onPickImage={handleImagePicked} />
    </View>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cam: {
    height: 32,
    width: 32,
  },
  square: {
    height: 100 * heightRatio,
    width: 100 * widthRatio,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginTop: 24 * heightRatio,
  },
  profileImage: {
    width: 96 * widthRatio,
    height: 96 * widthRatio,
    borderRadius: 48,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
  },
  changePhotoText: {
    color: colors.privacyBlue,
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    marginTop: 8,
  },
  formContainer: {
    marginTop: 32 * heightRatio,
    paddingHorizontal: 20 * widthRatio,
  },
  label: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.black,
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
    textAlign: 'right',
    marginTop: 4,
  },
  errorText: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.warn,
    marginTop: 4,
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
});
