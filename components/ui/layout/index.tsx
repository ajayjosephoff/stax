import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const backgroundColor = isDarkMode ? '#fff' : '#fff';

  useEffect(() => {}, [isDarkMode]);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor,
        //paddingTop: insets.top, 
        //paddingBottom: insets.bottom, 
        //paddingLeft: insets.left, 
        //paddingRight: insets.right, 
        //backgroundColor: isDarkMode ? '#fff' : '#fff',
      }}>
      <StatusBar animated style={isDarkMode ? 'dark' : 'dark'} backgroundColor={backgroundColor} />

      {children}
    </SafeAreaView>
  );
}
