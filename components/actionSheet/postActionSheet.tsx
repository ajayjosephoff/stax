import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import React, { forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';

// Update PostActionSheet to accept multiple actions
export type PostActionSheetHandle = {
  show: () => void;
  hide: () => void;
};

interface PostActionSheetProps {
  isOwnPost: boolean;
  onDeletePost?: () => void;
  onBlockUser?: () => void;
  onReport?: () => void;
}

const PostActionSheet = forwardRef<PostActionSheetHandle, PostActionSheetProps>(
  ({ isOwnPost, onDeletePost, onBlockUser, onReport }, ref) => {
    const actionSheetRef = React.useRef<ActionSheetRef>(null);

    useImperativeHandle(ref, () => ({
      show: () => actionSheetRef.current?.show(),
      hide: () => actionSheetRef.current?.hide(),
    }));

    const handleAction = (action?: () => void) => {
      action?.();
      actionSheetRef.current?.hide();
    };

    return (
      <ActionSheet
        ref={actionSheetRef}
        useBottomSafeAreaPadding={true}
        gestureEnabled
        containerStyle={styles.sheetContainer}
        indicatorStyle={styles.indicator}>
        <View>
          {isOwnPost ? (
            <>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => handleAction(onDeletePost)}>
                <Text style={styles.blockText}>Delete Post</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => handleAction(onBlockUser)}>
                <Text style={styles.blockText}>Block User</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.optionButton} onPress={() => handleAction(onReport)}>
                <Text style={styles.blockText}>Report</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => actionSheetRef.current?.hide()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ActionSheet>
    );
  }
);

export default PostActionSheet;

const styles = StyleSheet.create({
  sheetContainer: {
    borderTopLeftRadius: 20 * widthRatio,
    borderTopRightRadius: 20 * widthRatio,
    paddingVertical: 12 * heightRatio,
    backgroundColor: colors.white,
  },
  optionButton: {
    paddingVertical: 14 * heightRatio,
  },
  blockText: {
    fontFamily: font.semiBold,
    fontSize: fontSize.medium,
    color: colors.error || '#E53935',
    textAlign: 'center',
  },
  cancelButton: {
    marginTop: 12 * heightRatio,
    paddingVertical: 14 * heightRatio,
    backgroundColor: colors.grey68 + '15',
    borderRadius: 10 * widthRatio,
  },
  cancelText: {
    fontFamily: font.medium,
    fontSize: fontSize.medium,
    color: colors.black,
    textAlign: 'center',
  },
  indicator: {
    backgroundColor: colors.grey68,
    width: 50,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
