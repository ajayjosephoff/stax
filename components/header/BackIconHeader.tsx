import { ThemedText } from '@/components/themed-text';
import { fontSize } from '@/themes';
import colors from '@/themes/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface BackIconHeaderProps {
  title?: string;
  onBack?: () => void;
  disableBack?: boolean; 
}

const BackIconHeader: React.FC<BackIconHeaderProps> = ({ title, onBack, disableBack = false }) => {
  const router = useRouter();

  const handleBackPress = () => {
    if (disableBack) return; // prevent navigation
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={styles.container}>
      {/* Back button */}
      <TouchableOpacity
        onPress={handleBackPress}
        style={[styles.backButton, disableBack && { opacity: 0.4 }]}
        disabled={disableBack}>
        <Ionicons name="arrow-back" size={24} color={colors.black} />
      </TouchableOpacity>

      {/* Centered title */}
      {title && (
        <ThemedText type="defaultSemiBold" style={styles.title}>
          {title}
        </ThemedText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    padding: 8,
  },
  title: {
    fontSize: fontSize.large,
    lineHeight: 28,
    color: colors.black,
    textAlign: 'center',
  },
});

export default BackIconHeader;
