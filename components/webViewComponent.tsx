import React from 'react';
import { Platform } from 'react-native';
import { WebView, WebViewProps } from 'react-native-webview';

type WebViewComponentProps = Omit<WebViewProps, 'source'> & {
  url: string;
  onLoadStart?: () => void;
  onLoadEnd?: () => void;
  onError?: () => void;
};

export const WebViewComponent = ({
  url,
  onLoadStart,
  onLoadEnd,
  onError,
  ...props
}: WebViewComponentProps) => {
  return (
    <WebView
      source={{ uri: url }}
      onLoadStart={onLoadStart}
      onLoadEnd={onLoadEnd}
      onError={onError}
      {...props}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      cacheEnabled={true}
      allowFileAccess={true}
      originWhitelist={['*']}
      allowsInlineMediaPlayback={true}
      mixedContentMode="compatibility"
      scalesPageToFit={true}
      sharedCookiesEnabled={false}
      bounces={false}
      thirdPartyCookiesEnabled={false}
      cacheMode="LOAD_DEFAULT" // Android-only: default caching behavior
      incognito={false}
      decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.998} 
    />
  );
};
