import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { dataUri, pageUri } from './files';
import { away } from './lock';
import { pdfHtml } from './pdfHtml';
import type { Doc, Page } from './store';

async function build(doc: Doc) {
  const images: string[] = [];
  for (const p of doc.pages) images.push(await dataUri(p.file));
  return pdfHtml(doc, images, Platform.OS === 'ios');
}
export async function sharePdf(doc: Doc) {
  const { uri } = await Print.printToFileAsync({ html: await build(doc), width: 595, height: 842, margins: { top: 0, right: 0, bottom: 0, left: 0 } });
  const name = doc.title.replace(/[\\/:*?"<>|#%\n]/g, ' ').trim().slice(0, 60) || 'Paperless';
  const file = new File(Paths.cache, `${name}.pdf`);
  if (file.exists) file.delete();
  await new File(uri).move(file);
  await away(() => Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: doc.title }));
}
export const printDoc = async (doc: Doc) => {
  const html = await build(doc);
  await away(() => Print.printAsync({ html, margins: { top: 0, right: 0, bottom: 0, left: 0 } }));
};
export const sharePageImage = (page: Page) => away(() => Sharing.shareAsync(pageUri(page.file), { mimeType: 'image/jpeg', UTI: 'public.jpeg' }));
