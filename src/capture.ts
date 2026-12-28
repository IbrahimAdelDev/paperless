import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { addImage } from './files';
import { away } from './lock';
import type { NewPage } from './store';

type Shot = { uri: string; width?: number; height?: number };
const keep = async (shots: Shot[], onStart?: () => void) => {
  if (!shots.length) return [];
  onStart?.();
  const out: NewPage[] = [];
  for (const s of shots) out.push(await addImage(s.uri, s.width, s.height));
  return out;
};

async function camera(): Promise<Shot[]> {
  const p = await ImagePicker.requestCameraPermissionsAsync();
  if (!p.granted) throw new Error('camera');
  const r = await ImagePicker.launchCameraAsync({ quality: 1 });
  return r.canceled ? [] : r.assets;
}
/** ماسح النظام: ML Kit على أندرويد وVisionKit على الآيفون، ولو مش متاح بنفتح الكاميرا العادية */
async function scanner(): Promise<Shot[]> {
  if (Platform.OS === 'web') return photos();
  try {
    const { default: DocumentScanner } = await import('react-native-document-scanner-plugin');
    const r = await DocumentScanner.scanDocument({ croppedImageQuality: 100 });
    return (r.scannedImages ?? []).map((uri: string) => ({ uri }));
  } catch (e) {
    console.warn('scanner', e);
    return camera();
  }
}
async function photos(): Promise<Shot[]> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 1 });
  return r.canceled ? [] : r.assets;
}
export const capture = (from: 'scan' | 'photos', onStart?: () => void) =>
  away(async () => keep(await (from === 'scan' ? scanner() : photos()), onStart));
