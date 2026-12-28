import { useEffect, useRef, useState } from 'react';
import { dataUri } from './files';
import { editPage, getDb, useDb } from './store';

export type Msg = { type: string; id?: string; value?: number; text?: string; lines?: any[]; message?: string };

function nextJob() {
  for (const d of getDb().docs) if (!d.deleted) for (const p of d.pages) if (p.status === 'queued') return { doc: d.id, page: p.id, file: p.file };
  return null;
}
/** بيقرأ الصفحات واحدة واحدة، والمحرك بيتقفل بعد دقيقة من غير شغل عشان الذاكرة */
export function useOcrQueue(send: (json: string) => void) {
  const db = useDb();
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const job = useRef<{ doc: string; page: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const finish = (p: Parameters<typeof editPage>[2]) => {
    clearTimeout(timer.current);
    const j = job.current;
    job.current = null;
    if (j) editPage(j.doc, j.page, p);
  };
  useEffect(() => {
    if (job.current) return;
    const n = nextJob();
    if (!n) {
      if (on && !idle.current) idle.current = setTimeout(() => { idle.current = undefined; setOn(false); setReady(false); }, 60000);
      return;
    }
    clearTimeout(idle.current);
    idle.current = undefined;
    if (!on) { setOn(true); return; }
    if (!ready) return;
    job.current = n;
    timer.current = setTimeout(() => { finish({ status: 'error' }); restart(); }, 120000);
    dataUri(n.file).then((uri) => send(JSON.stringify({ type: 'recognize', id: n.page, uri })), () => finish({ status: 'error' }));
  }, [db, on, ready]);

  function restart() {
    setReady(false);
    setOn(false);
  }
  function onMessage(raw: string) {
    let m: Msg;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'result' && m.id === job.current?.page) finish({ status: 'done', text: m.text ?? '', lines: m.lines ?? [], edited: false });
    else if (m.type === 'error' && m.id === job.current?.page) finish({ status: 'error' });
    else if (m.type === 'fatal') {
      // المحرك مش قادر يشتغل على الجهاز ده: منسيبش الصفحات مستنية للأبد
      for (let n = nextJob(); n; n = nextJob()) editPage(n.doc, n.page, { status: 'error' });
    }
  }
  const crashed = () => { finish({ status: 'error' }); restart(); };
  return { on, onMessage, crashed };
}
