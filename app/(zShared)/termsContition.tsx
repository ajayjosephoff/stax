import BackIconHeader from '@/components/header/BackIconHeader';
import { colors } from '@/themes';
import { heightRatio } from '@/utilities/dimensions';
import { useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { MMKV } from 'react-native-mmkv';
import { WebView } from 'react-native-webview';

const storage = new MMKV();

export default function TermsCondition() {
  const [isLoading, setIsLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);

  const params = useLocalSearchParams<{ title?: string; url?: string }>();
  const { title, url } = params;

  useEffect(() => {
    if (!url) return;

    const cacheKey = `TERMS_${url}`;

    // 1️⃣ Check if cached content exists
    const cached = storage.getString(cacheKey);

    if (cached) {
      setHtmlContent(cached);
      setIsLoading(false);
    }

    // 2️⃣ Fetch latest version in background (only first time or refresh)
    fetch(url)
      .then(res => res.text())
      .then(text => {
        if (text && text !== cached) {
          storage.set(cacheKey, text);
          setHtmlContent(text);
        }
      })
      .catch(err => console.log('Web fetch failed:', err))
      .finally(() => setIsLoading(false));
  }, [url]);

  return (
    <View style={styles.container}>
      <BackIconHeader title={title} />

      <View style={styles.webView}>
        {htmlContent ? (
          <WebView
            originWhitelist={['*']}
            source={{ html: htmlContent }}
            cacheEnabled={true}
            domStorageEnabled={true}
            setSupportMultipleWindows={false}
            cacheMode="LOAD_CACHE_ELSE_NETWORK"
            style={{ flex: 1 }}
          />
        ) : null}

        {isLoading && (
          <View style={styles.loaderContainer}>
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { marginTop: heightRatio * -40 },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  webView: { flex: 1, height: '100%', position: 'relative' },
});
