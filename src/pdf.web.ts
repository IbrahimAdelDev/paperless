import type { Doc, Page } from './store';
const no = async () => { throw new Error('app-only'); };
export const sharePdf = (_: Doc): Promise<void> => no();
export const printDoc = (_: Doc): Promise<void> => no();
export const sharePageImage = (_: Page): Promise<void> => no();
