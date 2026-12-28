import { Asset } from 'expo-asset';
import { useEffect, useRef, useState, type ComponentType, type RefObject } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import { useOcrQueue } from './ocrQueue';

// أنواع المكتبة لسه مش متوافقة مع React 19.3
const Web = WebView as unknown as ComponentType<WebViewProps & { ref: RefObject<{ postMessage(s: string): void } | null> }>;

/** محرك القراءة (Tesseract) في WebView مخفي. الملف كله جوه التطبيق، فبيشتغل بدون إنترنت */
export default function Ocr() {
  const web = useRef<{ postMessage(s: string): void }>(null);
  const [uri, setUri] = useState<string | null>(null);
  const { on, onMessage, crashed } = useOcrQueue((json) => web.current?.postMessage(json));
  useEffect(() => {
    if (on && !uri) Asset.fromModule(require('../assets/ocr/ocr.html')).downloadAsync().then((a) => setUri(a.localUri ?? a.uri), (e) => console.warn('ocr asset', e));
  }, [on]);
  if (!on || !uri) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: 2, height: 2, opacity: 0.01, bottom: 0, left: 0 }}>
      <Web
        ref={web} source={{ uri }} originWhitelist={['*']} javaScriptEnabled allowFileAccess
        allowingReadAccessToURL={uri} onMessage={(e: WebViewMessageEvent) => onMessage(e.nativeEvent.data)}
        onRenderProcessGone={crashed} onContentProcessDidTerminate={crashed}
      />
    </View>
  );
}
