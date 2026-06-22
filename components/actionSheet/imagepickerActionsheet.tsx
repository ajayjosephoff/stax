import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import strings from '@/utilities/strings';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';

export type ImagePickerActionSheetHandle = {
  show: () => void;
  hide: () => void;
};

interface ImagePickerActionSheetProps {
  onPickImage: (uri: string | null) => void; // callback with picked image URI
}

const ImagePickerActionSheet = forwardRef<
  ImagePickerActionSheetHandle,
  ImagePickerActionSheetProps
>(({ onPickImage }, ref) => {
  const actionSheetRef = useRef<ActionSheetRef>(null);

  useImperativeHandle(ref, () => ({
    show: () => actionSheetRef.current?.show(),
    hide: () => actionSheetRef.current?.hide(),
  }));

  // open camera using expo-image-picker
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Camera permission is required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      onPickImage(result.assets[0].uri);
      actionSheetRef.current?.hide();
    }
  };

  // open gallery using expo-image-picker
  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Gallery permission is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      onPickImage(result.assets[0].uri);
      actionSheetRef.current?.hide();
    }
  };

  return (
    <ActionSheet
      ref={actionSheetRef}
      gestureEnabled
      containerStyle={styles.sheetContainer}
      indicatorStyle={styles.indicator}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile Photo</Text>
      </View>

      <View style={styles.optionRow}>
        <TouchableOpacity activeOpacity={0.8} style={styles.optionButton} onPress={openCamera}>
          <MaterialCommunityIcons name="camera" size={24} />
          <Text style={styles.optionText}>{strings.permission.camera}</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} style={styles.optionButton} onPress={openGallery}>
          <MaterialCommunityIcons name="image" size={24} />
          <Text style={styles.optionText}>{strings.permission.gallery}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.cancelButton} onPress={() => actionSheetRef.current?.hide()}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </ActionSheet>
  );
});

export default ImagePickerActionSheet;

const styles = StyleSheet.create({
  sheetContainer: {
    borderTopLeftRadius: 20 * widthRatio,
    borderTopRightRadius: 20 * widthRatio,
    backgroundColor: colors.white,
    paddingBottom: 20 * heightRatio,
  },
  indicator: {
    backgroundColor: colors.grey68,
    width: 50,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: 8,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 10 * heightRatio,
  },
  title: {
    fontFamily: font.semiBold,
    fontSize: fontSize.medium,
    color: colors.black,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 10 * heightRatio,
  },
  optionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  optionText: {
    fontFamily: font.medium,
    fontSize: fontSize.small,
    color: colors.black,
  },
  cancelButton: {
    marginTop: 10 * heightRatio,
    backgroundColor: colors.grey68 + '10',
    borderRadius: 10 * widthRatio,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12 * heightRatio,
  },
  cancelText: {
    fontFamily: font.medium,
    fontSize: fontSize.medium,
    color: colors.black,
  },
});
