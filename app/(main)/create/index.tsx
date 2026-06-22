import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { PostsGrid } from '@/components/shimmer/profileGrid';
import CustomSwitch from '@/components/switch';
import { createPost } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { heightRatio } from '@/utilities/dimensions';
import { urisToBase64 } from '@/utilities/uriToBase64';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

export default function CreatePost() {
  const [currentScreen, setCurrentScreen] = useState<'select' | 'compose'>('select');
  const [isUploading, setIsUploading] = useState(false);
  const [recentImages, setRecentImages] = useState<string[]>([]);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [allowComments, setAllowComments] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoadingImages, setIsLoadingImages] = useState(true);

  useEffect(() => {
    requestPermissionsAndLoadImages();
  }, []);

  const requestPermissionsAndLoadImages = async () => {
    try {
      console.log('📸 Checking media library permission...');

      // First check current permission status
      const currentPermission = await MediaLibrary.getPermissionsAsync();
      console.log('📸 Current permission:', currentPermission.status);

      let finalStatus = currentPermission.status;

      // If not granted, request permission
      if (finalStatus !== 'granted') {
        console.log('📸 Requesting permission...');
        const { status } = await MediaLibrary.requestPermissionsAsync();
        finalStatus = status;
        console.log('📸 New permission status:', finalStatus);
      }

      if (finalStatus !== 'granted') {
        console.log('⚠️ Permission denied or limited');
        Alert.alert(
          'Permission Required',
          'This app needs access to your photo library to select images. Please enable it in Settings.',
          [
            {
              text: 'Use Camera Only',
              onPress: () => useMockImages(),
            },
            {
              text: 'OK',
              onPress: () => useMockImages(),
            },
          ]
        );
        useMockImages();
        return;
      }

      console.log('✅ Permission granted');
      setHasPermission(true);

      // Add a small delay to ensure permission is registered
      await new Promise(resolve => setTimeout(resolve, 500));

      await loadRecentImages();
    } catch (error) {
      console.error('❌ Permission error:', error);
      Alert.alert('Permission Error', 'Unable to access photo library. Using camera instead.', [
        { text: 'OK', onPress: () => useMockImages() },
      ]);
      useMockImages();
    }
  };

  const loadRecentImages = async () => {
    try {
      setIsLoadingImages(true);
      console.log('📷 Loading recent images...');

      const assets = await MediaLibrary.getAssetsAsync({
        mediaType: 'photo',
        first: 50,
        sortBy: ['creationTime'],
      });

      if (assets.assets && assets.assets.length > 0) {
        // Get actual file info for each asset to get usable URIs
        const imageUrisPromises = assets.assets.map(async asset => {
          const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);
          return assetInfo.localUri || assetInfo.uri;
        });

        const imageUris = await Promise.all(imageUrisPromises);
        const validUris = imageUris.filter(uri => uri);

        setRecentImages(validUris);
        console.log(`✅ Loaded ${validUris.length} images`);
      } else {
        console.log('⚠️ No images found');
        useMockImages();
      }
    } catch (error) {
      console.error('❌ Error loading images:', error);
      useMockImages();
    } finally {
      setIsLoadingImages(false); // Fixed: was set to true
    }
  };

  const useMockImages = () => {
    console.log('🎨 Using mock images');
    setHasPermission(false);
    setIsLoadingImages(false);
    setRecentImages([
      'https://picsum.photos/400/400?random=1',
      'https://picsum.photos/400/400?random=2',
      'https://picsum.photos/400/400?random=3',
      'https://picsum.photos/400/400?random=4',
      'https://picsum.photos/400/400?random=5',
      'https://picsum.photos/400/400?random=6',
    ]);
  };

  const openCamera = async () => {
    try {
      console.log('📸 Requesting camera permission...');

      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera access to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 1,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled) {
        const newImage = result.assets[0].uri;
        setRecentImages([newImage, ...recentImages]);
        setSelectedImages([newImage]);
      }
    } catch (error) {
      console.error('❌ Camera error:', error);
      Alert.alert('Error', 'Could not open camera');
    }
  };

  const toggleSelect = (uri: string) => {
    if (selectedImages.includes(uri)) {
      setSelectedImages(selectedImages.filter(item => item !== uri));
    } else {
      if (selectedImages.length >= 10) {
        Alert.alert('Limit Reached', 'You can select up to 10 photos');
        return;
      }
      setSelectedImages([...selectedImages, uri]);
    }
  };

  const handleNext = () => {
    if (selectedImages.length === 0) {
      Alert.alert('No Images Selected', 'Please select at least one image to continue.');
      return;
    }
    setCurrentScreen('compose');
  };

  const handlePost = async () => {
    if (selectedImages.length === 0) {
      Alert.alert('No Images Selected', 'Please select at least one image to continue.');
      return;
    }

    try {
      setIsUploading(true);

      console.log('📤 Uploading post...');

      // Convert images to Base64
      const base64Images = await urisToBase64(selectedImages);

      const postPayload = {
        caption,
        allowComments,
        images: base64Images,
      };

      const data = await createPost(postPayload);

      console.log('✅ Post created successfully');

      Alert.alert('✅ Post Created', 'Your post has been shared successfully!', [
        {
          text: 'OK',
          onPress: () => {
            setSelectedImages([]);
            setCaption('');
            setCurrentScreen('select');
            router.back();
          },
        },
      ]);
    } catch (error: any) {
      console.error('❌ Post creation failed:', error);
      Alert.alert('Error', error.message || 'Something went wrong while creating the post.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    if (currentScreen === 'compose') {
      setCurrentScreen('select');
    } else {
      router.back();
    }
  };

  // SCREEN 1: IMAGE SELECTION
  if (currentScreen === 'select') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Create Post</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Main preview area */}
        <View style={styles.previewContainer}>
          {selectedImages.length > 0 ? (
            <ExpoImage
              source={{ uri: selectedImages[0] }}
              style={styles.mainPreviewImage}
              contentFit="cover"
            />
          ) : (
            <View style={styles.emptyPreview}>
              <Ionicons name="images-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>Select photos to preview</Text>
            </View>
          )}
        </View>

        {/* Recent section header */}
        <View style={styles.recentHeader}>
          <Text style={styles.recentText}>Recent</Text>
          <Text style={styles.selectedCountText}>{selectedImages.length} selected</Text>
        </View>

        {/* Images grid */}
        <View style={styles.gridContainer}>
          {isLoadingImages ? (
            <PostsGrid count={18} />
          ) : recentImages.length > 0 ? (
            <FlatList
              data={recentImages}
              numColumns={3}
              keyExtractor={(item, index) => `${item}_${index}`}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => toggleSelect(item)} style={styles.gridItem}>
                  <ExpoImage source={{ uri: item }} style={styles.gridImage} contentFit="cover" />

                  <View style={styles.selectionOverlay}>
                    {selectedImages.includes(item) ? (
                      <View style={styles.selectedCircle}>
                        <Text style={styles.selectedNumber}>
                          {selectedImages.indexOf(item) + 1}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.unselectedCircle} />
                    )}
                  </View>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="images-outline" size={64} color="#ccc" />
              <Text style={styles.emptyStateText}>No photos available</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={requestPermissionsAndLoadImages}>
                <Text style={styles.retryButtonText}>Grant Permission</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Bottom section with camera and next */}
        <View style={styles.bottomSection}>
          <TouchableOpacity style={styles.cameraButton} onPress={openCamera}>
            <Ionicons name="camera" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.nextButton, selectedImages.length === 0 && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={selectedImages.length === 0}>
            <Text
              style={[
                styles.nextButtonText,
                selectedImages.length === 0 && styles.nextButtonTextDisabled,
              ]}>
              Next
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // SCREEN 2: COMPOSE POST
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} disabled={isUploading}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerText}>New Post</Text>
        <TouchableOpacity onPress={handlePost} disabled={isUploading}>
          <Text style={[styles.shareText, isUploading && styles.shareTextDisabled]}>
            {isUploading ? 'Posting...' : 'Share'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main preview image */}
      <ExpoImage
        source={{ uri: selectedImages[0] }}
        style={styles.composePreview}
        contentFit="cover"
      />

      {/* Selected images thumbnails */}
      {selectedImages.length > 1 && (
        <View style={styles.thumbnailContainer}>
          <FlatList
            data={selectedImages}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, index) => `thumb_${item}_${index}`}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[styles.thumbnail, index === 0 && styles.activeThumbnail]}
                onPress={() => {
                  const newOrder = [item, ...selectedImages.filter(img => img !== item)];
                  setSelectedImages(newOrder);
                }}>
                <ExpoImage
                  source={{ uri: item }}
                  style={styles.thumbnailImage}
                  contentFit="cover"
                />
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Caption and settings */}
      <View style={{ padding: 16, flex: 1 }}>
        <View style={styles.composeSection}>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            value={caption}
            maxLength={280}
            onChangeText={setCaption}
            multiline
            editable={!isUploading}
          />
          <Text style={styles.charCount}>{caption.length}/280</Text>

          <View style={styles.settingsRow}>
            <View>
              <Text style={styles.settingTitle}>Allow comments</Text>
              <Text style={styles.settingText}>{'Let people comment on your\npost'}</Text>
            </View>
            <CustomSwitch
              value={allowComments}
              onValueChange={() => setAllowComments(!allowComments)}
            />
          </View>
        </View>

        <AnimatedGradientButton
          title={isUploading ? 'Posting...' : 'Post'}
          onPress={handlePost}
          isLoading={isUploading}
          disabled={isUploading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
  },
  headerText: {
    fontSize: fontSize.large,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  shareText: {
    color: '#0095F6',
    fontSize: 16,
    fontWeight: '600',
  },
  shareTextDisabled: {
    color: '#ccc',
  },
  previewContainer: {
    width: screenWidth,
    height: screenWidth,
    backgroundColor: colors.black,
  },
  mainPreviewImage: {
    width: '100%',
    height: '100%',
  },
  emptyPreview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  recentText: {
    fontSize: fontSize.medium,
    fontFamily: font.medium,
    color: colors.grey68,
  },
  selectedCountText: {
    fontSize: fontSize.average,
    color: colors.grey68,
    fontFamily: font.regular,
  },
  gridContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  gridItem: {
    width: screenWidth / 3,
    height: screenWidth / 3,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    borderWidth: 0.5,
    borderColor: '#fff',
  },
  selectionOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  selectedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.purple,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedNumber: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  unselectedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#fff',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.purple,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#EFEFEF',
  },
  cameraButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.purple,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    flex: 1,
    marginLeft: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.purple,
    borderRadius: 22,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButtonTextDisabled: {
    color: '#999',
  },
  composePreview: {
    width: screenWidth,
    height: screenWidth * 0.75,
  },
  thumbnailContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
  },
  thumbnail: {
    width: 50,
    height: 50,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeThumbnail: {
    borderColor: '#0095F6',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  composeSection: {
    flex: 1,
  },
  captionInput: {
    fontSize: fontSize.average,
    height: 128 * heightRatio,
    textAlignVertical: 'top',
    marginBottom: 8,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  charCount: {
    textAlign: 'right',
    color: '#999',
    fontSize: 12,
    marginBottom: 24,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#EFEFEF',
  },
  settingText: {
    fontSize: fontSize.average,
    color: colors.grey68,
    lineHeight: 20,
    fontFamily: font.regular,
  },
  settingTitle: {
    fontSize: fontSize.medium,
    color: colors.black,
    fontFamily: font.medium,
  },
});