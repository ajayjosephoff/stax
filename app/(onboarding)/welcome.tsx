import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { ThemedText } from '@/components/themed-text';
import { setOnboarded } from '@/redux/reducers/authenticationReducer';
import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio } from '@/utilities/dimensions';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch } from 'react-redux';

const Welcome = () => {
  const dispatch = useDispatch();
  const params = useLocalSearchParams<{ name?: string; avatarUrl?: string }>();

  const name = params.name || 'User';
  const avatarUrl = params.avatarUrl;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={avatarUrl ? { uri: avatarUrl } : Images.main.profile}
          style={styles.profile}
        />
        <ThemedText type="title" style={styles.title}>
          Welcome, {name}!
        </ThemedText>

        <ThemedText color={colors.grey68} style={styles.subtitle}>
          {'Your profile is all set up. Lets explore \n Stax together.'}
        </ThemedText>
      </View>
      <View style={styles.row1}>
        <Image source={Images.main.friends} style={styles.rowIcon} />
        <View style={styles.subView}>
          <Text style={styles.text1}>Find Friends</Text>
          <Text style={styles.text2}>Connect with people you know</Text>
        </View>
      </View>
      <View style={styles.row2}>
        <Image source={Images.main.plus} style={styles.rowIcon2} />
        <View style={styles.subView}>
          <Text style={styles.text1}>Create Your First Post</Text>
          <Text style={styles.text2}>{"Share what's on your mind"}</Text>
        </View>
      </View>

      <AnimatedGradientButton
        title="Get Started"
        onPress={() => {
          dispatch(setOnboarded(true));
        }}
      />
    </View>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  content: {
    alignItems: 'center',
    marginTop: 126 * heightRatio,
  },
  profile: {
    height: 128 * heightRatio,
    width: 128 * heightRatio,
    borderRadius: 64 * heightRatio,
  },
  title: {
    marginTop: 24 * heightRatio,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 8 * heightRatio,
    lineHeight: 24 * heightRatio,
  },
  row1: {
    flexDirection: 'row',
    height: 76 * heightRatio,
    backgroundColor: colors.row1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32 * heightRatio,
  },
  row2: {
    flexDirection: 'row',
    height: 76 * heightRatio,
    backgroundColor: colors.row2,
    borderRadius: 12,
    padding: 16,
    marginTop: 16 * heightRatio,
    alignItems: 'center',
    marginBottom: 32 * heightRatio,
  },
  rowIcon: {
    height: 25,
    width: 28,
    resizeMode: 'contain',
  },
  rowIcon2: {
    height: 17,
    width: 17,
    resizeMode: 'contain',
  },
  subView: {
    marginLeft: 16,
  },
  text1: {
    color: colors.black,
    fontFamily: font.semiBold,
    fontSize: fontSize.medium,
    lineHeight: 24 * heightRatio,
  },
  text2: {
    color: colors.grey68,
    fontFamily: font.regular,
    fontSize: fontSize.average,
  },
});
