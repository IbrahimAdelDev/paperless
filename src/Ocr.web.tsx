import { Asset } from 'expo-asset';
import { createElement, useEffect, useRef } from 'react';
import { useOcrQueue } from './ocrQueue';

export default function Ocr() {
  const frame = useRef<HTMLIFrameElement>(null);
  const { on, onMessage } = useOcrQueue((json) => frame.current?.contentWindow?.postMessage(json, '*'));
  const handler = useRef(onMessage);
  handler.current = onMessage;
  useEffect(() => {
    const f = (e: MessageEvent) => { if (frame.current && e.source === frame.current.contentWindow) handler.current(e.data); };
    window.addEventListener('message', f);
    return () => window.removeEventListener('message', f);
  }, []);
  if (!on) return null;
  return createElement('iframe', {
    ref: frame, src: Asset.fromModule(require('../assets/ocr/ocr.html')).uri, title: 'OCR', 'aria-hidden': true, tabIndex: -1,
    style: { position: 'absolute', width: 2, height: 2, border: 0, opacity: 0, bottom: 0, left: 0 },
  });
}
