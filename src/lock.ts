import * as LocalAuthentication from 'expo-local-authentication';

let out = 0;
/** أثناء فتح الماسح أو المشاركة التطبيق بيروح للخلفية، فمنقفلهوش وقتها */
export async function away<T>(f: () => Promise<T>): Promise<T> {
  out++;
  try { return await f(); } finally { setTimeout(() => out--, 1500); }
}
export const isAway = () => out > 0;
export async function canLock() {
  try { return (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE; } catch { return false; }
}
export async function unlock(promptMessage: string, cancelLabel: string) {
  try { return (await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel })).success; } catch { return false; }
}
